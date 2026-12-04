import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import RenderHTML from './RenderHTML';

test('legacy descriptions are sanitized at the HTML sink while formatting stays readable', () => {
  const { container } = render(
    <RenderHTML
      htmlContent={
        '<p onclick="evil()">Cotton <strong>tunic</strong> &lt;sample&gt;</p><img src=x onerror="evil()"><script>evil()</script>'
      }
    />
  );
  expect(screen.getByText('tunic').tagName).toBe('STRONG');
  expect(container.textContent).toBe('Cotton tunic <sample>');
  expect(container.querySelector('img,script,[onclick]')).toBeNull();
});
