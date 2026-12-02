/** @type {import('tailwindcss').Config} */
import { fontFamily } from 'tailwindcss/defaultTheme';

export const content = {
  relative: true,
  files: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,jsx,mjs}',
  ],
};
export const theme = {
  extend: {
    colors: {
      background: ({ opacityValue }) =>
        `rgba(var(--background), ${opacityValue ?? 1})`,
      'footer-grey': ({ opacityValue }) =>
        `rgba(var(--footer-grey), ${opacityValue ?? 1})`,
      brand: ({ opacityValue }) => `rgba(var(--brand), ${opacityValue ?? 1})`,
      'brand-accessible': ({ opacityValue }) =>
        `rgba(var(--brand-accessible), ${opacityValue ?? 1})`,
    },
    fontFamily: {
      inter: ['var(--font-inter)', ...fontFamily.sans],
      abel: ['var(--font-abel)', ...fontFamily.sans],
      italianno: ['var(--font-italianno)', ...fontFamily.serif],
    },
  },
};
export const plugins = [];
