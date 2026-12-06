// Copyright 2019-present Bytedance Inc.; IconPark delete-five; Apache-2.0.
// SVG and mask identifiers adapted to React; see licenses/IconPark-Apache-2.0.txt.
const Delete = ({ width = 48, height = 48, className }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 48 48"
      className={className}
    >
      <defs>
        <mask id="ipSDeleteFive0">
          <g fill="none" strokeLinejoin="round" strokeWidth={4}>
            <path
              stroke="#fff"
              strokeLinecap="round"
              d="M8 11h32M18 5h12"
            ></path>
            <path
              fill="#fff"
              stroke="#fff"
              d="M12 17h24v23a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z"
            ></path>
            <path
              stroke="#000"
              strokeLinecap="round"
              d="m20 25l8 8m0-8l-8 8"
            ></path>
          </g>
        </mask>
      </defs>
      <path
        fill="currentColor"
        d="M0 0h48v48H0z"
        mask="url(#ipSDeleteFive0)"
      ></path>
    </svg>
  );
};
export default Delete;
