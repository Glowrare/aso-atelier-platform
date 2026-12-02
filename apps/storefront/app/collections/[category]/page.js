'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProductCard from '@/components/cards/ProductCard';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import {
  COLLECTION_CATEGORIES,
  COLLECTION_CATEGORIES_MAP,
  COLLECTION_SUBCATEGORIES,
  COLLECTION_SUBCATEGORIES_MAP,
} from '@/lib/static/categories';
import Spinner from '@/components/anim/Spinner';
import CollectionHeader from '@/components/typography/CollectionHeader';
import AltStyledButton from '@/components/ui/AltStyledButton';
import StyledLink from '@/components/ui/StyledLink';
import { useColours } from '@/context/ColoursContext';

const PRODUCTS_PER_PAGE = 16;

const CollectionsCategory = ({ params }) => {
  const router = useRouter();
  const { category } = params;
  const { colours } = useColours();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCategory, setIsCategory] = useState(true);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState({
    category: '',
    subcategory: '',
    colour: '',
  });

  const productListRef = useRef(null); //reference to scroll into view

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  const updateFilteredProducts = (name, value) => {
    setSelectedFilters((prev) => {
      const updatedFilters = { ...prev, [name]: value };

      setFilteredProducts(
        products.filter((product) => {
          const matchesCategory =
            updatedFilters.category &&
            product.category === updatedFilters.category;
          const matchesSubcategory =
            updatedFilters.subcategory &&
            product.subcategory.includes(updatedFilters.subcategory);
          const matchesColour =
            updatedFilters.colour &&
            product.colours.some((c) => c.colour === updatedFilters.colour);

          // Apply filtering logic based on selected filters
          if (
            updatedFilters.category &&
            updatedFilters.subcategory &&
            updatedFilters.colour
          ) {
            return matchesCategory && matchesSubcategory && matchesColour;
          } else if (updatedFilters.category && updatedFilters.subcategory) {
            return matchesCategory && matchesSubcategory;
          } else if (updatedFilters.category && updatedFilters.colour) {
            return matchesCategory && matchesColour;
          } else if (updatedFilters.subcategory && updatedFilters.colour) {
            return matchesSubcategory && matchesColour;
          } else if (updatedFilters.category) {
            return matchesCategory;
          } else if (updatedFilters.subcategory) {
            return matchesSubcategory;
          } else if (updatedFilters.colour) {
            return matchesColour;
          }
          return true; // No filters selected, return all products
        })
      );
      setCurrentPage(1);
      return updatedFilters;
    });
  };

  useEffect(() => {
    setLoading(true);
    if (
      !category ||
      (!COLLECTION_CATEGORIES.includes(category) &&
        !COLLECTION_SUBCATEGORIES.includes(category))
    ) {
      console.log('invalid category', category);
      router.push('/collections');
      return;
    }

    const fetchProducts = async () => {
      setLoading(true);
      setError(null);

      const SUBCATEGORY_URL = `/api/get-collection/by-subcategory?subcategory=${category}`;
      const CATEGORY_URL = `/api/get-collection/by-category?category=${category}`;

      const isCategory = COLLECTION_CATEGORIES.includes(category);
      setIsCategory(isCategory);

      try {
        const response = await fetch(
          isCategory ? CATEGORY_URL : SUBCATEGORY_URL
        );

        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data = await response.json();
        setProducts(data);
        setFilteredProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, router]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  const scrollToTop = () => {
    if (productListRef.current) {
      productListRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  const handleNextPage = () => {
    setCurrentPage((prevPage) => Math.min(prevPage + 1, totalPages));
    setTimeout(() => scrollToTop(), 100);
  };

  const handlePrevPage = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 1));
    setTimeout(() => scrollToTop(), 100);
  };

  if (loading) {
    return (
      <MainLayout>
        <Container>
          <div className="text-center">
            <Spinner
              spinnerColor="text-primary"
              spinnerHeight="h-20"
              spinnerWidth="w-20"
            />
          </div>
        </Container>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Container>
          <h1>Error</h1>
          <p>
            Unable to load products for the "{category}" category. Please try
            again later.
          </p>
          <pre>{error}</pre>
          <div className="">
            <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
              <p className="text-center">
                Oops! Something went wrong. Please refresh
              </p>
              <div className="text-center my-6">
                <AltStyledButton
                  btnText={`Retry`}
                  clickHandler={() => {
                    // This function reloads the page to retry fetching products
                    window.location.reload();
                  }}
                />
              </div>
            </div>
          </div>
        </Container>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="py-5">
        <Container>
          <CollectionHeader>
            {isCategory
              ? COLLECTION_CATEGORIES_MAP[category].name.replace(/^Aso /, '')
              : COLLECTION_SUBCATEGORIES_MAP[category].name}
          </CollectionHeader>
        </Container>
      </div>
      <Container classes="mb-20">
        {products.length > 0 ? (
          <div className="flex gap-10 flex-col md:flex-row">
            <div className="shrink-0">
              <div className="text-sm tracking-wide text-brand-accessible md:hidden">Filter by</div>
              {(selectedFilters.category || selectedFilters.subcategory) && (
                <div className="text-right">
                  <button
                    type="button"
                    className="text-sm mb-3 text-brand-accessible hover:underline mt-1"
                    onClick={() => {
                      setSelectedFilters({
                        category: '',
                        subcategory: '',
                        colour: '',
                      });
                      setFilteredProducts(products);
                      setCurrentPage(1);
                    }}
                  >
                    Clear
                  </button>
                </div>
              )}
              {!isCategory && (
                <div className="mb-6">
                  <div className="text-sm tracking-wide text-brand-accessible mb-2">Category</div>
                  <div className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-2 text-sm">
                    {COLLECTION_CATEGORIES.map((category, idx) => (
                      <div key={idx} className="flex gap-3 items-center">
                        <input
                          type="radio"
                          name="category"
                          id={category}
                          checked={selectedFilters.category === category}
                          className="w-5 h-5 cursor-pointer"
                          onChange={() => {
                            updateFilteredProducts('category', category);
                          }}
                        />
                        <label htmlFor={category} className="cursor-pointer">
                          {category}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {category !== 'Matching' && category !== 'Accessories' && (
                <div className="mb-6">
                  <div className="text-sm tracking-wide text-brand-accessible mb-2">
                    Subcategory
                  </div>
                  <div className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-2 text-sm">
                    {COLLECTION_SUBCATEGORIES.map((subcategory, idx) => (
                      <div key={idx} className="flex gap-3 items-center">
                        <input
                          type="radio"
                          name="subcategory"
                          id={subcategory}
                          checked={selectedFilters.subcategory === subcategory}
                          className="w-5 h-5 cursor-pointer"
                          onChange={() => {
                            updateFilteredProducts('subcategory', subcategory);
                          }}
                        />
                        <label htmlFor={subcategory} className="cursor-pointer">
                          {subcategory}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="mb-6">
                <div className="text-sm tracking-wide text-brand-accessible mb-2">Colour</div>
                <div className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-4 text-sm">
                  {colours.map((colour, idx) => (
                    <div key={idx} className="flex gap-3 items-center">
                      <input
                        type="radio"
                        name="colour"
                        id={colour.id}
                        checked={selectedFilters.colour === colour.id}
                        className="w-5 h-5 cursor-pointer"
                        onChange={() => {
                          updateFilteredProducts('colour', colour.id);
                        }}
                      />
                      <label
                        className="flex gap-2 items-center cursor-pointer"
                        htmlFor={colour.id}
                      >
                        <span
                          className="block h-[30px] w-[30px] border border-black"
                          style={{ backgroundColor: colour.palette }}
                        ></span>
                        <span className="">{colour.name}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {filteredProducts.length > 0 ? (
              <div>
                <ul
                  ref={productListRef}
                  className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-10"
                >
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </ul>
                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center mt-10 space-x-4">
                    <button
                      onClick={handlePrevPage}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-brand-accessible text-brand-accessible rounded-full disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-brand-accessible">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-brand-accessible text-brand-accessible rounded-full disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-grow">
                <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
                  <p className="text-center">
                    No product found matching the filter category.
                  </p>
                  <div className="text-center my-6">
                    <AltStyledButton
                      btnText={`Reset Filter`}
                      clickHandler={() => {
                        setSelectedFilters({
                          category: '',
                          subcategory: '',
                          colour: '',
                        });
                        setFilteredProducts(products);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                  <div className="text-center my-6">
                    <StyledLink
                      linkText={`Back to Collections`}
                      path={`/collections`}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
              <p className="text-center">
                No product found in this category. <br /> Please check back
                later
              </p>
              <div className="text-center my-6">
                <StyledLink
                  linkText={`Back to Collections`}
                  path={`/collections`}
                />
              </div>
            </div>
          </div>
        )}
      </Container>
    </MainLayout>
  );
};

export default CollectionsCategory;
