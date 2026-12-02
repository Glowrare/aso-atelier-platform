import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import { COLLECTION_CATEGORIES_MAP } from '@/lib/static/categories';
import Image from 'next/image';
import Link from 'next/link';

const Collections = () => {
  return (
    <MainLayout>
      <Container>
        <CollectionHeader className="my-10">The collections</CollectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6 mb-28">
          {Object.keys(COLLECTION_CATEGORIES_MAP).map((category) => (
            <Link
              href={`/collections/${category}`}
              className="block group overflow-hidden"
              key={category}
            >
              <div className="overflow-hidden w-full mb-3">
                <Image
                  src={COLLECTION_CATEGORIES_MAP[category].main}
                  alt={category}
                  width={640}
                  height={640}
                  className="object-cover w-full aspect-[4/5] object-center"
                />
              </div>
              <div className="font-abel text-2xl text-center text-brand-accessible">
                {COLLECTION_CATEGORIES_MAP[category].name.replace(/^Aso /, '')}
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </MainLayout>
  );
};

export default Collections;
