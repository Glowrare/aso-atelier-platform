import localFont from 'next/font/local';
import './globals.css';
import { ColoursProvider } from '@/context/ColoursContext';
import { AuthProvider } from '@/context/AuthProvider';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import Toast from '@/components/toast/Toast';

const inter = localFont({
  src: [
    { path: '../../../assets/fonts/inter-latin.woff2', weight: '400', style: 'normal' },
    { path: '../../../assets/fonts/inter-latin.woff2', weight: '700', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-inter',
});

const abel = localFont({
  src: '../../../assets/fonts/abel-latin-400.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
  variable: '--font-abel',
});

const italianno = localFont({
  src: '../../../assets/fonts/italianno-latin-400.woff2',
  weight: '400',
  style: 'normal',
  display: 'swap',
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
