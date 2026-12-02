const ColourSelect = ({
  colourObj,
  colourDetails,
  changeHandler,
  defaultColour,
}) => {
  return (
    <div className="relative" title={colourDetails.name}>
      <input
        type="radio"
        name="colour"
        className=" inset-0 opacity-0 h-full w-full absolute peer cursor-pointer"
        onChange={() => changeHandler(colourObj.colour)}
        defaultChecked={colourObj.colour === defaultColour}
      />
      <div className="uppercase text-base">{colourDetails.name}</div>
      <label
        className="block h-[30px] w-[30px] border border-black peer-checked:outline peer-checked:outline-offset-2 peer-checked:outline-black mx-auto"
        style={{ backgroundColor: colourDetails.palette }}
      >
        <span className="sr-only">Select {colourDetails.name}</span>
      </label>
    </div>
  );
};
export default ColourSelect;
