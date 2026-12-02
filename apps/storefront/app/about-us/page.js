import ContactCards from '@/components/contact/ContactCards';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';

const sections = [
  {
    title: 'The house',
    paragraphs: [
      'Aso Atelier is a cloth house for men, women, and children. The rack holds ready pieces for the week. The order book holds the gowns, agbada, and family sets that have a date on them. Adire, aso-oke, lace, and plain cloth all come through the same table.',
      'The name is the work. Aso is cloth. The atelier is the table where it is cut, pinned, and finished. A house order is still our favourite kind: one cloth, cut into a gown, a tunic, and a child’s set, so the family arrives in the same pattern.',
    ],
  },
  {
    title: 'How the table works',
    paragraphs: [
      'Ready pieces ship as they are. If a size is not on the rack, write before you order and we will say whether it can be recut. Made-to-order starts with a note: the occasion, the date, and a photo of the cloth or of a piece you want repeated. We answer within one business day with a quote and the measurements we need.',
      'Most custom pieces leave the table in two to four weeks. A wedding, a naming, or any day that cannot move is booked first, and we will tell you straight away if the date is too close. Nothing is cut until you approve the quote. After the cloth is cut, a change is a new order.',
    ],
  },
  {
    title: 'Shipping, returns, and the fitting hour',
    paragraphs: [
      'We ship ready pieces across Canada. Standard shipping is free on orders over $160, which is the same line you see at the top of the site. Custom work ships when the piece is finished, to the address on the order.',
      'A ready piece can come back within 14 days if it has not been worn and the tags are still on. Write to us and we will send the return steps. Custom pieces are kept, because they were cut to your measurements.',
      'Measurements are by appointment, Tuesday to Saturday, 11:00 to 18:00. Sunday is closed. Messages sent through the site are read on those same days.',
    ],
  },
];

const AboutUs = () => {
  return (
    <MainLayout>
      <Container>
        <CollectionHeader className="my-8">About us</CollectionHeader>
        <div className="max-w-3xl space-y-10 text-base leading-relaxed">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-abel text-3xl text-brand-accessible mb-3">
                {section.title}
              </h2>
              <div className="space-y-4">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <ContactCards className="mt-12 mb-20" />
      </Container>
    </MainLayout>
  );
};

export default AboutUs;
