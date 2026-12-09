import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchCategories, fetchCategory, fetchProducts } from '../../services/catalogService';
import ProductGrid from '../../components/common/ProductGrid';
import Pagination from '../../components/ui/Pagination';
import { SelectInput } from '../../components/ui/FormInput';
import ErrorState from '../../components/ui/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

export default function CategoryPage() {
  const { slug } = useParams();
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { isAuthenticated } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadCategoryData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, catInfo, prodRes] = await Promise.all([
        fetchCategories(),
        slug ? fetchCategory(slug) : Promise.resolve(null),
        fetchProducts({ category: slug || undefined, sort: sortBy, page, limit: 12 }),
      ]);
      setCategories(cats);
      setActiveCategory(catInfo);
      setProducts(prodRes.products);
      setPagination(prodRes.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load category products.');
    } finally {
      setLoading(false);
    }
  }, [slug, sortBy, page]);

  useEffect(() => {
    setPage(1);
  }, [slug]);

  useEffect(() => {
    loadCategoryData();
  }, [loadCategoryData]);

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
      <div className="flex flex-wrap gap-2 border-b border-[#E4E4E7] pb-4">
        <Link
          to="/products"
          className="rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] hover:border-[#18181B] hover:text-[#18181B]"
        >
          All Categories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/categories/${cat.slug}`}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              cat.slug === slug
                ? 'border-[#18181B] bg-[#18181B] text-white'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#18181B] hover:text-[#18181B]'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#0F766E]">Category</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B]">
            {activeCategory ? activeCategory.name : 'All Categories'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#71717A]">
            {activeCategory?.description || 'Explore every category in the ShopSphere catalog.'}
          </p>
        </div>

        <div className="w-48">
          <SelectInput
            label="Sort"
            name="categorySort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'featured', label: 'Featured' },
              { value: 'newest', label: 'Newest arrivals' },
              { value: 'price-asc', label: 'Price: Low to high' },
              { value: 'price-desc', label: 'Price: High to low' },
              { value: 'rating', label: 'Highest rated' },
            ]}
          />
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {error ? (
          <ErrorState description={error} onRetry={loadCategoryData} />
        ) : (
          <>
            <ProductGrid
              products={products}
              loading={loading}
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
