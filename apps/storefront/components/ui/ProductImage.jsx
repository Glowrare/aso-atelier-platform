'use client';

import Image from 'next/image';
import { useState } from 'react';
import { productImage, PRODUCT_PLACEHOLDER } from '@aso-atelier/catalog/images';

export default function ProductImage({ src, alt, ...props }) {
  const source = productImage(src);
  const [failedSource, setFailedSource] = useState(null);
  return (
    <Image
      {...props}
      alt={alt}
      src={failedSource === source ? PRODUCT_PLACEHOLDER : source}
      onError={() => setFailedSource(source)}
    />
  );
}
