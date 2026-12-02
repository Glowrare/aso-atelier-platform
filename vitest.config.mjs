import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const localPath = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  // Next.js sources contain JSX in both .js and .jsx files.
  esbuild: {
    loader: 'jsx',
    include: /\/(apps|packages|tests)\/.*\.jsx?$/,
    exclude: [],
    jsx: 'automatic',
  },
  test: {
    environment: 'jsdom',
    setupFiles: [localPath('./tests/components/setup.js')],
    projects: [
      ...['storefront', 'admin'].map((app) => ({
        extends: true,
        resolve: { alias: { '@': localPath(`./apps/${app}/`) } },
        test: {
          name: app,
          include: [`apps/${app}/**/*.test.{js,jsx}`],
        },
      })),
      {
        extends: true,
        test: {
          name: 'workspace',
          include: ['tests/components/**/*.test.{js,jsx}', 'packages/**/*.test.{js,jsx}'],
        },
      },
    ],
  },
});
