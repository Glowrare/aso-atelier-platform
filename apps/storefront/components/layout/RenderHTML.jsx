const RenderHTML = ({ htmlContent, ...props }) => {
  return <div {...props} dangerouslySetInnerHTML={{ __html: htmlContent }} />;
};
export default RenderHTML;
