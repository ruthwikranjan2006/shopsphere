import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

export default function ProductCard({ product, isWishlisted = false, onWishlistToggle }) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const outOfStock = product.stockQuantity <= 0;
  const imageSrc =
    product.images?.[0]?.imageUrl || product.image || '/images/products/ceramic-vessel.svg';
  const categoryName = product.category?.name || product.category || '';

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#F4F4F5]">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={imageSrc}
            alt={product.images?.[0]?.altText || product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {outOfStock ? (
          <span className="absolute left-3 top-3 rounded border border-[#E4E4E7] bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#52525B]">
            Out of stock
          </span>
        ) : hasDiscount ? (
          <span className="absolute left-3 top-3 rounded bg-[#18181B] px-2 py-0.5 text-[11px] font-medium text-white">
            Sale
          </span>
        ) : null}

        {onWishlistToggle && (
          <button
            type="button"
            onClick={() => onWishlistToggle(product)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white/95 text-[#52525B] transition-colors hover:text-[#18181B]"
          >
            <Heart
              className={`h-4 w-4 ${isWishlisted ? 'fill-[#18181B] text-[#18181B]' : ''}`}
              strokeWidth={1.75}
            />
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-1">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
            {categoryName}
          </p>
          <h3 className="mt-0.5 text-sm font-medium text-[#18181B]">
            <Link to={`/products/${product.id}`} className="underline-offset-4 hover:underline">
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="mt-1 flex items-center justify-between">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-sm font-semibold text-[#18181B]">
              {formatCurrency(hasDiscount ? product.discountPrice : product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-[#71717A] line-through">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          {product.rating > 0 && (
            <div className="flex items-center gap-1 text-xs text-[#71717A] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-[#18181B] text-[#18181B]" />
              <span>{Number(product.rating).toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
