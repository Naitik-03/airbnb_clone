import React, { useState } from 'react';

export default function EarningsChart({ data = [] }) {
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const maxEarnings = Math.max(
    ...data.map((d) => Number(d.earnings || 0)),
    10000 // default minimum scale
  );

  const currentMonthNum = new Date().getMonth() + 1;

  // Nice tick values
  const yTicks = [
    maxEarnings,
    maxEarnings * 0.75,
    maxEarnings * 0.5,
    maxEarnings * 0.25,
    0
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-xs">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-gray-900">
            Monthly Performance
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Host payouts after fees across the year
          </p>
        </div>

        {hoveredMonth && (
          <div className="text-right animate-fadeIn">
            <span className="text-xs text-gray-500 font-medium">
              {hoveredMonth.month_name}:{' '}
            </span>
            <span className="text-sm font-bold text-gray-900">
              ₹{Number(hoveredMonth.earnings || 0).toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-gray-400 ml-2">
              ({hoveredMonth.bookings_count} bookings · {hoveredMonth.nights_booked} nights)
            </span>
          </div>
        )}
      </div>

      {/* Chart Canvas */}
      <div className="relative h-64 sm:h-72 flex items-end gap-2 sm:gap-4 pt-6 pb-6 border-b border-gray-100">
        {/* Background Y-Gridlines */}
        <div className="absolute inset-x-0 inset-y-6 flex flex-col justify-between pointer-events-none">
          {yTicks.map((tick, idx) => (
            <div key={idx} className="border-b border-gray-100 w-full flex items-center justify-between">
              <span className="text-[10px] text-gray-400 -mt-3">
                {tick >= 100000
                  ? `₹${(tick / 100000).toFixed(1)}L`
                  : tick >= 1000
                  ? `₹${Math.round(tick / 1000)}k`
                  : `₹${Math.round(tick)}`}
              </span>
            </div>
          ))}
        </div>

        {/* Bars */}
        <div className="relative z-10 w-full h-full flex items-end justify-between gap-1.5 sm:gap-3 pl-8">
          {data.map((m) => {
            const heightPercent = maxEarnings > 0
              ? Math.max(4, (Number(m.earnings || 0) / maxEarnings) * 100)
              : 4;
            const isCurrentMonth = m.month_num === currentMonthNum;
            const isHovered = hoveredMonth?.month_num === m.month_num;

            return (
              <div
                key={m.month_num}
                onMouseEnter={() => setHoveredMonth(m)}
                onMouseLeave={() => setHoveredMonth(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
              >
                {/* Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-xl transition-all duration-300 ${
                    isHovered
                      ? 'bg-black shadow-md'
                      : isCurrentMonth
                      ? 'bg-primary'
                      : Number(m.earnings || 0) > 0
                      ? 'bg-gray-800 hover:bg-black'
                      : 'bg-gray-200/80 hover:bg-gray-300'
                  }`}
                />

                {/* X-Label */}
                <span
                  className={`text-[11px] sm:text-xs mt-3 transition-colors ${
                    isCurrentMonth
                      ? 'font-bold text-primary'
                      : isHovered
                      ? 'font-bold text-black'
                      : 'text-gray-500'
                  }`}
                >
                  {m.month_name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend & Summary Footer */}
      <div className="mt-4 flex items-center justify-between text-xs text-gray-500 flex-wrap gap-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-primary inline-block" />
            <span>Current Month</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-gray-800 inline-block" />
            <span>Earnings</span>
          </div>
        </div>
        <span>Hover over any month to view details</span>
      </div>
    </div>
  );
}
