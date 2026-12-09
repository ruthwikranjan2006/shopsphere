import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { formatCurrency } from '../../utils/format';
import { createAddress, fetchAddresses } from '../../services/accountService';
import { placeOrder, previewCheckout } from '../../services/orderService';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import FormInput, { RadioGroup, SelectInput } from '../../components/ui/FormInput';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingState';

const EMPTY_ADDR = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  addressType: 'HOME',
  isDefault: true,
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, refreshCart } = useCart();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState('');
  const [summary, setSummary] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);

  const loadCheckout = useCallback(async () => {
    setLoading(true);
    try {
      const addrs = await fetchAddresses();
      setAddresses(addrs);
      const defaultAddr = addrs.find((a) => a.isDefault) || addrs[0];
      if (defaultAddr) setSelectedAddress(defaultAddr.id);

      if (cart.items.length > 0) {
        const preview = await previewCheckout(appliedCouponCode || null);
        setSummary(preview);
      } else {
        setSummary(null);
      }
    } catch (err) {
      showToast({ title: err.message || 'Unable to load checkout', variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [cart.items.length, appliedCouponCode, showToast]);

  useEffect(() => {
    loadCheckout();
  }, [loadCheckout]);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCouponCode('');
      return;
    }
    try {
      const preview = await previewCheckout(code);
      setSummary(preview);
      setAppliedCouponCode(code);
      showToast({ title: `Coupon ${code} applied`, variant: 'success' });
    } catch (err) {
      showToast({ title: err.message || 'Invalid coupon', variant: 'error' });
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const created = await createAddress(addrForm);
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddress(created.id);
      setAddrModalOpen(false);
      setAddrForm(EMPTY_ADDR);
      showToast({ title: 'Delivery address added', variant: 'success' });
    } catch (err) {
      showToast({ title: err.message || 'Unable to save address', variant: 'error' });
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!selectedAddress) {
      showToast({ title: 'Please select or add a delivery address', variant: 'error' });
      return;
    }
    setPlacing(true);
    try {
      const order = await placeOrder({
        addressId: selectedAddress,
        couponCode: appliedCouponCode || null,
        paymentMethod,
      });
      await refreshCart();
      showToast({ title: `Order ${order.orderNumber} placed`, variant: 'success' });
      navigate(`/orders/${order.orderNumber}/confirmation`);
    } catch (err) {
      showToast({ title: err.message || 'Checkout failed', variant: 'error' });
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingSpinner label="Preparing checkout..." />
      </div>
    );
  }

  if (!summary || summary.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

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
          <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#18181B]">1. Delivery Address</h2>
              <Button variant="secondary" size="sm" onClick={() => setAddrModalOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                New Address
              </Button>
            </div>

            {addresses.length === 0 ? (
              <p className="mt-4 text-xs text-[#71717A]">
                No saved addresses found. Click &ldquo;New Address&rdquo; to add one.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {addresses.map((addr) => (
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
                        <span className="text-sm font-semibold text-[#18181B]">
                          {addr.fullName}
                        </span>
                        <Badge>{addr.addressType}</Badge>
                        {addr.isDefault && <Badge tone="accent">Default</Badge>}
                      </div>
                      <p className="mt-1">
                        {addr.addressLine}, {addr.city}, {addr.state} {addr.postalCode},{' '}
                        {addr.country}
                      </p>
                      <p className="text-[#71717A]">{addr.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">2. Payment Method</h2>
            <div className="mt-4">
              <RadioGroup
                name="paymentMethod"
                value={paymentMethod}
                onChange={setPaymentMethod}
                options={[
                  {
                    value: 'CASH_ON_DELIVERY',
                    label: 'Cash on Delivery (COD)',
                    description:
                      'Pay in cash upon delivery. Order payment status remains pending until collected.',
                  },
                ]}
              />
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-base font-semibold text-[#18181B]">Order Summary</h2>

            <ul className="mt-4 divide-y divide-[#E4E4E7] border-b border-[#E4E4E7]">
              {summary.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.product.imageUrl || '/images/products/ceramic-vessel.svg'}
                      alt={item.product.name}
                      className="h-14 w-11 rounded border border-[#E4E4E7] bg-[#F4F4F5] object-cover"
                    />
                    <div>
                      <p className="font-medium text-[#18181B]">{item.product.name}</p>
                      <p className="text-xs text-[#71717A]">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-medium text-[#18181B] tabular-nums">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-end gap-2 border-b border-[#E4E4E7] pb-4">
              <FormInput
                label="Coupon code"
                name="coupon"
                placeholder="e.g. WINTER15"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                className="flex-1"
              />
              <Button variant="secondary" onClick={handleApplyCoupon}>
                Apply
              </Button>
            </div>

            <dl className="mt-4 space-y-2.5 border-b border-[#E4E4E7] pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#52525B]">Subtotal</dt>
                <dd className="text-[#18181B] tabular-nums">{formatCurrency(summary.subtotal)}</dd>
              </div>
              {summary.discount > 0 && (
                <div className="flex justify-between text-[#15803D]">
                  <dt>Discount ({summary.appliedCoupon?.code})</dt>
                  <dd className="tabular-nums">-{formatCurrency(summary.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#52525B]">Shipping</dt>
                <dd className="text-[#18181B] tabular-nums">
                  {summary.shippingCost === 0 ? 'Free' : formatCurrency(summary.shippingCost)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#18181B]">Total Payable (COD)</span>
              <span className="text-xl font-semibold text-[#18181B] tabular-nums">
                {formatCurrency(summary.total)}
              </span>
            </div>

            <Button type="submit" fullWidth size="lg" loading={placing} className="mt-6">
              Place Order
            </Button>
          </div>
        </aside>
      </form>

      <Modal
        isOpen={addrModalOpen}
        onClose={() => setAddrModalOpen(false)}
        title="Add Delivery Address"
      >
        <form onSubmit={handleAddAddress} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Full name"
              name="fullName"
              required
              value={addrForm.fullName}
              onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
            />
            <FormInput
              label="Phone"
              name="phone"
              required
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
            />
          </div>
          <FormInput
            label="Street address"
            name="addressLine"
            required
            value={addrForm.addressLine}
            onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <FormInput
              label="City"
              name="city"
              required
              value={addrForm.city}
              onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
            />
            <FormInput
              label="State"
              name="state"
              required
              value={addrForm.state}
              onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
            />
            <FormInput
              label="Postal code"
              name="postalCode"
              required
              value={addrForm.postalCode}
              onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Country"
              name="country"
              required
              value={addrForm.country}
              onChange={(e) => setAddrForm({ ...addrForm, country: e.target.value })}
            />
            <SelectInput
              label="Address type"
              name="addressType"
              value={addrForm.addressType}
              onChange={(e) => setAddrForm({ ...addrForm, addressType: e.target.value })}
              options={[
                { value: 'HOME', label: 'Home' },
                { value: 'WORK', label: 'Work' },
                { value: 'OTHER', label: 'Other' },
              ]}
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
            <Button variant="secondary" size="sm" onClick={() => setAddrModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
