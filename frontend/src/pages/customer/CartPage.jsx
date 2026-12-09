import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';

export default function CartPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([
    { product: SAMPLE_PRODUCTS[0], quantity: 1 },
    { product: SAMPLE_PRODUCTS[2], quantity: 1 },
  ]);

  const updateQty = (productId, delta) => {
    setItems((prev) =>
      prev.map((entry) =>
        entry.product.id === productId
          ? {
              ...entry,
              quantity: Math.max(1, Math.min(entry.product.stockQuantity, entry.quantity + delta)),
            }
          : entry
      )
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const subtotal = items.reduce((sum, entry) => {
    const unit = entry.product.discountPrice ?? entry.product.price;
    return sum + unit * entry.quantity;
  }, 0);
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 12;
  const total = subtotal + shipping;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Shopping Cart</h1>
        <p className="mt-1.5 text-sm text-[#71717A] tabular-nums">
          {items.length} {items.length === 1 ? 'item' : 'items'} in your bag
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Browse the catalog to add considered objects and essentials."
            actionLabel="Browse Products"
            onAction={() => navigate('/products')}
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <div className="divide-y divide-[#E4E4E7] border-b border-[#E4E4E7] lg:col-span-8">
            {items.map(({ product, quantity }) => {
              const unitPrice = product.discountPrice ?? product.price;
              return (
                <div key={product.id} className="flex gap-5 py-6 first:pt-0">
                  <Link
                    to={`/products/${product.id}`}
                    className="h-28 w-22 shrink-0 overflow-hidden rounded-md border border-[#E4E4E7] bg-[#F4F4F5]"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                          {product.category}
                        </p>
                        <Link
                          to={`/products/${product.id}`}
                          className="mt-0.5 block text-sm font-semibold text-[#18181B] hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 font-mono text-xs text-[#71717A]">{product.sku}</p>
                      </div>
                      <p className="text-sm font-semibold text-[#18181B] tabular-nums">
                        {formatCurrency(unitPrice * quantity)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-[#E4E4E7] bg-white">
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center text-[#52525B] hover:bg-[#F4F4F5]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(product.id, 1)}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center text-[#52525B] hover:bg-[#F4F4F5]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
              <h2 className="text-base font-semibold text-[#18181B]">Order Summary</h2>

              <dl className="mt-5 space-y-3 border-b border-[#E4E4E7] pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#52525B]">Subtotal</dt>
                  <dd className="font-medium text-[#18181B] tabular-nums">
                    {formatCurrency(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#52525B]">Estimated shipping</dt>
                  <dd className="font-medium text-[#18181B] tabular-nums">
                    {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#18181B]">Estimated Total</span>
                <span className="text-lg font-semibold text-[#18181B] tabular-nums">
                  {formatCurrency(total)}
                </span>
              </div>

              <p className="mt-2 text-xs text-[#71717A]">
                Final totals and coupons are verified securely on checkout.
              </p>

              <Link to="/checkout" className="mt-6 block">
                <Button fullWidth size="lg">
                  Proceed to Checkout
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
