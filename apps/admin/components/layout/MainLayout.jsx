import Header from './Header';
import Footer from './Footer';

const MainLayout = ({ children }) => {
  return (
    <>
      <Header />
      <main className="text-xl min-h-[60vh] font-inter">{children}</main>
      <Footer />
    </>
  );
};

export default MainLayout;
