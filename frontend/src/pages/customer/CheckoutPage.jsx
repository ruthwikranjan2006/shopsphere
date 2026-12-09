import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SAMPLE_ADDRESSES, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import FormInput, { RadioGroup } from '../../components/ui/FormInput';
import Badge from '../../components/ui/Badge';
import { useToast } from '../../context/ToastContext';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [selectedAddress, setSelectedAddress] = useState(SAMPLE_ADDRESSES[0].id);
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const cartItems = [
    { product: SAMPLE_PRODUCTS[0], quantity: 1 },
    { product: SAMPLE_PRODUCTS[2], quantity: 1 },
  ];

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product.discountPrice ?? item.product.price) * item.quantity,
    0
  );
  const shipping = subtotal >= 150 ? 0 : 12;
  const total = Math.max(0, subtotal - appliedDiscount + shipping);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponCode.trim().toUpperCase();
    if (code === 'WINTER15') {
      setAppliedDiscount(Number((subtotal * 0.15).toFixed(2)));
      showToast({ title: 'Coupon WINTER15 preview applied', variant: 'success' });
    } else {
      setAppliedDiscount(0);
      showToast({ title: 'Coupon validation runs on backend in Phase 7', variant: 'info' });
    }
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    showToast({
      title: 'Checkout layout verified',
      description: 'Transactional COD order creation connects in Phase 7.',
      variant: 'success',
    });
    navigate('/orders/SS-2026-1042/confirmation');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Checkout</h1>
        <p className="mt-1.5 text-sm text-[#71717A]">
          Confirm your delivery address and Cash on Delivery payment details.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          {/* Delivery Address Selection */}
          <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">1. Delivery Address</h2>
            <div className="mt-4 space-y-3">
              {SAMPLE_ADDRESSES.map((addr) => (
                <label
                  key={addr.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 transition-colors ${
                    selectedAddress === addr.id
                      ? 'border-[#18181B] bg-[#FAFAF9]'
                      : 'border-[#E4E4E7] bg-white hover:border-[#D4D4D8]'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryAddress"
                    value={addr.id}
                    checked={selectedAddress === addr.id}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="mt-1 h-4 w-4 border-[#D4D4D8] text-[#18181B]"
                  />
                  <div className="flex-1 text-xs leading-5 text-[#52525B]">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#18181B]">{addr.fullName}</span>
                      <Badge>{addr.addressType}</Badge>
                      {addr.isDefault && <Badge tone="accent">Default</Badge>}
                    </div>
                    <p className="mt-1">
                      {addr.addressLine}, {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                    </p>
                    <p className="text-[#71717A]">{addr.phone}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">2. Payment Method</h2>
            <div className="mt-4">
              <RadioGroup
                name="paymentMethod"
                value={paymentMethod}
                onChange={setPaymentMethod}
                options={[
                  {
                    value: 'COD',
                    label: 'Cash on Delivery (COD)',
                    description: 'Pay in cash upon delivery. Order payment status remains pending until collected.',
                  },
                ]}
              />
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">Order Summary</h2>

            <ul className="mt-4 divide-y divide-[#E4E4E7] border-b border-[#E4E4E7]">
              {cartItems.map(({ product, quantity }) => {
                const unitPrice = product.discountPrice ?? product.price;
                return (
                  <li key={product.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-14 w-11 rounded border border-[#E4E4E7] bg-[#F4F4F5] object-cover"
                      />
                      <div>
                        <p className="font-medium text-[#18181B]">{product.name}</p>
                        <p className="text-xs text-[#71717A]">Qty: {quantity}</p>
                      </div>
                    </div>
                    <span className="font-medium text-[#18181B] tabular-nums">
                      {formatCurrency(unitPrice * quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex items-end gap-2 border-b border-[#E4E4E7] pb-4">
              <FormInput
                label="Coupon code"
                name="coupon"
                placeholder="e.g. WINTER15"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1"
              />
              <Button variant="secondary" onClick={handleApplyCoupon}>
                Apply
              </Button>
            </div>

            <dl className="mt-4 space-y-2.5 border-b border-[#E4E4E7] pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#52525B]">Subtotal</dt>
                <dd className="text-[#18181B] tabular-nums">{formatCurrency(subtotal)}</dd>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <dt>Discount</dt>
                  <dd className="tabular-nums">-{formatCurrency(appliedDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#52525B]">Shipping</dt>
                <dd className="text-[#18181B] tabular-nums">
                  {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#18181B]">Total Payable (COD)</span>
              <span className="text-xl font-semibold text-[#18181B] tabular-nums">
                {formatCurrency(total)}
              </span>
            </div>

            <Button type="submit" fullWidth size="lg" className="mt-6">
              Place Order
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
