import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import SearchBar from '../../components/common/SearchBar';
import ProductGrid from '../../components/common/ProductGrid';

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAMPLE_PRODUCTS;
    return SAMPLE_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
          {query ? `Search results for "${query}"` : 'Search Catalog'}
        </h1>
        <p className="mt-1.5 text-sm text-[#71717A] tabular-nums">
          {results.length} {results.length === 1 ? 'product' : 'products'} found
        </p>
        <div className="mt-5 max-w-xl">
          <SearchBar
            initialQuery={query}
            onSearch={(next) => setSearchParams(next ? { q: next } : {})}
          />
        </div>
      </div>

      <div className="mt-8">
        <ProductGrid
          products={results}
          emptyTitle="No matching products"
          emptyDescription="Try searching by another keyword, category, or product SKU."
          onClearFilters={query ? () => setSearchParams({}) : undefined}
        />
      </div>
    </div>
  );
}
