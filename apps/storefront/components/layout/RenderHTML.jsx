import { sanitizeProductDescription } from '@aso-atelier/catalog/rich-text';

const RenderHTML = ({ htmlContent, ...props }) => {
  return (
    <div
      {...props}
      dangerouslySetInnerHTML={{
        __html: sanitizeProductDescription(htmlContent),
      }}
    />
  );
};
export default RenderHTML;
