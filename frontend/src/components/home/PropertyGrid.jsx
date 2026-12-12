import PropertyCard from './PropertyCard';

const SkeletonCard = () => (
  <div className="flex flex-col space-y-3 animate-pulse">
    <div className="aspect-square w-full rounded-2xl bg-gray-200" />
    <div className="h-4 bg-gray-200 rounded-md w-3/4" />
    <div className="h-3 bg-gray-200 rounded-md w-1/2" />
    <div className="h-4 bg-gray-200 rounded-md w-1/3" />
  </div>
);

const PropertyGrid = ({
  properties = [],
  loading = false,
  showTotalBeforeTaxes = false,
  onResetCategory,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
        {Array.from({ length: 8 }).map((_, idx) => (
          <SkeletonCard key={idx} />
        ))}
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <div className="w-16 h-16 bg-airbnb-surface rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
          🏖️
        </div>
        <h3 className="text-xl font-bold text-airbnb-dark mb-1">
          No stays found in this category
        </h3>
        <p className="text-sm text-airbnb-light max-w-sm mx-auto mb-6">
          Try selecting another category or clear your search filters to explore all available places.
        </p>
        {onResetCategory && (
          <button
            type="button"
            onClick={onResetCategory}
            className="py-2.5 px-6 bg-airbnb-dark text-white rounded-xl text-xs font-semibold hover:bg-black transition-colors"
          >
            Show all stays
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          showTotalBeforeTaxes={showTotalBeforeTaxes}
        />
      ))}
    </div>
  );
};

export default PropertyGrid;
