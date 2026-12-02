import ContactCards from '@/components/contact/ContactCards';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import CollectionHeader from '@/components/typography/CollectionHeader';

const ContactUs = () => {
  return (
    <MainLayout>
      <Container>
        <CollectionHeader className="my-8">Contact us</CollectionHeader>
        <ContactCards className="mb-20" />
      </Container>
    </MainLayout>
  );
};

export default ContactUs;
