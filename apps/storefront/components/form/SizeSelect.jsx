import { KIDS_SIZES_LABEL, SIZES_LABEL } from '@/lib/static/sizing';

const SizeSelect = ({
  id,
  defaultSize = 'xs',
  changeHandler,
  isKids = false,
  className = '',
  isUnavailable = false,
  group = '',
}) => {
  return (
    <div
      className={`relative ${className}`}
      // title={isKids ? KIDS_SIZES_LABEL[id].name : SIZES_LABEL[id].name}
    >
      <input
        type="radio"
        name={`size-${group}`}
        className={`inset-0 opacity-0 h-full w-full absolute peer cursor-pointer ${
          isUnavailable ? 'cursor-not-allowed' : ''
        }`}
        onChange={() => changeHandler(id, group)}
        defaultChecked={id === defaultSize}
        disabled={isUnavailable}
      />
      <label
        className={`block py-3 px-2 border min-w-14 text-center border-black peer-hover:bg-footer-grey/15 peer-checked:bg-footer-grey/20 ${
          isUnavailable ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {isKids ? KIDS_SIZES_LABEL[id].label : SIZES_LABEL[id].label}
        {isUnavailable && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="absolute w-full h-full"
              viewBox="0 0 24 24"
              fill="none"
              stroke="black"
              strokeWidth={2}
            >
              <line x1="0" y1="0" x2="24" y2="24" />
              <line x1="24" y1="0" x2="0" y2="24" />
            </svg>
          </div>
        )}
        <span className="sr-only">
          Select {isKids ? KIDS_SIZES_LABEL[id].name : SIZES_LABEL[id].name}
        </span>
      </label>
    </div>
  );
};

export default SizeSelect;
