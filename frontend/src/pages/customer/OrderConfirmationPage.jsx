import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { SAMPLE_ORDERS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const order = SAMPLE_ORDERS.find((o) => o.orderNumber === orderNumber) || SAMPLE_ORDERS[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-[#E4E4E7] bg-white p-8">
        <div className="flex items-start gap-4 border-b border-[#E4E4E7] pb-6">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#15803D]" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#15803D]">
              Order Confirmed
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#18181B]">
              Thank you, {order.customerName}
            </h1>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Order <span className="font-mono font-medium text-[#18181B]">{order.orderNumber}</span>{' '}
              placed on {formatDate(order.createdAt)}.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 border-b border-[#E4E4E7] pb-6 text-xs sm:grid-cols-2">
          <div>
            <p className="font-semibold uppercase tracking-wider text-[#71717A]">
              Delivery Address
            </p>
            <p className="mt-2 font-medium text-[#18181B]">{order.address.fullName}</p>
            <p className="mt-0.5 text-[#52525B]">{order.address.addressLine}</p>
            <p className="text-[#52525B]">
              {order.address.city}, {order.address.state} {order.address.postalCode}
            </p>
            <p className="mt-1 text-[#71717A]">{order.address.phone}</p>
          </div>

          <div>
            <p className="font-semibold uppercase tracking-wider text-[#71717A]">
              Payment &amp; Fulfillment
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone="warning">Order: {order.orderStatus}</Badge>
              <Badge tone="neutral">Payment: {order.paymentStatus}</Badge>
            </div>
            <p className="mt-2 text-[#52525B]">{order.paymentMethod}</p>
          </div>
        </div>

        <ul className="mt-6 divide-y divide-[#E4E4E7] border-b border-[#E4E4E7]">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-[#18181B]">{item.name}</p>
                <p className="text-xs text-[#71717A]">
                  SKU: {item.sku} &bull; Qty: {item.quantity}
                </p>
              </div>
              <span className="font-medium text-[#18181B] tabular-nums">
                {formatCurrency(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between text-sm">
          <span className="font-semibold text-[#18181B]">Total Payable</span>
          <span className="text-lg font-semibold text-[#18181B] tabular-nums">
            {formatCurrency(order.total)}
          </span>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/account/orders/${order.id}`}>
            <Button>View Order Details</Button>
          </Link>
          <Link to="/products">
            <Button variant="secondary">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
