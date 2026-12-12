import React, { useState } from 'react';

export default function Chart({
  title,
  subtitle,
  data = [],
  labelKey = 'month_name',
  valueKey = 'value',
  color = 'slate',
  formatValue = (v) => v
}) {
  const [hoveredItem, setHoveredItem] = useState(null);

  const maxValue = Math.max(
    ...data.map((d) => Number(d[valueKey] || 0)),
    10
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs">
      <div className="flex items-center justify-between mb-6">
        <div>
          {title && <h3 className="text-base font-bold text-slate-900">{title}</h3>}
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        {hoveredItem && (
          <div className="text-right">
            <span className="text-xs text-slate-500 font-medium">
              {hoveredItem[labelKey]}:{' '}
            </span>
            <span className="text-sm font-bold text-slate-900">
              {formatValue(hoveredItem[valueKey])}
            </span>
          </div>
        )}
      </div>

      <div className="h-56 flex items-end gap-1.5 sm:gap-3 pt-6 border-b border-slate-100">
        {data.map((item, idx) => {
          const val = Number(item[valueKey] || 0);
          const heightPercent = maxValue > 0 ? Math.max(4, (val / maxValue) * 100) : 4;
          const isHovered = hoveredItem === item;

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredItem(item)}
              onMouseLeave={() => setHoveredItem(null)}
              className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
            >
              <div
                style={{ height: `${heightPercent}%` }}
                className={`w-full rounded-t-xl transition-all duration-300 ${
                  isHovered
                    ? 'bg-rose-600 shadow-md scale-y-[1.02]'
                    : color === 'rose'
                    ? 'bg-rose-500 hover:bg-rose-600'
                    : color === 'emerald'
                    ? 'bg-emerald-500 hover:bg-emerald-600'
                    : 'bg-slate-800 hover:bg-slate-900'
                }`}
              />

              <span
                className={`text-[10px] sm:text-xs mt-2.5 transition-colors truncate w-full text-center ${
                  isHovered ? 'font-bold text-slate-900' : 'text-slate-400'
                }`}
              >
                {item[labelKey]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
