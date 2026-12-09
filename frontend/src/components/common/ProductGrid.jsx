import ProductCard from './ProductCard';
import { ProductCardSkeleton } from '../ui/LoadingState';
import EmptyState from '../ui/EmptyState';

export default function ProductGrid({
  products = [],
  loading = false,
  columns = 4,
  emptyTitle = 'No products match your filters',
  emptyDescription = 'Try adjusting your category, price range, or search terms.',
  onClearFilters,
  isWishlisted,
  onWishlistToggle,
}) {
  const gridColsClass =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  if (loading) {
    return (
      <div className={`grid gap-x-6 gap-y-10 ${gridColsClass}`}>
        {Array.from({ length: columns === 3 ? 6 : 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={onClearFilters ? 'Clear filters' : undefined}
        onAction={onClearFilters}
      />
    );
  }

  return (
    <div className={`grid gap-x-6 gap-y-10 ${gridColsClass}`}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted={isWishlisted ? isWishlisted(product.id) : false}
          onWishlistToggle={onWishlistToggle}
        />
      ))}
    </div>
  );
}
