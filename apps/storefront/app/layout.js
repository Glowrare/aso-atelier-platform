import { Abel, Inter, Italianno } from 'next/font/google';
import './globals.css';
import { ColoursProvider } from '@/context/ColoursContext';
import { AuthProvider } from '@/context/AuthProvider';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import Toast from '@/components/toast/Toast';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-inter',
});

const abel = Abel({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-abel',
});

const italianno = Italianno({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-italianno',
});

export const metadata = {
  title: 'Aso Atelier',
  description: 'Luxury African fashion, ready to wear and made to order.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${abel.variable} ${italianno.variable} antialiased`}
      >
        <ToastProvider>
          <CartProvider>
            <AuthProvider>
              <ColoursProvider>{children}</ColoursProvider>
            </AuthProvider>
          </CartProvider>
          <Toast />
        </ToastProvider>
      </body>
    </html>
  );
}
