import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../../services/catalogService';
import SearchBar from '../../components/common/SearchBar';
import ProductGrid from '../../components/common/ProductGrid';
import Pagination from '../../components/ui/Pagination';
import ErrorState from '../../components/ui/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { isAuthenticated } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadSearch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts({ q: query.trim() || undefined, page, limit: 12 });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    loadSearch();
  }, [loadSearch]);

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
      <div className="border-b border-[#E4E4E7] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
          {query ? `Search results for "${query}"` : 'Search Catalog'}
        </h1>
        <p className="mt-1.5 text-sm text-[#71717A] tabular-nums">
          {pagination.total} {pagination.total === 1 ? 'product' : 'products'} found
        </p>
        <div className="mt-5 max-w-xl">
          <SearchBar
            initialQuery={query}
            onSearch={(next) => setSearchParams(next ? { q: next } : {})}
          />
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {error ? (
          <ErrorState description={error} onRetry={loadSearch} />
        ) : (
          <>
            <ProductGrid
              products={products}
              loading={loading}
              emptyTitle="No matching products"
              emptyDescription="Try searching by another keyword, category, or product SKU."
              onClearFilters={query ? () => setSearchParams({}) : undefined}
              isWishlisted={isWishlisted}
              onWishlistToggle={handleWishlistToggle}
            />
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
