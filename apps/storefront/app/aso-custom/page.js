import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';
import StyledLink from '@/components/ui/StyledLink';
import Image from 'next/image';

const reasons = [
  'Cut for the person who will wear it, including children',
  'Adire, aso-oke, lace, and plain cloth',
  'A quote within one business day',
  'Most orders leave the table in two to four weeks',
  'Free standard shipping in Canada on orders over $160',
];

const AsoCustom = () => {
  return (
    <MainLayout>
      <Container>
        <CollectionHeader className="my-8">Made to order</CollectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:items-center">
          <div>
            <Image
              alt="A fitting at the Aso Atelier table, with cloth for a man, a woman, and a child"
              src="/home/custom.jpg"
              width={1200}
              height={900}
              className="w-full h-auto object-cover"
            />
          </div>
          <div>
            <h2 className="font-abel text-3xl text-brand-accessible mb-4">
              Why the order book
            </h2>
            <ul className="space-y-3 text-base leading-relaxed">
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="my-10 max-w-3xl text-base leading-relaxed">
          <h2 className="font-abel text-3xl text-brand-accessible mb-4">
            How to start a piece
          </h2>
          <ul className="list-disc ms-5 space-y-3">
            <li>
              Tell us the occasion, the date, and who the cloth is for. A
              wedding, a naming, Sunday, or a set for the whole house all start
              the same way.
            </li>
            <li>
              Send a photo of the cloth, or of a piece you want repeated, plus
              measurements if you have them. If you do not, we will send the
              list we need.
            </li>
            <li>
              We reply with a quote before any cloth is cut. You approve the
              notes, then the table starts.
            </li>
          </ul>
        </div>
        <div className="mb-20">
          <StyledLink
            linkText="Start an order"
            path="/contact-us/write-message"
          />
        </div>
      </Container>
    </MainLayout>
  );
};

export default AsoCustom;
