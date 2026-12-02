'use client';

import Spinner from '@/components/anim/Spinner';
import ProductCard from '@/components/cards/ProductCard';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import AltStyledButton from '@/components/ui/AltStyledButton';
import AltStyledLink from '@/components/ui/AltStyledLink';
import StyledLink from '@/components/ui/StyledLink';
import { useColours } from '@/context/ColoursContext';
import {
  COLLECTION_CATEGORIES,
  COLLECTION_SUBCATEGORIES,
} from '@/lib/static/categories';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';

const PRODUCTS_PER_PAGE = 16;

const SearchCollectionShell = () => {
  const searchParams = useSearchParams();
  const { colours } = useColours();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('sq'));
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState({
    category: '',
    subcategory: '',
    colour: '',
  });
  const [error, setError] = useState('');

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
    const searchQuery = searchParams.get('sq');
    setSearchQuery(searchQuery);

    const handleSearch = async (e) => {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(searchQuery)}`
        );
        const data = await response.json();

        if (response.ok) {
          setProducts(data.results);
          // setProducts(data.results);
          setFilteredProducts(data.results);
        } else {
          setError(data.message || 'Failed to fetch search results.');
        }
      } catch (err) {
        setError('An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    handleSearch();
  }, [searchParams]);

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

  return (
    <MainLayout>
      <Container>
        <div className="py-5">
          <div>
            <AltStyledLink linkText="Back to Collections" path="/collections" />
          </div>
          <div className="text-center">
            <CollectionHeader className="mt-6">
              Search Collections
            </CollectionHeader>
            <div className="mb-6 text-center mt-2">
              Now showing results for "{searchQuery}"
            </div>
          </div>
        </div>
        <div classes="mb-20">
          {loading ? (
            <div className="mb-20">
              <Spinner
                spinnerColor="text-brand"
                spinnerHeight="h-20"
                spinnerWidth="h-20"
              />
            </div>
          ) : (
            <div className="mb-20">
              {products.length > 0 ? (
                <div className="flex gap-10 flex-col md:flex-row">
                  <div className="shrink-0">
                    <div className="uppercase font-semibold md:hidden">
                      Filter by
                    </div>
                    {(selectedFilters.category ||
                      selectedFilters.subcategory) && (
                      <div className="text-right">
                        <button
                          type="button"
                          className="text-sm mb-3 font-bold uppercase hover:underline mt-1"
                          onClick={() => {
                            setSelectedFilters({
                              category: '',
                              subcategory: '',
                              colour: '',
                            });
                            setCurrentPage(1);
                            setFilteredProducts(products);
                          }}
                        >
                          Clear
                        </button>
                      </div>
                    )}
                    <div className="mb-6">
                      <div className="text-base font-bold uppercase">
                        Category
                      </div>
                      <div className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-2 uppercase text-sm font-medium">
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
                            <label
                              htmlFor={category}
                              className="cursor-pointer"
                            >
                              {category}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mb-6">
                      <div className="text-base font-bold uppercase">
                        Subcategory
                      </div>
                      <div className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-2 uppercase text-sm font-medium">
                        {COLLECTION_SUBCATEGORIES.map((subcategory, idx) => (
                          <div key={idx} className="flex gap-3 items-center">
                            <input
                              type="radio"
                              name="subcategory"
                              id={subcategory}
                              checked={
                                selectedFilters.subcategory === subcategory
                              }
                              className="w-5 h-5 cursor-pointer"
                              onChange={() => {
                                updateFilteredProducts(
                                  'subcategory',
                                  subcategory
                                );
                              }}
                            />
                            <label
                              htmlFor={subcategory}
                              className="cursor-pointer"
                            >
                              {subcategory}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mb-6">
                      <div className="text-base font-bold uppercase">
                        Colour
                      </div>
                      <div className="flex flex-row md:flex-col flex-wrap md:flex-nowrap gap-4 uppercase text-sm font-medium">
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
                        {paginatedProducts.map((product, idx) => (
                          <ProductCard
                            key={`${idx}-${product.id}`}
                            product={product}
                          />
                        ))}
                      </ul>
                      {/* Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="flex justify-center items-center mt-10 space-x-4">
                          <button
                            type="button"
                            onClick={handlePrevPage}
                            disabled={currentPage === 1}
                            className="px-4 py-2 border border-black rounded-lg disabled:opacity-50"
                          >
                            Previous
                          </button>
                          <span className="text-lg font-bold">
                            Page {currentPage} of {totalPages}
                          </span>
                          <button
                            type="button"
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 border border-black rounded-lg disabled:opacity-50"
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
                              setCurrentPage(1);
                              setFilteredProducts(products);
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
                <div className="flex-grow">
                  <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
                    <p className="text-center">
                      No products found matching your search Criteria.
                    </p>
                    <div className="text-center my-6">
                      <StyledLink
                        linkText={`Checkout our Collections`}
                        path={`/collections`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </Container>
    </MainLayout>
  );
};

const SearchCollection = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex justify-center items-center fixed inset-0">
          <Spinner
            spinnerColor="text-primary"
            spinnerHeight="h-1/5"
            spinnerWidth="w-1/5"
          />
        </div>
      }
    >
      <SearchCollectionShell />
    </Suspense>
  );
};

export default SearchCollection;
