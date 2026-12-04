import sanitizeHtml from 'sanitize-html';

// Matches the current Quill toolbar and synthetic descriptions. No URLs, styles,
// embedded media, scripts or event attributes are needed for product descriptions.
export function sanitizeProductDescription(value) {
  return sanitizeHtml(typeof value === 'string' ? value : '', {
    allowedTags: [
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'ol',
      'ul',
      'li',
      'blockquote',
    ],
    allowedAttributes: {},
    parseStyleAttributes: false,
    nestingLimit: 20,
  });
}

export function hasDescriptionText(value) {
  return (
    sanitizeHtml(sanitizeProductDescription(value), {
      allowedTags: [],
      allowedAttributes: {},
    })
      .replace(/&(?:nbsp|#160|#x0*a0);/gi, ' ')
      .trim().length > 0
  );
}
