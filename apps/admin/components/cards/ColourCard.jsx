import StyledButton from '../ui/StyledButton';

const ColourCard = ({ colour, clickHandler }) => {
  return (
    <div
      className={`shadow-md rounded-lg bg-white p-3 flex items-center justify-between gap-3`}
    >
      <div>
        <div className="text-lg mb-2">{colour.name}</div>
        <StyledButton
          btnText="Edit"
          clickHandler={() => clickHandler(colour.id)}
        />
      </div>
      <div
        className="w-16 h-16 rounded-full"
        style={{ background: colour.palette }}
      ></div>
    </div>
  );
};
export default ColourCard;
