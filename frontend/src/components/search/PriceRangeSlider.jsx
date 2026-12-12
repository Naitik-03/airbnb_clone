import React from 'react';

export default function PriceRangeSlider({
  min = 500,
  max = 50000,
  minValue = 500,
  maxValue = 50000,
  onChange,
  histogramData = [12, 24, 45, 60, 85, 100, 75, 55, 40, 30, 20, 15, 10, 8, 4]
}) {
  const handleMinChange = (e) => {
    const value = Math.min(Number(e.target.value), maxValue - 500);
    onChange(value, maxValue);
  };

  const handleMaxChange = (e) => {
    const value = Math.max(Number(e.target.value), minValue + 500);
    onChange(minValue, value);
  };

  const minPercent = Math.max(0, Math.min(100, ((minValue - min) / (max - min)) * 100));
  const maxPercent = Math.max(0, Math.min(100, ((maxValue - min) / (max - min)) * 100));

  return (
    <div className="w-full">
      {/* Histogram bars */}
      <div className="h-16 flex items-end gap-1 px-3 mb-2">
        {histogramData.map((val, idx) => {
          const barPercent = (idx / (histogramData.length - 1)) * 100;
          const isInRange = barPercent >= minPercent && barPercent <= maxPercent;
          return (
            <div
              key={idx}
              className={`flex-1 rounded-t transition-colors duration-150 ${
                isInRange ? 'bg-primary' : 'bg-gray-200'
              }`}
              style={{ height: `${val}%` }}
            />
          );
        })}
      </div>

      {/* Dual slider track */}
      <div className="relative w-full h-8 flex items-center">
        <div className="absolute w-full h-1 bg-gray-200 rounded-full" />
        <div
          className="absolute h-1 bg-primary rounded-full"
          style={{
            left: `${minPercent}%`,
            width: `${Math.max(0, maxPercent - minPercent)}%`
          }}
        />

        <input
          type="range"
          min={min}
          max={max}
          step={200}
          value={minValue}
          onChange={handleMinChange}
          className="absolute w-full appearance-none bg-transparent pointer-events-none z-20 cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-gray-800 [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-gray-800"
        />

        <input
          type="range"
          min={min}
          max={max}
          step={200}
          value={maxValue}
          onChange={handleMaxChange}
          className="absolute w-full appearance-none bg-transparent pointer-events-none z-20 cursor-pointer [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-gray-800 [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-gray-800"
        />
      </div>

      {/* Min / Max text inputs */}
      <div className="flex items-center justify-between gap-4 mt-3">
        <div className="flex-1 border border-gray-300 rounded-xl px-3 py-2 focus-within:border-black focus-within:ring-1 focus-within:ring-black">
          <label className="block text-[11px] text-gray-500 font-medium">Minimum</label>
          <div className="flex items-center text-sm font-semibold">
            <span className="text-gray-500 mr-1">₹</span>
            <input
              type="number"
              value={minValue}
              onChange={(e) => onChange(Math.max(min, Number(e.target.value) || min), maxValue)}
              className="w-full border-none p-0 focus:ring-0 text-sm font-semibold"
            />
          </div>
        </div>

        <span className="text-gray-400 font-bold">—</span>

        <div className="flex-1 border border-gray-300 rounded-xl px-3 py-2 focus-within:border-black focus-within:ring-1 focus-within:ring-black">
          <label className="block text-[11px] text-gray-500 font-medium">Maximum</label>
          <div className="flex items-center text-sm font-semibold">
            <span className="text-gray-500 mr-1">₹</span>
            <input
              type="number"
              value={maxValue}
              onChange={(e) => onChange(minValue, Math.min(max, Number(e.target.value) || max))}
              className="w-full border-none p-0 focus:ring-0 text-sm font-semibold"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
