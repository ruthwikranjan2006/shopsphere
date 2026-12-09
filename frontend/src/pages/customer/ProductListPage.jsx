import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { fetchCategories, fetchProducts } from '../../services/catalogService';
import FilterPanel from '../../components/common/FilterPanel';
import ProductGrid from '../../components/common/ProductGrid';
import Pagination from '../../components/ui/Pagination';
import Button from '../../components/ui/Button';
import ErrorState from '../../components/ui/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

const DEFAULT_FILTERS = {
  category: 'all',
  minPrice: '',
  maxPrice: '',
  inStockOnly: false,
  sortBy: 'featured',
};

export default function ProductListPage() {
  const [searchParams] = useSearchParams();
  const urlSort = searchParams.get('sort') || 'featured';
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, sortBy: urlSort });

  useEffect(() => {
    setFilters((prev) => (prev.sortBy === urlSort ? prev : { ...prev, sortBy: urlSort }));
    setCurrentPage(1);
  }, [urlSort]);
  const [currentPage, setCurrentPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { isAuthenticated } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts({
        category: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        inStock: filters.inStockOnly ? 'true' : undefined,
        sort: filters.sortBy,
        page: currentPage,
        limit: 9,
      });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [filters, currentPage]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleFilterChange = (next) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const handleWishlistToggle = async (product) => {
    if (!isAuthenticated) {
      showToast({ title: 'Sign in to save items to your wishlist', variant: 'info' });
      navigate('/login');
      return;
    }
    try {
      const added = await toggleWishlist(product.id);
      showToast({
        title: added ? `Saved ${product.name}` : `Removed ${product.name} from wishlist`,
        variant: 'success',
      });
    } catch (err) {
      showToast({ title: err.message || 'Could not update wishlist', variant: 'error' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">All Products</h1>
          <p className="mt-1.5 text-sm text-[#71717A] tabular-nums">
            Showing {pagination.total} items across our curated catalog.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <div className="hidden lg:block">
          <FilterPanel
            categories={categories}
            filters={filters}
            onChange={handleFilterChange}
            onReset={() => handleFilterChange(DEFAULT_FILTERS)}
          />
        </div>

        <div className="space-y-8">
          {error ? (
            <ErrorState description={error} onRetry={loadProducts} />
          ) : (
            <>
              <ProductGrid
                columns={3}
                products={products}
                loading={loading}
                onClearFilters={() => handleFilterChange(DEFAULT_FILTERS)}
                isWishlisted={isWishlisted}
                onWishlistToggle={handleWishlistToggle}
              />
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 ml-auto h-full w-80 max-w-full overflow-y-auto bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#18181B]">Filter Catalog</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded p-1 text-[#71717A] hover:bg-[#F4F4F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <FilterPanel
              categories={categories}
              filters={filters}
              onChange={handleFilterChange}
              onReset={() => handleFilterChange(DEFAULT_FILTERS)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
