import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../services/api';
import SearchBar from '../components/home/SearchBar';
import CategoryTabs from '../components/home/CategoryTabs';
import PropertyGrid from '../components/home/PropertyGrid';
import toast from 'react-hot-toast';

const Home = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTotalBeforeTaxes, setShowTotalBeforeTaxes] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // 1. Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        const list = response.data?.categories || [];
        setCategories(list);
        if (list.length > 0 && !selectedCategory) {
          setSelectedCategory(list[0].slug);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  // 2. Fetch properties whenever category changes
  useEffect(() => {
    if (!selectedCategory) return;

    const fetchProperties = async () => {
      setLoading(true);
      try {
        const endpoint =
          selectedCategory === 'icons'
            ? `/home/featured?limit=24&offset=0`
            : `/home/category/${selectedCategory}?limit=24&offset=0`;

        const response = await api.get(endpoint);
        const list = response.data?.properties || [];
        setProperties(list);
        setHasMore(list.length >= 24);
        setPage(0);
      } catch (err) {
        console.error('Failed to fetch properties', err);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [selectedCategory]);

  const handleSelectCategory = (slug) => {
    setSelectedCategory(slug);
  };

  const handleSearch = (searchCriteria) => {
    const params = new URLSearchParams();
    if (searchCriteria.location) params.set('location', searchCriteria.location);
    if (searchCriteria.checkIn) params.set('checkIn', format(searchCriteria.checkIn, 'yyyy-MM-dd'));
    if (searchCriteria.checkOut) params.set('checkOut', format(searchCriteria.checkOut, 'yyyy-MM-dd'));
    if (searchCriteria.guests) params.set('guests', String(searchCriteria.guests));
    navigate(`/search?${params.toString()}`);
  };

  const handleLoadMore = async () => {
    const nextOffset = (page + 1) * 24;
    try {
      const endpoint =
        selectedCategory === 'icons'
          ? `/home/featured?limit=24&offset=${nextOffset}`
          : `/home/category/${selectedCategory}?limit=24&offset=${nextOffset}`;

      const response = await api.get(endpoint);
      const newItems = response.data?.properties || [];
      if (newItems.length > 0) {
        setProperties((prev) => [...prev, ...newItems]);
        setPage((prev) => prev + 1);
        setHasMore(newItems.length >= 24);
      } else {
        setHasMore(false);
        toast('All available stays loaded.');
      }
    } catch (err) {
      toast.error('Could not load more stays.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Search Bar Section */}
      <div className="pt-4 pb-6 px-4 sm:px-6 lg:px-8 border-b border-airbnb-border/40 bg-white">
        <SearchBar onSearch={handleSearch} />
      </div>

      {/* Category Tabs Bar */}
      <CategoryTabs
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        showTotalBeforeTaxes={showTotalBeforeTaxes}
        onToggleTotalBeforeTaxes={() => setShowTotalBeforeTaxes(!showTotalBeforeTaxes)}
        onOpenFilters={() => toast('Advanced filter modal will open in Sprint 5.')}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Properties Grid */}
        <PropertyGrid
          properties={properties}
          loading={loading}
          showTotalBeforeTaxes={showTotalBeforeTaxes}
          onResetCategory={() => setSelectedCategory('icons')}
        />

        {/* Show More Pagination Button */}
        {!loading && hasMore && properties.length > 0 && (
          <div className="text-center mt-14 mb-8">
            <h4 className="font-semibold text-lg text-airbnb-dark mb-2">
              Continue exploring stays in India
            </h4>
            <button
              type="button"
              onClick={handleLoadMore}
              className="py-3 px-8 bg-airbnb-dark hover:bg-black text-white text-sm font-semibold rounded-xl shadow-sm transition-all transform active:scale-95"
            >
              Show more
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
