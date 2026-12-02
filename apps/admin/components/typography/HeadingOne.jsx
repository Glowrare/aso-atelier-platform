const HeadingOne = ({ children, className = '' }) => {
  return (
    <h1 className={`font-abel text-4xl leading-none text-brand-accessible mb-6 ${className}`}>
      {children}
    </h1>
  );
};
export default HeadingOne;
