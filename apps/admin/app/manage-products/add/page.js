'use client';

import BaseInput from '@/components/form/BaseInput';
import BaseSelect from '@/components/form/BaseSelect';
import ColourGroup from '@/components/form/ColourGroup';
import SidebarLayout from '@/components/layout/SidebarLayout';
import HeadingOne from '@/components/typography/HeadingOne';
import AltStyledButton from '@/components/ui/AltStyledButton';
import StyledButton from '@/components/ui/StyledButton';
import {
  CATEGORY_TO_SUBCATEGORY_MAP,
  COLLECTION_CATEGORIES,
  MATCHING_SET,
} from '@/lib/static/categories';
import shopImage from '@/lib/helpers/shopImage';
import { SIZES } from '@/lib/static/sizing';
import { useState } from 'react';
import { validateProduct } from '@aso-atelier/catalog/validation';
import { COLLECTION_SUBCATEGORIES_MAP } from '@aso-atelier/catalog/constants';
import { v4 as uuidv4 } from 'uuid';
// import ReactQuill from 'react-quill';
import { useToast } from '@/context/ToastContext';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { handleError } from '@/lib/toast/handleError';
import { useRouter } from 'next/navigation';
import Spinner from '@/components/anim/Spinner';
import AltStyledLink from '@/components/ui/AltStyledLink';
import ColourGroupCombo from '@/components/form/ColourGroupCombo';
import ColourGroupOS from '@/components/form/ColourGroupOS';
import dynamic from 'next/dynamic';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });
import 'react-quill/dist/quill.snow.css';
import { useAuth } from '@/context/AuthProvider';

const AddNewProduct = () => {
  const [prodName, setProdName] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [colours, setColours] = useState([]);
  const [description, setDescription] = useState('');
  const [subcategory, setSubcategory] = useState([]);
  const [category, setCategory] = useState('Men');
  const [comboType, setComboType] = useState('');
  const defaultColour = '';
  const [isCombo, setIsCombo] = useState(false);
  const [isOneSize, setIsOneSize] = useState(false);
  const [errors, setErrors] = useState({});
  const [imageUrls, setImageUrls] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();
  const { user } = useAuth();

  // React Quill toolbar options
  const toolbarOptions = [
    ['bold', 'italic', 'underline'], // Formatting options
    [{ list: 'ordered' }, { list: 'bullet' }], // List options
  ];

  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;

    setSubcategory((prevSubcategories) => {
      if (checked) {
        return [...prevSubcategories, value];
      } else {
        return prevSubcategories.filter((item) => item !== value);
      }
    });
  };

  const addColourGroup = () => {
    setColours((prev) => [
      ...prev,
      {
        id: uuidv4(),
        colour: '',
        price: 0,
        sizes: (isOneSize ? ['os'] : SIZES).map((size) => ({
          id: size,
          count: 0,
        })),
      },
    ]);
  };

  const removeColourGroup = (id) => {
    setColours((prev) => prev.filter((group) => group.id !== id));
  };

  const productDraft = (uploadedImageUrl) => ({
    category,
    colours,
    description,
    featured: isFeatured,
    name: prodName.trim(),
    defaultColour: colours.some((group) => group.colour === defaultColour)
      ? defaultColour
      : colours[0]?.colour,
    image: uploadedImageUrl ? [uploadedImageUrl] : imageUrls,
    subcategory,
    isCombo: Boolean(isCombo),
    isOneSize: Boolean(isOneSize),
    comboType: isCombo ? comboType : '',
  });

  const validateForm = () => {
    try {
      validateProduct(productDraft());
      setErrors({});
      return true;
    } catch (error) {
      setErrors({
        product:
          error.issues?.map((issue) => issue.message).join('. ') ||
          'Invalid product',
      });
      return false;
    }
  };

  const changeCategory = (nextCategory) => {
    const nextCombo = nextCategory === 'Matching';
    if (nextCombo !== Boolean(isCombo) || isOneSize) setColours([]);
    setCategory(nextCategory);
    setSubcategory((previous) =>
      previous.filter((id) =>
        CATEGORY_TO_SUBCATEGORY_MAP[nextCategory].includes(id)
      )
    );
    setIsCombo(nextCombo);
    setIsOneSize(false);
    setComboType(nextCombo ? 'womenToKids' : '');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const uploadProductImage = async () => {
    if (!imageFile) {
      alert('No image selected');
      return null;
    }

    setUploading(true);

    try {
      if (!user)
        throw new Error('Sign in as an administrator before uploading');
      const token = await user.getIdToken();

      const body = new FormData();
      body.append('file', imageFile);
      const response = await fetch('/api/uploads', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Image upload failed');
      }

      setImageUrls((prevUrls) => [...prevUrls, payload.url]);
      return payload.url;
    } catch (error) {
      console.error('Image upload error:', error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    let uploadedImageUrl = null;
    if (imageFile) {
      try {
        uploadedImageUrl = await uploadProductImage();
      } catch (error) {
        console.error('Failed to upload image:', error);
        return;
      }
    }

    setLoading(true);
    try {
      if (!user) throw new Error('Sign in as an administrator before saving');
      const token = await user.getIdToken();
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(validateProduct(productDraft(uploadedImageUrl))),
      });
      const payload = await response.json();
      if (!response.ok)
        throw new Error(payload.error || 'Unable to save product');
      handleSuccess(showToast, 'Product added successfully');
      router.push('/manage-products');
    } catch (error) {
      handleError(showToast, error.message || 'Unable to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SidebarLayout>
      <div className="my-6">
        <AltStyledLink
          linkText="Back to Products List"
          path="/manage-products"
        />
      </div>
      <HeadingOne className="text-center">Add New Product</HeadingOne>
      <form
        onSubmit={submitHandler}
        className="max-w-xl bg-white rounded-xl mx-auto py-5 px-2 lg:px-8"
      >
        <div role="alert" className="text-red-600 mb-4">
          {errors.product}
        </div>
        <BaseInput
          labelText="Product Name"
          className="mb-4"
          value={prodName}
          changeHandler={(e) => setProdName(e.target.value)}
        />
        {errors.prodName && (
          <p className="text-red-500 text-sm">{errors.prodName}</p>
        )}
        <BaseSelect
          labelText="Category"
          value={category}
          className="mb-4"
          changeHandler={(e) => changeCategory(e.target.value)}
        >
          {COLLECTION_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </BaseSelect>
        {CATEGORY_TO_SUBCATEGORY_MAP[category]?.length > 0 && (
          <>
            <div>
              <div>Select Subcategory(ies)</div>
              <div className="flex gap-6">
                {CATEGORY_TO_SUBCATEGORY_MAP[category].map((subCatg) => (
                  <BaseInput
                    className="mb-6 flex items-center gap-2"
                    type="checkbox"
                    labelText={COLLECTION_SUBCATEGORIES_MAP[subCatg].name}
                    key={subCatg}
                    value={subCatg}
                    changeHandler={handleCheckboxChange}
                    checked={subcategory.includes(subCatg)}
                    isRequired={false}
                  />
                ))}
              </div>
            </div>
            {errors.subcategory && (
              <p className="text-red-500 text-sm">{errors.subcategory}</p>
            )}
          </>
        )}
        {category === 'Matching' && (
          <BaseSelect
            labelText="Select Matching Combination"
            value={comboType}
            className="mb-4"
            changeHandler={(e) => setComboType(e.target.value)}
          >
            {Object.keys(MATCHING_SET).map((type) => (
              <option key={type} value={type}>
                {MATCHING_SET[type][0]} + {MATCHING_SET[type][1]}
              </option>
            ))}
          </BaseSelect>
        )}
        {category === 'Accessories' && (
          <BaseInput
            className="mb-6 flex items-center gap-2"
            type="checkbox"
            labelText="Available in only One Size?"
            checked={isOneSize}
            isRequired={false}
            changeHandler={(e) => {
              if (e.target.checked) {
                setIsOneSize(true);
                setColours([]);
              } else {
                setIsOneSize(false);
                setColours([]);
              }
            }}
          />
        )}
        {category === 'Men' &&
          subcategory.length === 1 &&
          subcategory[0] === 'African' && (
            <BaseInput
              className="mb-6 flex items-center gap-2"
              type="checkbox"
              labelText="Has Top and Bottom?"
              checked={isCombo && comboType === 'topBottom'}
              isRequired={false}
              changeHandler={(e) => {
                if (e.target.checked) {
                  setComboType('topBottom');
                  setIsCombo(true);
                  setColours([]);
                } else {
                  setIsCombo(false);
                  setComboType('');
                  setColours([]);
                }
              }}
            />
          )}
        {isCombo ? (
          <div className="mt-4 mb-6">
            <ColourGroupCombo
              setColours={setColours}
              colours={colours}
              comboType={comboType}
            />
          </div>
        ) : (
          <>
            {isOneSize ? (
              <div className="mt-4 mb-6">
                {colours.map((colourGroup) => (
                  <div key={colourGroup.id}>
                    <ColourGroupOS
                      setColours={setColours}
                      colourGroup={colourGroup}
                      colours={colours}
                      removeColourGroup={() =>
                        removeColourGroup(colourGroup.id)
                      }
                    />
                    {errors[`colour_${colourGroup.id}`] && (
                      <p className="text-red-500 text-sm">
                        {errors[`colour_${colourGroup.id}`]}
                      </p>
                    )}
                    {errors[`price_${colourGroup.id}`] && (
                      <p className="text-red-500 text-sm">
                        {errors[`price_${colourGroup.id}`]}
                      </p>
                    )}
                    {errors[`sizes_${colourGroup.id}`] && (
                      <p className="text-red-500 text-sm">
                        {errors[`sizes_${colourGroup.id}`]}
                      </p>
                    )}
                  </div>
                ))}
                <div className="mt-4 text-right">
                  <AltStyledButton
                    btnText="+ Add New Colour"
                    clickHandler={addColourGroup}
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 mb-6">
                {colours.map((colourGroup) => (
                  <div key={colourGroup.id}>
                    <ColourGroup
                      isKids={category === 'Kids'}
                      setColours={setColours}
                      colourGroup={colourGroup}
                      colours={colours}
                      removeColourGroup={() =>
                        removeColourGroup(colourGroup.id)
                      }
                    />
                    {errors[`colour_${colourGroup.id}`] && (
                      <p className="text-red-500 text-sm">
                        {errors[`colour_${colourGroup.id}`]}
                      </p>
                    )}
                    {errors[`price_${colourGroup.id}`] && (
                      <p className="text-red-500 text-sm">
                        {errors[`price_${colourGroup.id}`]}
                      </p>
                    )}
                    {errors[`sizes_${colourGroup.id}`] && (
                      <p className="text-red-500 text-sm">
                        {errors[`sizes_${colourGroup.id}`]}
                      </p>
                    )}
                  </div>
                ))}
                <div className="mt-4 text-right">
                  <AltStyledButton
                    btnText="+ Add New Colour"
                    clickHandler={addColourGroup}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {errors.colours && (
          <p className="text-red-500 text-sm">{errors.colours}</p>
        )}
        <div className="mb-4">
          <label className="block text-base after:ml-0.5 after:text-red-500 after:content-['*']">
            Upload Image
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="file:mr-4 mb-4 file:rounded-full file:border-0 file:bg-brand-accessible file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-accessible/80"
            required={false}
          />
          {uploading && (
            <p className="text-blue-500 text-sm">Uploading image...</p>
          )}
          {imageUrls.length > 0 && (
            <p className="text-green-500 text-sm">
              Image uploaded successfully!
            </p>
          )}
          {previewUrl && (
            <button
              type="button"
              className="mb-2 font-bold text-black py-1 px-3 underline uppercase text-sm"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          )}
          {showPreview && previewUrl && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shopImage(previewUrl)}
                alt="Preview"
                className="mb-4 w-full h-auto rounded shadow"
              />
            </>
          )}
        </div>
        <div className="mb-6">
          <label className="block text-base after:ml-0.5 after:text-red-500 after:content-['*']">
            Description
          </label>
          {typeof window !== 'undefined' && (
            <ReactQuill
              value={description}
              onChange={setDescription}
              modules={{ toolbar: toolbarOptions }}
              className="bg-white text-lg rounded shadow"
            />
          )}
        </div>
        {errors.description && (
          <p className="text-red-500 text-sm">{errors.description}</p>
        )}
        <StyledButton
          isSubmitBtn={true}
          btnText="Submit"
          isDisabled={loading}
        />
      </form>
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <Spinner
            spinnerColor="text-primary"
            spinnerHeight="h-20"
            spinnerWidth="w-20"
          />
        </div>
      )}
    </SidebarLayout>
  );
};
export default AddNewProduct;
