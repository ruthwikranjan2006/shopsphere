import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminOrders,
  updateAdminOrderStatus,
  updateAdminPaymentStatus,
} from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import { SelectInput } from '../../components/ui/FormInput';
import SearchBar from '../../components/common/SearchBar';
import { useToast } from '../../context/ToastContext';

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextOrderStatus, setNextOrderStatus] = useState('PENDING');
  const [nextPaymentStatus, setNextPaymentStatus] = useState('PENDING');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminOrders({
        q: query.trim() || undefined,
        status: statusFilter,
        page,
        limit: 15,
      });
      setOrders(data.orders);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrder = (order) => {
    setSelectedOrder(order);
    setNextOrderStatus(order.orderStatus);
    setNextPaymentStatus(order.paymentStatus);
  };

  const handleSave = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      if (nextOrderStatus !== selectedOrder.orderStatus) {
        await updateAdminOrderStatus(selectedOrder.id, nextOrderStatus);
      }
      if (nextPaymentStatus !== selectedOrder.paymentStatus) {
        await updateAdminPaymentStatus(selectedOrder.id, {
          paymentStatus: nextPaymentStatus,
        });
      }
      showToast({ title: `Order ${selectedOrder.orderNumber} updated`, variant: 'success' });
      setSelectedOrder(null);
      await loadOrders();
    } catch (err) {
      showToast({ title: err.message || 'Unable to update order', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order #',
      cellClassName: 'font-mono text-xs font-semibold',
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => row.user?.name || row.shippingFullName,
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => <span className="text-xs text-[#71717A]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'orderStatus',
      header: 'Fulfillment',
      render: (row) => (
        <Badge
          plain
          tone={
            row.orderStatus === 'DELIVERED'
              ? 'success'
              : row.orderStatus === 'CANCELLED'
              ? 'danger'
              : 'warning'
          }
        >
          {row.orderStatus}
        </Badge>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (row) => (
        <Badge plain tone={row.paymentStatus === 'PAID' ? 'success' : 'neutral'}>
          {row.paymentStatus} (COD)
        </Badge>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.total),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <button
          type="button"
          onClick={() => openOrder(row)}
          className="text-xs font-medium text-[#0F766E] hover:underline"
        >
          Manage
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Orders</h1>
        <p className="mt-1 text-xs text-[#71717A]">
          Search customer orders, inspect purchase snapshots, and update fulfillment or COD collection status.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <SearchBar
          initialQuery={query}
          placeholder="Search order # or customer..."
          onSearch={(next) => {
            setQuery(next);
            setPage(1);
          }}
          className="w-full sm:max-w-xs"
        />
        <div className="w-48">
          <SelectInput
            label="Filter status"
            name="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All statuses' },
              ...ORDER_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadOrders} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={orders} />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAF9] p-3 text-xs text-[#52525B]">
              <p className="font-semibold text-[#18181B]">{selectedOrder.shippingFullName}</p>
              <p>
                {selectedOrder.shippingAddressLine}, {selectedOrder.shippingCity},{' '}
                {selectedOrder.shippingState} {selectedOrder.shippingPostalCode}
              </p>
              <p className="mt-1">
                Total: <strong>{formatCurrency(selectedOrder.total)}</strong> &bull; Items:{' '}
                {selectedOrder.items?.length || 0}
              </p>
            </div>

            <SelectInput
              label="Fulfillment status"
              name="nextOrderStatus"
              value={nextOrderStatus}
              onChange={(e) => setNextOrderStatus(e.target.value)}
              options={ORDER_STATUSES.map((s) => ({ value: s, label: s }))}
            />

            <SelectInput
              label="COD payment status"
              name="nextPaymentStatus"
              value={nextPaymentStatus}
              onChange={(e) => setNextPaymentStatus(e.target.value)}
              options={PAYMENT_STATUSES.map((s) => ({ value: s, label: s }))}
            />

            <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
              <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(null)}>
                Cancel
              </Button>
              <Button size="sm" loading={saving} onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
