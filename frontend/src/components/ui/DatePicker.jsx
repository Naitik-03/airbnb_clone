import { useState } from 'react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  isBefore,
  startOfToday,
  getDay,
} from 'date-fns';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const DatePicker = ({ checkIn, checkOut, onChange, onClose }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = startOfToday();
  const nextMonth = addMonths(currentMonth, 1);

  const handleDateClick = (day) => {
    if (isBefore(day, today)) return;

    if (!checkIn || (checkIn && checkOut)) {
      onChange(day, null);
    } else if (checkIn && !checkOut) {
      if (isBefore(day, checkIn)) {
        onChange(day, null);
      } else {
        onChange(checkIn, day);
      }
    }
  };

  const renderMonth = (monthDate) => {
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDay = getDay(monthStart); // 0 (Sun) - 6 (Sat)

    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    return (
      <div className="w-64 select-none">
        <h4 className="text-center font-semibold text-sm text-airbnb-dark mb-4">
          {format(monthDate, 'MMMM yyyy')}
        </h4>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-airbnb-light font-medium mb-2">
          {weekdays.map((wd) => (
            <span key={wd}>{wd}</span>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
          {/* Empty prefix slots for starting day */}
          {Array.from({ length: startDay }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}

          {days.map((day) => {
            const isPast = isBefore(day, today);
            const isStart = checkIn && isSameDay(day, checkIn);
            const isEnd = checkOut && isSameDay(day, checkOut);
            const inRange =
              checkIn &&
              checkOut &&
              isWithinInterval(day, { start: checkIn, end: checkOut });

            return (
              <button
                key={day.toISOString()}
                type="button"
                disabled={isPast}
                onClick={() => handleDateClick(day)}
                className={`h-9 w-9 mx-auto flex items-center justify-center rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isStart || isEnd
                    ? 'bg-airbnb-dark text-white'
                    : inRange
                    ? 'bg-gray-100 text-airbnb-dark rounded-none'
                    : isPast
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-airbnb-dark hover:border hover:border-airbnb-dark'
                }`}
              >
                {format(day, 'd')}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-white rounded-3xl p-6 shadow-airbnb-card border border-airbnb-border animate-fade-in"
    >
      {/* Month Navigation Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-full hover:bg-airbnb-hover text-airbnb-dark transition-colors"
        >
          <FiChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-full hover:bg-airbnb-hover text-airbnb-dark transition-colors"
        >
          <FiChevronRight size={18} />
        </button>
      </div>

      {/* Two Months Side-by-Side */}
      <div className="flex flex-col sm:flex-row gap-8 justify-center">
        {renderMonth(currentMonth)}
        {renderMonth(nextMonth)}
      </div>

      {/* Bottom Actions */}
      <div className="mt-6 pt-4 border-t border-airbnb-border flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChange(null, null)}
          className="text-xs font-semibold text-airbnb-dark underline hover:text-primary transition-colors"
        >
          Clear dates
        </button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="py-1.5 px-4 bg-airbnb-dark text-white text-xs font-semibold rounded-lg hover:bg-black transition-colors"
          >
            Apply
          </button>
        )}
      </div>
    </div>
  );
};

export default DatePicker;
