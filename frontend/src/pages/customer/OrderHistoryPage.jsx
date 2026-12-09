import { Link } from 'react-router-dom';
import AccountLayout from '../../layouts/AccountLayout';
import { SAMPLE_ORDERS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';

const STATUS_TONE = {
  Pending: 'warning',
  Confirmed: 'accent',
  Processing: 'accent',
  Shipped: 'accent',
  Delivered: 'success',
  Cancelled: 'danger',
};

export default function OrderHistoryPage() {
  const columns = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (row) => (
        <Link to={`/account/orders/${row.id}`} className="font-mono text-xs font-semibold text-[#18181B] hover:underline">
          {row.orderNumber}
        </Link>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => <span className="text-xs text-[#52525B]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'orderStatus',
      header: 'Status',
      render: (row) => (
        <Badge tone={STATUS_TONE[row.orderStatus] || 'neutral'}>{row.orderStatus}</Badge>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (row) => <span className="text-xs text-[#52525B]">{row.paymentStatus} (COD)</span>,
    },
    {
      key: 'total',
      header: 'Total',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.total),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <Link to={`/account/orders/${row.id}`} className="text-xs font-medium text-[#0F766E] hover:underline">
          View
        </Link>
      ),
    },
  ];

  return (
    <AccountLayout
      title="Order History"
      description="Review past purchases, tracking statuses, and itemized receipts."
    >
      <DataTable
        columns={columns}
        rows={SAMPLE_ORDERS}
        emptyTitle="No orders yet"
        emptyDescription="Completed orders will appear here."
      />
    </AccountLayout>
  );
}
