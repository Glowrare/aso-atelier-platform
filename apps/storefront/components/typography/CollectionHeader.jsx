const CollectionHeader = ({ children, className = '' }) => {
  return (
    <div className={`font-abel text-4xl md:text-5xl leading-none text-brand-accessible ${className}`}>
      {children}
    </div>
  );
};
export default CollectionHeader;
