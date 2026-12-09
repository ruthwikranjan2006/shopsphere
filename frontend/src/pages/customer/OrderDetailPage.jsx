import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AccountLayout from '../../layouts/AccountLayout';
import { SAMPLE_ORDERS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { useToast } from '../../context/ToastContext';

export default function OrderDetailPage() {
  const { id } = useParams();
  const baseOrder = SAMPLE_ORDERS.find((o) => o.id === id) || SAMPLE_ORDERS[0];
  const [orderStatus, setOrderStatus] = useState(baseOrder.orderStatus);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { showToast } = useToast();

  const canCancel = orderStatus === 'Pending' || orderStatus === 'Confirmed';

  const handleCancelOrder = () => {
    setOrderStatus('Cancelled');
    setConfirmCancel(false);
    showToast({
      title: 'Cancellation preview triggered',
      description: 'Inventory restoration runs via transaction in Phase 7.',
      variant: 'info',
    });
  };

  return (
    <AccountLayout
      title={`Order ${baseOrder.orderNumber}`}
      description={`Placed on ${formatDate(baseOrder.createdAt)}`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Order History
          </Link>

          {canCancel && (
            <Button variant="secondary" size="sm" onClick={() => setConfirmCancel(true)}>
              Cancel Order
            </Button>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 text-xs leading-5">
            <p className="font-semibold uppercase tracking-wider text-[#71717A]">Status</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={orderStatus === 'Cancelled' ? 'danger' : 'accent'}>
                Order: {orderStatus}
              </Badge>
              <Badge>{`Payment: ${baseOrder.paymentStatus}`}</Badge>
            </div>
            <p className="mt-3 text-[#52525B]">Method: {baseOrder.paymentMethod}</p>
          </div>

          <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 text-xs leading-5">
            <p className="font-semibold uppercase tracking-wider text-[#71717A]">
              Shipping Snapshot
            </p>
            <p className="mt-2 font-semibold text-[#18181B]">{baseOrder.address.fullName}</p>
            <p className="text-[#52525B]">{baseOrder.address.addressLine}</p>
            <p className="text-[#52525B]">
              {baseOrder.address.city}, {baseOrder.address.state} {baseOrder.address.postalCode}
            </p>
            <p className="mt-1 text-[#71717A]">{baseOrder.address.phone}</p>
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
          <h2 className="text-sm font-semibold text-[#18181B]">Purchased Items</h2>
          <ul className="mt-4 divide-y divide-[#E4E4E7]">
            {baseOrder.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-11 rounded border border-[#E4E4E7] bg-[#F4F4F5] object-cover"
                  />
                  <div>
                    <p className="font-medium text-[#18181B]">{item.name}</p>
                    <p className="text-xs text-[#71717A]">
                      SKU: {item.sku} &bull; {formatCurrency(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-medium text-[#18181B] tabular-nums">
                  {formatCurrency(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-[#E4E4E7] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#52525B]">Subtotal</dt>
              <dd className="tabular-nums">{formatCurrency(baseOrder.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#52525B]">Discount</dt>
              <dd className="tabular-nums">-{formatCurrency(baseOrder.discount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#52525B]">Shipping</dt>
              <dd className="tabular-nums">{formatCurrency(baseOrder.shippingCost)}</dd>
            </div>
            <div className="flex justify-between border-t border-[#E4E4E7] pt-2 font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatCurrency(baseOrder.total)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={handleCancelOrder}
        title="Cancel order"
        message={`Are you sure you want to cancel order ${baseOrder.orderNumber}?`}
        confirmLabel="Cancel Order"
      />
    </AccountLayout>
  );
}
