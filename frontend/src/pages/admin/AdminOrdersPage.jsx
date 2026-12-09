import { useState } from 'react';
import { SAMPLE_ORDERS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import { SelectInput } from '../../components/ui/FormInput';
import SearchBar from '../../components/common/SearchBar';
import { useToast } from '../../context/ToastContext';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(SAMPLE_ORDERS);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState('Pending');
  const { showToast } = useToast();

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'All' && o.orderStatus !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q)
    );
  });

  const openOrder = (order) => {
    setSelectedOrder(order);
    setNextStatus(order.orderStatus);
  };

  const handleStatusSave = () => {
    if (!selectedOrder) return;
    setOrders((prev) =>
      prev.map((o) => (o.id === selectedOrder.id ? { ...o, orderStatus: nextStatus } : o))
    );
    showToast({
      title: `Order ${selectedOrder.orderNumber} updated to ${nextStatus}`,
      variant: 'success',
    });
    setSelectedOrder(null);
  };

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order #',
      cellClassName: 'font-mono text-xs font-semibold',
    },
    { key: 'customerName', header: 'Customer' },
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
          tone={
            row.orderStatus === 'Delivered'
              ? 'success'
              : row.orderStatus === 'Cancelled'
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
      render: (row) => <Badge>{row.paymentStatus} (COD)</Badge>,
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
          Search customer orders, inspect purchase snapshots, and update fulfillment status.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <SearchBar
          initialQuery={query}
          placeholder="Search order # or customer..."
          onSearch={setQuery}
          className="w-full sm:max-w-xs"
        />
        <div className="w-48">
          <SelectInput
            label="Filter status"
            name="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'All', label: 'All statuses' },
              ...ORDER_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>
      </div>

      <DataTable columns={columns} rows={filtered} />

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="text-xs text-[#52525B]">
              <p className="font-semibold text-[#18181B]">{selectedOrder.customerName}</p>
              <p>{selectedOrder.address.addressLine}, {selectedOrder.address.city}</p>
              <p className="mt-1">Total: {formatCurrency(selectedOrder.total)} ({selectedOrder.paymentMethod})</p>
            </div>

            <SelectInput
              label="Fulfillment status"
              name="nextStatus"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              options={ORDER_STATUSES.map((s) => ({ value: s, label: s }))}
            />

            <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
              <Button variant="secondary" size="sm" onClick={() => setSelectedOrder(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleStatusSave}>
                Update Status
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
