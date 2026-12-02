import { Abel, Inter, Italianno } from 'next/font/google';
import './globals.css';
import { ColoursProvider } from '@/context/ColoursContext';
import { AuthProvider } from '@/context/AuthProvider';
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
  title: 'Admin Portal | Aso Atelier',
  description: 'Welcome to our site',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${abel.variable} ${italianno.variable} antialiased`}
      >
        <ToastProvider>
          <AuthProvider>
            <ColoursProvider>{children}</ColoursProvider>
          </AuthProvider>
          <Toast />
        </ToastProvider>
      </body>
    </html>
  );
}
