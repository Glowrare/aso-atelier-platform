'use client';

import Spinner from '@/components/anim/Spinner';
import SidebarLayout from '@/components/layout/SidebarLayout';
import CsvImportPanel from '@/components/products/CsvImportPanel';
import HeadingOne from '@/components/typography/HeadingOne';
import AltStyledButton from '@/components/ui/AltStyledButton';
import StyledButton from '@/components/ui/StyledButton';
import StyledLink from '@/components/ui/StyledLink';
import getAvailableProduct, {
  getComboProductAvailability,
  getOneSizeProductAvailability,
} from '@/lib/helpers/getAvailableProduct';
import { useEffect, useState } from 'react';

const ManageProducts = () => {
  const [productsList, setProductsList] = useState(
    /** @type {Product[]} */ ([])
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteProduct = async (id) => {
    const confirmDelete = confirm(
      'Are you sure you want to delete this product? This CANNOT be reversed!'
    );
    if (confirmDelete) {
      setIsDeleting(true);
      try {
        const response = await fetch(`/api/products?id=${id}`, {
          method: 'DELETE',
        });

        const data = await response.json();

        if (response.ok) {
          // Remove the deleted product from the local state
          setProductsList((prevProducts) =>
            prevProducts.filter((product) => product.id !== id)
          );
          alert('Product deleted successfully!');
        } else {
          alert(data.error || 'Failed to delete product.');
        }
      } catch (err) {
        alert('An unexpected error occurred.');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();

      if (response.ok) {
        setProductsList(data);
      } else {
        setError(data.error || 'Failed to fetch products.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);
  return (
    <SidebarLayout>
      <HeadingOne>Manage Products</HeadingOne>
      <div className="flex gap-4 justify-end mb-8">
        <StyledLink linkText="+ Add New" path="/manage-products/add" />
      </div>
      <CsvImportPanel />
      {loading ? (
        <div>
          <Spinner spinnerHeight="h-20" spinnerWidth="h-20" />
        </div>
      ) : (
        <>
          {error ? (
            <div className="text-center">
              <div className="text-2xl mb-6">Something Went wrong</div>
              <div>
                <StyledButton
                  btnText="Try again"
                  clickHandler={fetchProducts}
                />
              </div>
            </div>
          ) : (
            <>
              {productsList.length > 0 ? (
                <div className="overflow-x-auto p-4 text-base">
                  <table className="min-w-full border-collapse border border-gray-300 text-center">
                    <thead>
                      <tr>
                        <th className="p-2">SN</th>
                        <th className="p-2">Name</th>
                        <th className="p-2">Category</th>
                        <th className="p-2">Subcategory</th>
                        <th className="p-2">Availability</th>
                        <th className="p-2">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productsList.map((product, idx) => {
                        const getInventoryAvailability = (product) => {
                          if (product.isOneSize) {
                            return getOneSizeProductAvailability(product);
                          } else if (product.isCombo) {
                            return getComboProductAvailability(product);
                          } else {
                            return getAvailableProduct(product);
                          }
                        };
                        return (
                          <tr key={product.id} className="odd:bg-gray-200">
                            <td className="p-2">{idx + 1}</td>
                            <td className="p-2">{product.name}</td>
                            <td className="p-2">{product.category}</td>
                            <td className="p-2">
                              {product.subcategory.toString() || 'NA'}
                            </td>
                            <td className="p-2">
                              {getInventoryAvailability(product)
                                .isEmptyInventory
                                ? 'Out of stock'
                                : 'In stock'}
                            </td>
                            <td className="p-2">
                              <StyledLink
                                linkText="View"
                                path={`/manage-products/edit/${product.id}`}
                              />
                              {/* <AltStyledButton
                                btnText="Delete"
                                clickHandler={() => deleteProduct(product.id)}
                              /> */}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="max-w-lg mx-auto bg-background/50 min-h-60 shadow-lg rounded-se-2xl px-5 py-8">
                  <p className="uppercase text-center">
                    No Product to show at this time.
                  </p>
                </div>
              )}
            </>
          )}
        </>
      )}
    </SidebarLayout>
  );
};
export default ManageProducts;
