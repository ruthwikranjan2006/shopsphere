import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AccountLayout from '../../layouts/AccountLayout';
import { fetchMyOrders } from '../../services/orderService';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';

const STATUS_TONE = {
  PENDING: 'warning',
  CONFIRMED: 'accent',
  PROCESSING: 'accent',
  SHIPPED: 'accent',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyOrders({ page, limit: 10 });
      setOrders(data.orders);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load order history.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (row) => (
        <Link
          to={`/account/orders/${row.id}`}
          className="font-mono text-xs font-semibold text-[#18181B] hover:underline"
        >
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
      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadOrders} />
      ) : (
        <div className="space-y-6">
          <DataTable
            columns={columns}
            rows={orders}
            emptyTitle="No orders yet"
            emptyDescription="Completed orders will appear here."
          />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </AccountLayout>
  );
}
