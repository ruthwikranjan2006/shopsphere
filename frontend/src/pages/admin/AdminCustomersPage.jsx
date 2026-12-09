import { useState } from 'react';
import { SAMPLE_CUSTOMERS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/common/SearchBar';
import { useToast } from '../../context/ToastContext';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState(SAMPLE_CUSTOMERS);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const { showToast } = useToast();

  const filtered = customers.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
  });

  const toggleStatus = (customer) => {
    const nextStatus = customer.status === 'Active' ? 'Suspended' : 'Active';
    setCustomers((prev) =>
      prev.map((c) => (c.id === customer.id ? { ...c, status: nextStatus } : c))
    );
    showToast({
      title: `${customer.name} set to ${nextStatus}`,
      variant: 'info',
    });
  };

  const columns = [
    { key: 'name', header: 'Customer', cellClassName: 'font-medium' },
    { key: 'email', header: 'Email', cellClassName: 'text-xs text-[#52525B]' },
    { key: 'ordersCount', header: 'Orders', cellClassName: 'tabular-nums' },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.totalSpent),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'Active' ? 'success' : 'danger'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right space-x-3',
      render: (row) => (
        <>
          <button
            type="button"
            onClick={() => setSelected(row)}
            className="text-xs font-medium text-[#18181B] hover:underline"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => toggleStatus(row)}
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            {row.status === 'Active' ? 'Suspend' : 'Activate'}
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Customers</h1>
        <p className="mt-1 text-xs text-[#71717A]">
          View customer accounts, order counts, and manage account status.
        </p>
      </div>

      <div className="max-w-sm">
        <SearchBar
          initialQuery={query}
          placeholder="Search customer name or email..."
          onSearch={setQuery}
        />
      </div>

      <DataTable columns={columns} rows={filtered} />

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Customer Details'}
      >
        {selected && (
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#71717A]">Email</dt>
              <dd>{selected.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#71717A]">Joined</dt>
              <dd>{formatDate(selected.createdAt)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#71717A]">Orders</dt>
              <dd className="tabular-nums">{selected.ordersCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#71717A]">Total Spent</dt>
              <dd className="font-medium tabular-nums">{formatCurrency(selected.totalSpent)}</dd>
            </div>
            <div className="flex justify-end pt-4">
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </dl>
        )}
      </Modal>
    </div>
  );
}
