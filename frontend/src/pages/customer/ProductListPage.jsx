import { useMemo, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import FilterPanel from '../../components/common/FilterPanel';
import ProductGrid from '../../components/common/ProductGrid';
import Pagination from '../../components/ui/Pagination';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

const DEFAULT_FILTERS = {
  category: 'all',
  minPrice: '',
  maxPrice: '',
  inStockOnly: false,
  sortBy: 'featured',
};

export default function ProductListPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { showToast } = useToast();

  const filteredProducts = useMemo(() => {
    const items = SAMPLE_PRODUCTS.filter((item) => {
      const effectivePrice = item.discountPrice ?? item.price;
      if (filters.category !== 'all' && item.categorySlug !== filters.category) return false;
      if (filters.minPrice !== '' && effectivePrice < Number(filters.minPrice)) return false;
      if (filters.maxPrice !== '' && effectivePrice > Number(filters.maxPrice)) return false;
      if (filters.inStockOnly && item.stockQuantity <= 0) return false;
      return true;
    });

    return [...items].sort((a, b) => {
      const pa = a.discountPrice ?? a.price;
      const pb = b.discountPrice ?? b.price;
      if (filters.sortBy === 'price-asc') return pa - pb;
      if (filters.sortBy === 'price-desc') return pb - pa;
      if (filters.sortBy === 'rating') return b.rating - a.rating;
      if (filters.sortBy === 'newest') return Number(b.isNew) - Number(a.isNew);
      return Number(b.featured) - Number(a.featured);
    });
  }, [filters]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const pagedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleFilterChange = (next) => {
    setFilters(next);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">All Products</h1>
          <p className="mt-1.5 text-sm text-[#71717A] tabular-nums">
            Showing {filteredProducts.length} items across our curated catalog.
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
            categories={SAMPLE_CATEGORIES}
            filters={filters}
            onChange={handleFilterChange}
            onReset={() => handleFilterChange(DEFAULT_FILTERS)}
          />
        </div>

        <div className="space-y-8">
          <ProductGrid
            columns={3}
            products={pagedProducts}
            onClearFilters={() => handleFilterChange(DEFAULT_FILTERS)}
            onWishlistToggle={(p) =>
              showToast({ title: `${p.name}`, description: 'Wishlist API connects in Phase 5.' })
            }
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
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
              categories={SAMPLE_CATEGORIES}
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
