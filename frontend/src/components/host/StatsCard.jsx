import React from 'react';

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  onClick
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-gray-200/80 rounded-2xl p-5 shadow-xs transition-all ${
        onClick ? 'cursor-pointer hover:shadow-md hover:border-gray-300' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {title}
        </span>
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-700">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {value}
        </h3>
        {badge && (
          <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-gray-400 font-normal truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
}
