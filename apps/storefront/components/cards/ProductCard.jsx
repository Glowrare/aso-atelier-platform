import getAvailableProduct, {
  getComboProductAvailability,
  getOneSizeProductAvailability,
} from '@/lib/helpers/getAvailableProduct';
import kebabCase from 'lodash.kebabcase';
import Image from 'next/image';
import ProductImage from '@/components/ui/ProductImage';
import Link from 'next/link';

const ProductCard = ({ product }) => {
  const getInventoryAvailability = (product) => {
    if (product.isOneSize) {
      return getOneSizeProductAvailability(product);
    } else if (product.isCombo) {
      return getComboProductAvailability(product);
    } else {
      return getAvailableProduct(product);
    }
  };

  const isAvailableInventory = getInventoryAvailability(product);
  const nameKebab = kebabCase(product.name);

  return (
    <li className="overflow-hidden relative group">
      <div className="group-hover:scale-105 group-hover:shadow-md transition-transform duration-300">
        <ProductImage
          src={product.image}
          alt={product.name}
          width={1200}
          height={1600}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 33vw, 25vw"
          quality={90}
          className="object-cover w-full h-[500px]"
        />
      </div>
      <div className="pt-4">
        <div className="font-abel text-xl text-brand-accessible">
          {product.name}
        </div>
        {isAvailableInventory.isEmptyInventory ? (
          <div className="text-sm mt-1">Out of stock</div>
        ) : (
          <div className="flex justify-between gap-6 mt-1 text-sm">
            <div>${isAvailableInventory.price?.toFixed(2)}</div>
            <button
              type="button"
              onClick={() => console.log(product.id)}
              className="relative z-[2]"
            >
              <Image
                src="/icons/boxicons/heart.svg"
                height={24}
                width={24}
                alt="Wishlist"
              />
            </button>
          </div>
        )}
      </div>
      <Link
        href={`/collections/${product.category}/${product.id}_${nameKebab}`}
        className="absolute inset-0"
        title={`View Details for ${product.name}`}
      >
        <span className="sr-only">View Details for {product.name}</span>
      </Link>
    </li>
  );
};
export default ProductCard;
