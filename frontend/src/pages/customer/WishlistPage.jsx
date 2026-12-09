import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import { useToast } from '../../context/ToastContext';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [saved, setSaved] = useState([SAMPLE_PRODUCTS[1], SAMPLE_PRODUCTS[3], SAMPLE_PRODUCTS[6]]);

  const removeSaved = (id) => {
    setSaved((prev) => prev.filter((item) => item.id !== id));
  };

  const moveToCart = (item) => {
    showToast({
      title: `Moved ${item.name} to cart`,
      description: 'Cart & wishlist API sync connects in Phase 5.',
      variant: 'success',
    });
    removeSaved(item.id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Wishlist</h1>
        <p className="mt-1.5 text-sm text-[#71717A] tabular-nums">
          {saved.length} saved {saved.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save pieces while browsing to revisit or move them to your cart later."
            actionLabel="Explore Catalog"
            onAction={() => navigate('/products')}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((item) => {
            const inStock = item.stockQuantity > 0;
            const unitPrice = item.discountPrice ?? item.price;
            return (
              <div key={item.id} className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-4">
                <div>
                  <Link
                    to={`/products/${item.id}`}
                    className="block aspect-[4/5] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#F4F4F5]"
                  >
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-[#71717A]">
                        {item.category}
                      </p>
                      <Link to={`/products/${item.id}`} className="mt-0.5 block text-sm font-semibold text-[#18181B] hover:underline">
                        {item.name}
                      </Link>
                    </div>
                    <span className="text-sm font-semibold text-[#18181B] tabular-nums">
                      {formatCurrency(unitPrice)}
                    </span>
                  </div>
                  <div className="mt-2">
                    <Badge tone={inStock ? 'success' : 'danger'}>
                      {inStock ? 'In stock' : 'Out of stock'}
                    </Badge>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[#E4E4E7] pt-4">
                  <Button
                    fullWidth
                    size="sm"
                    disabled={!inStock}
                    onClick={() => moveToCart(item)}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Move to Cart
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label={`Remove ${item.name} from wishlist`}
                    onClick={() => removeSaved(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
