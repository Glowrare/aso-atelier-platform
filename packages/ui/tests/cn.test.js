import { expect, test } from 'vitest';
import { cn } from '../src/cn.mjs';

test('combines conditional classes and nested arrays', () => {
  expect(
    cn('flex', [false, 'items-center'], { hidden: false, 'font-bold': true }),
  ).toBe('flex items-center font-bold');
});

test('resolves Tailwind 3 conflicts while retaining responsive variants', () => {
  expect(cn('px-2 bg-white md:px-4', 'px-6 bg-black')).toBe(
    'md:px-4 px-6 bg-black',
  );
});
