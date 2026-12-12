import { FiMinus, FiPlus } from 'react-icons/fi';

const Counter = ({ title, subtitle, value = 0, onChange, minValue = 0, maxValue = 16 }) => {
  const handleDecrement = (e) => {
    e.stopPropagation();
    if (value > minValue) {
      onChange(value - 1);
    }
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    if (value < maxValue) {
      onChange(value + 1);
    }
  };

  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <h4 className="font-semibold text-sm text-airbnb-dark">{title}</h4>
        {subtitle && <p className="text-xs text-airbnb-light mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={value <= minValue}
          className="w-8 h-8 rounded-full border border-airbnb-border flex items-center justify-center text-airbnb-light hover:text-airbnb-dark hover:border-airbnb-dark transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
        >
          <FiMinus size={13} />
        </button>

        <span className="w-5 text-center font-medium text-sm text-airbnb-dark">
          {value}
        </span>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={value >= maxValue}
          className="w-8 h-8 rounded-full border border-airbnb-border flex items-center justify-center text-airbnb-light hover:text-airbnb-dark hover:border-airbnb-dark transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
        >
          <FiPlus size={13} />
        </button>
      </div>
    </div>
  );
};

export default Counter;
