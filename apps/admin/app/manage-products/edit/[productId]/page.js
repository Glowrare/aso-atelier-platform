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
import { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';
import { useToast } from '@/context/ToastContext';
import { handleSuccess } from '@/lib/toast/handleSuccess';
import { handleError } from '@/lib/toast/handleError';
import { useRouter } from 'next/navigation';
import Spinner from '@/components/anim/Spinner';
import AltStyledLink from '@/components/ui/AltStyledLink';
import ColourGroupCombo from '@/components/form/ColourGroupCombo';
import ColourGroupOS from '@/components/form/ColourGroupOS';
import { useAuth } from '@/context/AuthProvider';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const EditProduct = ({ params }) => {
  const { productId } = params;

  const [prodName, setProdName] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [colours, setColours] = useState([]);
  const [description, setDescription] = useState('');
  const [subcategory, setSubcategory] = useState([]);
  const [category, setCategory] = useState('Men');
  const [comboType, setComboType] = useState('womenToKids');
  const [isCombo, setIsCombo] = useState(false);
  const [isOneSize, setIsOneSize] = useState(false);
  const [errors, setErrors] = useState({});
  const [imageUrls, setImageUrls] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [replaceImage, setReplaceImage] = useState(false);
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
      const updatedSubcategories = new Set(prevSubcategories);

      if (checked) {
        updatedSubcategories.add(value); // Add value if checked
      } else {
        updatedSubcategories.delete(value); // Remove value if unchecked
      }

      return Array.from(updatedSubcategories);
    });
  };

  const addColourGroup = () => {
    setColours((prev) => [
      ...prev,
      {
        id: uuidv4(),
        colour: '',
        price: 0,
        sizes: SIZES.map((size) => ({ id: size, count: 0 })),
      },
    ]);
  };

  const removeColourGroup = (id) => {
    setColours((prev) => prev.filter((group) => group.id !== id));
  };

  const validateForm = () => {
    let validationErrors = {};

    if (!prodName.trim()) {
      validationErrors.prodName = 'Product name cannot be empty.';
    }

    if (
      !['Accessories', 'Matching'].includes(category) &&
      subcategory.length === 0
    ) {
      validationErrors.subcategory =
        'At least one subcategory must be selected.';
    }

    if (colours.length === 0) {
      validationErrors.colours = 'At least one colour must be added.';
    } else {
      colours.forEach((colourGroup) => {
        if (!colourGroup.colour) {
          validationErrors[`colour_${colourGroup.id}`] =
            'Colour cannot be empty.';
        }
        if (colourGroup.price <= 0) {
          validationErrors[`price_${colourGroup.id}`] =
            'Price must be greater than zero.';
        }

        let hasValidSize = false;

        // For combo products, validate nested sizes for top and bottom
        if (isCombo && colourGroup.sizes) {
          const sizeGroups = Object.values(colourGroup.sizes); // Assuming sizes are structured as an object with top and bottom as keys
          hasValidSize = sizeGroups.some((group) =>
            group.some((size) => size.count > 0),
          );
        } else {
          // For non-combo products, validate sizes directly
          hasValidSize = colourGroup.sizes.some((size) => size.count > 0);
        }

        if (!hasValidSize) {
          validationErrors[`sizes_${colourGroup.id}`] =
            'At least one size must have a quantity greater than zero.';
        }
      });
    }

    if (!description.trim()) {
      validationErrors.description = 'Description cannot be empty.';
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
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
        setImageUrls((prevUrls) => [...prevUrls, uploadedImageUrl]);
      } catch (error) {
        console.error('Failed to upload image:', error);
        return;
      }
    }

    /** @type {Product} */
    const newAccessoryProduct = {
      category,
      colours,
      defaultColour: colours[0]?.colour,
      description,
      featured: isFeatured,
      image: uploadedImageUrl ? [uploadedImageUrl] : imageUrls,
      isOneSize,
      name: prodName.trim(),
      subcategory: [],
    };

    /** @type {Product} */
    const newComboProduct = {
      category,
      colours,
      comboType,
      defaultColour: colours[0]?.colour,
      description,
      featured: isFeatured,
      image: uploadedImageUrl ? [uploadedImageUrl] : imageUrls,
      isCombo: true,
      name: prodName.trim(),
      subcategory,
    };

    /** @type {Product} */
    const newProduct = {
      category,
      colours,
      defaultColour: colours[0]?.colour,
      description,
      featured: isFeatured,
      image: uploadedImageUrl ? [uploadedImageUrl] : imageUrls,
      name: prodName.trim(),
      subcategory,
    };

    const prodToAdd = () => {
      if (isCombo) {
        return newComboProduct;
      }
      if (category === 'Accessories') {
        return newAccessoryProduct;
      }
      return newProduct;
    };

    setLoading(true);
    const response = await fetch(`/api/products/by-id?docId=${productId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(prodToAdd()),
    });
    if (response.ok) {
      handleSuccess(showToast, 'Product updated successfully');
      setLoading(false);
      router.push('/manage-products');
    } else {
      handleError(showToast, 'Something went wrong');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (
      category === 'Men' &&
      subcategory.length === 1 &&
      subcategory[0] === 'African' &&
      comboType === 'topBottom'
    ) {
      setIsCombo(true);
    }
    if (category === 'Matching') {
      setIsCombo(true);
    }
    if (category === 'Matching' && comboType === '') {
      setComboType('womenToKids');
    }
  }, [category, comboType, subcategory]);

  useEffect(() => {
    let isMounted = true;

    const fetchProductById = async () => {
      try {
        setIsFetching(true);
        const response = await fetch(`/api/products/by-id?docId=${productId}`);

        if (!response.ok) {
          setIsFetching(false);
          throw new Error('Failed to fetch product');
        }

        const productData = await response.json();

        if (isMounted) {
          setProdName(productData.name);
          setIsFeatured(productData.featured);
          // Loaded groups need unique editor IDs for independent updates and removal.
          setColours(productData.colours.map((group) => ({ ...group, id: uuidv4() })));
          setDescription(productData.description);
          setSubcategory(productData.subcategory);
          setCategory(productData.category);
          // setError(null);
          setPreviewUrl(productData.image[0]);
          setImageUrls([productData.image[0]]);
          if (productData.category === 'Accessories') {
            setIsOneSize(productData.isOneSize);
          }
          if (productData.isCombo) {
            setIsCombo(productData.isCombo);
            setComboType(productData.comboType);
          } else {
            setIsCombo('');
            setComboType('');
          }
          setIsFetching(false);
        }
      } catch (err) {
        if (isMounted) {
          // setError(err.message || 'An unknown error occurred.');
          console.error(err.message || 'An unknown error occurred.');
          setIsFetching(false);
        }
      }
    };

    fetchProductById();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  return (
    <SidebarLayout>
      <div className="my-6">
        <AltStyledLink
          linkText="Back to Products List"
          path="/manage-products"
        />
      </div>
      <HeadingOne className="text-center">Manage Product</HeadingOne>
      {isFetching ? (
        <div>
          <Spinner spinnerHeight="h-20" spinnerWidth="h-20" />
        </div>
      ) : (
        <form
          onSubmit={submitHandler}
          className="max-w-xl bg-white rounded-xl mx-auto py-5 px-2 lg:px-8"
        >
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
            className="mb-4"
            value={category}
            changeHandler={(e) => setCategory(e.target.value)}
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
                  {CATEGORY_TO_SUBCATEGORY_MAP[category].map((subCatg) => {
                    const subCatgValue =
                      subCatg === 'African Print'
                        ? 'African'
                        : subCatg === 'Matching Sets'
                          ? 'Matching'
                          : subCatg;
                    return (
                      <BaseInput
                        className="mb-6 flex items-center gap-2"
                        type="checkbox"
                        labelText={subCatg}
                        key={subCatgValue}
                        value={subCatgValue}
                        changeHandler={handleCheckboxChange}
                        checked={subcategory.includes(subCatgValue)}
                        isRequired={false}
                      />
                    );
                  })}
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
              isRequired={false}
              checked={isOneSize}
              changeHandler={(e) => {
                if (e.target.checked) {
                  setIsOneSize(true);
                } else {
                  setIsOneSize(false);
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
                isRequired={false}
                checked={comboType === 'topBottom'}
                changeHandler={(e) => {
                  if (e.target.checked) {
                    setComboType('topBottom');
                  } else {
                    setComboType('');
                    setIsCombo(false);
                    setColours([]);
                  }
                }}
              />
            )}
          {isCombo ? (
            <div className="mt-4 mb-6">
              <ColourGroupCombo
                isNew={false}
                preloadedColours={colours[0]}
                setColours={setColours}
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
            {!replaceImage && (
              <StyledButton
                btnText="Replace Image?"
                clickHandler={() => setReplaceImage(true)}
              />
            )}
            {replaceImage && (
              <>
                <label className="block text-base">Replace Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="file:mr-4 mb-4 file:rounded-full file:border-0 file:bg-brand-accessible file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-brand-accessible/80"
                  required={false}
                />
              </>
            )}
            {uploading && (
              <p className="text-blue-500 text-sm">Uploading image...</p>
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
              <div className="mt-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shopImage(previewUrl)}
                  alt="Preview"
                  className="mb-4 w-[350px] h-auto rounded shadow"
                />
              </div>
            )}
          </div>
          <div className="mb-6">
            <label className="block text-base after:ml-0.5 after:text-red-500 after:content-['*']">
              Description
            </label>
            <ReactQuill
              value={description}
              onChange={setDescription}
              modules={{ toolbar: toolbarOptions }}
              className="bg-white text-lg rounded shadow"
            />
          </div>
          {errors.description && (
            <p className="text-red-500 text-sm">{errors.description}</p>
          )}
          <StyledButton isSubmitBtn={true} btnText="Submit" />
        </form>
      )}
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
export default EditProduct;
