'use client';

import ProductCard from '@/components/cards/ProductCard';
import ColourSelect from '@/components/form/ColourSelect';
import OptionGenerator from '@/components/form/OptionGenerator ';
import SizeSelect from '@/components/form/SizeSelect';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import RenderHTML from '@/components/layout/RenderHTML';
import SizeGuide from '@/components/misc/SizeGuide';
import BasicModal from '@/components/toast/BasicModal';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledButton from '@/components/ui/StyledButton';
import StyledLink from '@/components/ui/StyledLink';
import { useCart } from '@/context/CartContext';
import { useColours } from '@/context/ColoursContext';
import { getAllSizesAndCounts } from '@/lib/helpers/getAllSizesAndCounts';
import getCountByColourAndSize, {
  getCountBySizeForCombo,
  getCountsBySelection,
} from '@/lib/helpers/getCountByColourAndSize';
import {
  getFirstAvailableSizeCombo,
  getFirstAvailableSizeNormal,
} from '@/lib/helpers/getFirstAvailableSize';
import getPriceByColour from '@/lib/helpers/getPriceByColour';
import { getStringBeforeDelimiter } from '@/lib/helpers/getStringBeforeDelimiter';
import {
  COLLECTION_CATEGORIES,
  COLLECTION_CATEGORIES_REF,
} from '@/lib/static/categories';
import { SIZES } from '@/lib/static/sizing';
import Image from '@/components/ui/ProductImage';
import { productImage } from '@aso-atelier/catalog/images';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const ProductView = ({ params }) => {
  const router = useRouter();
  const { category, prodId } = params;
  const { colours, loading: coloursLoading } = useColours();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(/** @type {Product | null} */ (null));
  const [similarProducts, setSimilarProducts] = useState(
    /** @type {Product[]} */ ([])
  );
  const [error, setError] = useState(null);
  const [selectedColour, setSelectedColour] = useState('');
  const [selectedSize, setSelectedSize] = useState('xs');
  const [selectedSizes, setSelectedSizes] = useState(null);
  const [isComboType, setIsComboType] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);
  const [availableQuantity, setAvailableQuantity] = useState(0);
  const [availableQuantities, setAvailableQuantities] = useState(null);
  const [itemAdded, setItemAdded] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchProductReviews = async () => {
    try {
      const response = await fetch(
        `/api/reviews/by-product?prodId=${getStringBeforeDelimiter(prodId)}`
      );
      const data = await response.json();

      if (response.ok) {
        setReviews(data.reviews);
        setAverageRating(data.averageRating);
        setTotalReviews(data.totalReviews);
      } else {
        console.error('Failed to fetch reviews:', data.message);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const updateColour = (colourId) => {
    setSelectedColour(colourId);
    const selectedColourSizes = product.colours.find(
      (colour) => colour.colour === colourId
    ).sizes;
    const nextSize =
      selectedColourSizes.find(
        (size) => size.id === selectedSize && size.count > 0
      ) || getFirstAvailableSizeNormal(selectedColourSizes);
    setSelectedSize(nextSize?.id || selectedColourSizes[0]?.id || 'xs');
    setAvailableQuantity(nextSize?.count || 0);
    setAvailableQuantities(
      product.isOneSize ? {} : getAllSizesAndCounts(selectedColourSizes)
    );
  };

  const updateSize = (size, group) => {
    setSelectedSize(size);
    const productCount = getCountByColourAndSize(product, selectedColour, size);
    setAvailableQuantity(productCount);
  };

  const updateSizes = (size, group) => {
    setSelectedSizes((prev) => ({
      ...prev,
      [group]: size,
    }));
    const productCount = getCountBySizeForCombo(product, size, group);
    setAvailableQuantity(productCount);
  };

  const updateQuantity = (qty) => {
    setSelectedQty(qty);
  };

  const addToCartHandler = () => {
    if (availableQuantity === 0) return;
    const itemPrice = getPriceByColour(product, selectedColour); //Todo: add error handling where `false`
    const newProduct = {
      id: getStringBeforeDelimiter(prodId),
      selectedColour: selectedColour,
      size: product.isCombo ? selectedSizes : selectedSize,
      qty: selectedQty,
      maxQty: availableQuantity,
      price: itemPrice,
      category: category,
      image: productImage(product.image),
      name: product.name,
      isCombo: product.isCombo,
      isOneSize: product.isOneSize,
    };

    addToCart(newProduct);
    setItemAdded(true);
    setTimeout(() => {
      setItemAdded(false);
    }, 2000);
  };
  useEffect(() => {
    if (product?.isCombo) {
      const comboCount = getCountsBySelection(
        selectedSizes,
        availableQuantities
      );
      const counts = Object.values(comboCount);

      if (counts.every((count) => count > 0)) {
        setAvailableQuantity(Math.min(...counts));
      } else {
        setAvailableQuantity(0);
      }
    }
  }, [availableQuantities, selectedSizes, product]);

  useEffect(() => {
    if (!category || !COLLECTION_CATEGORIES.includes(category)) {
      router.replace('/collections');
      return;
    }
  }, [category, router]);

  useEffect(() => {
    if (!prodId) {
      setError('Invalid product ID.');
      router.replace(`/collections/${category}`);
      return;
    }

    const docId = getStringBeforeDelimiter(prodId);
    if (!docId) {
      setError('Invalid product ID format.');
      router.replace(`/collections/${category}`);
      return;
    }

    let isMounted = true;

    const fetchProductById = async () => {
      try {
        const response = await fetch(
          `/api/get-collection/by-id?docId=${docId}`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch product');
        }

        const productData = await response.json();

        if (isMounted) {
          const primary = productData.primaryProduct;
          const defaultColour = primary.colours.find(
            (colour) => colour.colour === primary.defaultColour
          );
          const defaultColourSizes = defaultColour?.sizes || [];

          setProduct(primary);
          setSimilarProducts(productData.similarProducts);
          setIsComboType(primary.isCombo ? primary.comboType : '');
          setSelectedColour(primary.defaultColour);

          if (primary.isCombo) {
            const firstNonZeroSize = getFirstAvailableSizeCombo(
              primary.colours[0]?.sizes || {}
            );
            const sizeMap = {};
            Object.keys(firstNonZeroSize).forEach((group) => {
              sizeMap[group] = firstNonZeroSize[group]?.id || 'xs';
            });
            setSelectedSizes(sizeMap);
            setAvailableQuantities(
              getAllSizesAndCounts(primary.colours[0]?.sizes || {}, true)
            );
          } else if (primary.isOneSize) {
            const onlySize = defaultColourSizes[0];
            setSelectedSize(onlySize?.id || 'os');
            setAvailableQuantity(onlySize?.count || 0);
            setAvailableQuantities({});
          } else {
            const firstNonZeroSize =
              getFirstAvailableSizeNormal(defaultColourSizes);
            setSelectedSize(firstNonZeroSize?.id || 'xs');
            setAvailableQuantity(firstNonZeroSize?.count || 0);
            setAvailableQuantities(getAllSizesAndCounts(defaultColourSizes));
          }
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'An unknown error occurred.');
        }
      }
    };

    fetchProductById();
    fetchProductReviews();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, prodId, router]);

  if (coloursLoading || (!product && !error)) {
    return (
      <MainLayout>
        <Container>
          <div>Loading...</div>
        </Container>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Container>
          <div>
            <h1>Error</h1>
            <p>{error}</p>
          </div>
        </Container>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Container classes="pb-10">
        <div className="my-4">
          <StyledLink
            linkText="Back to Collection"
            path={`/collections/${category}`}
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Image
              src={product.image}
              alt={product.name}
              width={1200}
              height={1600}
              quality={90}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover w-full h-auto max-w-full max-h-[650px]"
            />
          </div>
          <div>
            <div className="text-2xl">{product.name}</div>
            <div className="font-bold text-3xl">
              CAD $
              {Number(getPriceByColour(product, selectedColour) || 0).toFixed(
                2
              )}
            </div>

            <div className="text-base mb-6">
              {totalReviews > 0 ? (
                <>
                  {/* // <Link href="#productReviews"> */}
                  <span className="font-bold">
                    {averageRating?.toFixed(1)} / 5
                  </span>{' '}
                  ({totalReviews} {totalReviews < 2 ? 'review' : 'reviews'})
                  {/* // </Link> */}
                </>
              ) : (
                <span className="font-bold">No reviews yet</span>
              )}
            </div>
            {!product.isCombo && (
              <>
                <div className="mt-8 text-lg font-semibold">Colour:</div>
                <div className="mt-4 flex gap-8">
                  {product.colours.map((colourObj) => {
                    const colourDetails = colours.find(
                      (colour) => colour.id === colourObj.colour
                    );
                    if (!colourDetails) return null;

                    return (
                      <ColourSelect
                        colourDetails={colourDetails}
                        colourObj={colourObj}
                        changeHandler={updateColour}
                        key={colourObj.colour}
                        defaultColour={product.defaultColour}
                      />
                    );
                  })}
                </div>
              </>
            )}
            {isComboType ? (
              <>
                {Object.keys(product.colours[0].sizes).map((group) => (
                  <div key={group} className="mb-6">
                    <div className="flex justify-between gap-4 items-center">
                      <div className="text-2xl font-bold">Size ({group})</div>
                      <div className="text-base">
                        <button
                          type="button"
                          className="mr-4 underline"
                          onClick={() => {
                            console.log('size guide');
                          }}
                        >
                          Size Chart
                        </button>
                        <a href="#" className="underline">
                          Find my size
                        </a>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-6">
                      {SIZES.map((sizeId) => (
                        <SizeSelect
                          key={sizeId}
                          id={sizeId}
                          isKids={group === COLLECTION_CATEGORIES_REF.KIDS}
                          changeHandler={updateSizes}
                          className="basis-2/6"
                          group={group}
                          isUnavailable={
                            getCountBySizeForCombo(product, sizeId, group) === 0
                          }
                          defaultSize={selectedSizes[group] || 'xs'}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <>
                {product.isOneSize ? (
                  <div className="mt-8">
                    <div className="text-2xl font-bold">Size</div>
                    <div
                      className={`uppercase relative max-w-40 py-3 px-2 border min-w-14 text-center border-black bg-footer-grey/20 ${
                        availableQuantity === 0
                          ? 'opacity-50 cursor-not-allowed'
                          : 'cursor-pointer'
                      }`}
                    >
                      One Size
                      {availableQuantity === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="absolute w-full h-full"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="black"
                            strokeWidth={2}
                          >
                            <line x1="0" y1="0" x2="24" y2="24" />
                            <line x1="24" y1="0" x2="0" y2="24" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between gap-4 items-center">
                      <div className="text-2xl font-bold">Size</div>
                      <div className="text-base">
                        <button
                          type="button"
                          className="mr-4 underline"
                          onClick={() => setIsModalOpen(true)}
                        >
                          Size Chart
                        </button>
                        <a
                          href="https://fitanalytics.com/fit-finder"
                          target="blank"
                          className="underline"
                        >
                          Find my size
                        </a>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-0 flex-wrap">
                      {SIZES.map((sizeId) => (
                        <SizeSelect
                          key={sizeId}
                          id={sizeId}
                          changeHandler={updateSize}
                          className="basis-2/6"
                          isKids={category === COLLECTION_CATEGORIES_REF.KIDS}
                          isUnavailable={availableQuantities[sizeId] === 0}
                          defaultSize={selectedSize}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
            {false && (
              <div>
                <div>Selected Quantity</div>
                <select
                  className="border w-full text-xl px-5 py-4 rounded-xl border-gray-400 disabled:opacity-20 disabled:cursor-not-allowed"
                  disabled={availableQuantity === 0}
                  onChange={(e) => updateQuantity(e.target.value)}
                >
                  {availableQuantity > 0 ? (
                    <OptionGenerator numOptions={availableQuantity} />
                  ) : (
                    <option value={0}>Out of stock</option>
                  )}
                </select>
              </div>
            )}
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <StyledButton
                btnText={
                  availableQuantity === 0 ? 'Out of stock' : 'Add to Cart'
                }
                clickHandler={addToCartHandler}
                isDisabled={availableQuantity === 0}
              />
              <StyledLink linkText="Proceed to checkout" path="/cart" />
            </div>
            {itemAdded && (
              <p className="text-green-800 mt-2 italic text-base font-bold">
                Item added to cart successfully!
              </p>
            )}
            <div className="mt-8">
              <div className="text-base font-bold mb-3">Product Details</div>
              <RenderHTML
                htmlContent={product.description}
                className="bg-neutral-300 text-sm p-2 description"
              />
            </div>
            {similarProducts.length > 0 && (
              <div className="mt-8">
                <div className="text-base font-bold mb-3">
                  FREQUENTLY BOUGHT TOGETHER
                </div>
                <ul className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {similarProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div
          id="productReviews"
          className="mt-8 pt-8 mb-16 border-t border-t-black"
        >
          <CollectionHeader className="mb-4">Customer Reviews</CollectionHeader>
          {reviews.length === 0 ? (
            <p className="text-lg">No reviews for this product yet.</p>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review, index) => (
                <li
                  key={index}
                  className="border border-brand bg-white rounded-lg p-4 shadow"
                >
                  <h4 className="font-semibold">{review.title}</h4>
                  <p className="text-sm text-gray-600">
                    Rating: {review.rating} / 5
                  </p>
                  <p>{review.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <BasicModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          closeOnOverlayClick={true}
          title="Size Guide"
        >
          <SizeGuide male={category === 'Men'} kids={category === 'Kids'} />
        </BasicModal>
      </Container>
    </MainLayout>
  );
};
export default ProductView;
