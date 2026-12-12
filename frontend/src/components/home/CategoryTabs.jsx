import { useRef, useState, useEffect } from 'react';
import {
  MdOutlinePool,
  MdOutlineBeachAccess,
  MdOutlineCabin,
  MdOutlineLandscape,
  MdOutlineApartment,
  MdOutlineHouse,
} from 'react-icons/md';
import {
  GiCampfire,
  GiIsland,
  GiCastle,
  GiTreehouse,
  GiMountainCave,
  GiWaterSplash,
} from 'react-icons/gi';
import { FiChevronLeft, FiChevronRight, FiSliders } from 'react-icons/fi';

const iconLookup = {
  'icons': <MdOutlineHouse size={24} />,
  'amazing-pools': <MdOutlinePool size={24} />,
  'beachfront': <MdOutlineBeachAccess size={24} />,
  'cabins': <MdOutlineCabin size={24} />,
  'countryside': <MdOutlineLandscape size={24} />,
  'amazing-views': <MdOutlineLandscape size={24} />,
  'farms': <GiCampfire size={24} />,
  'lakefront': <GiIsland size={24} />,
  'mansions': <MdOutlineApartment size={24} />,
  'treehouses': <GiTreehouse size={24} />,
  'castles': <GiCastle size={24} />,
  'tiny-homes': <MdOutlineCabin size={24} />,
  'tropical': <GiIsland size={24} />,
  'omg': <GiWaterSplash size={24} />,
  'domes': <GiMountainCave size={24} />,
  'camping': <GiCampfire size={24} />,
};

const CategoryTabs = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  showTotalBeforeTaxes,
  onToggleTotalBeforeTaxes,
  onOpenFilters,
}) => {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categories]);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const offset = direction === 'left' ? -350 : 350;
      scrollContainerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkScroll, 350);
    }
  };

  return (
    <div className="sticky top-20 z-20 bg-white border-b border-airbnb-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4">
        {/* Horizontal Category Scroll Container */}
        <div className="relative flex-1 flex items-center overflow-hidden">
          {/* Left Arrow Button */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scroll('left')}
              className="absolute left-0 z-10 w-8 h-8 rounded-full border border-airbnb-border bg-white shadow-sm hover:shadow-md flex items-center justify-center text-airbnb-dark transition-all"
            >
              <FiChevronLeft size={16} />
            </button>
          )}

          {/* Categories List */}
          <div
            ref={scrollContainerRef}
            onScroll={checkScroll}
            className="flex items-center gap-8 overflow-x-auto no-scrollbar scroll-smooth py-1 px-2"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id || cat.slug}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug)}
                  className={`flex flex-col items-center gap-2 pb-2 min-w-max transition-all text-xs font-semibold border-b-2 cursor-pointer ${
                    isSelected
                      ? 'border-airbnb-dark text-airbnb-dark opacity-100'
                      : 'border-transparent text-airbnb-light opacity-70 hover:opacity-100 hover:border-airbnb-border'
                  }`}
                >
                  <span className={`${isSelected ? 'text-airbnb-dark' : 'text-airbnb-light'}`}>
                    {iconLookup[cat.slug] || <MdOutlineHouse size={24} />}
                  </span>
                  <span className="whitespace-nowrap">{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Arrow Button */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scroll('right')}
              className="absolute right-0 z-10 w-8 h-8 rounded-full border border-airbnb-border bg-white shadow-sm hover:shadow-md flex items-center justify-center text-airbnb-dark transition-all"
            >
              <FiChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Right Action Controls: Filters & Taxes Toggle */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {/* Filters Button */}
          <button
            type="button"
            onClick={onOpenFilters}
            className="flex items-center gap-2 py-2.5 px-4 border border-airbnb-border rounded-xl text-xs font-semibold text-airbnb-dark hover:border-airbnb-dark transition-colors cursor-pointer"
          >
            <FiSliders size={14} />
            <span>Filters</span>
          </button>

          {/* "Display total before taxes" Toggle */}
          <div
            onClick={onToggleTotalBeforeTaxes}
            className="flex items-center gap-3 py-2 px-3.5 border border-airbnb-border rounded-xl text-xs font-semibold text-airbnb-dark hover:border-airbnb-dark transition-colors cursor-pointer select-none"
          >
            <span>Display total before taxes</span>
            <div
              className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${
                showTotalBeforeTaxes ? 'bg-airbnb-dark' : 'bg-gray-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  showTotalBeforeTaxes ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryTabs;
