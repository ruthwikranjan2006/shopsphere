import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminCustomerDetail,
  fetchAdminCustomers,
  updateAdminCustomerStatus,
} from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import SearchBar from '../../components/common/SearchBar';
import { useToast } from '../../context/ToastContext';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const { showToast } = useToast();

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCustomers({
        q: query.trim() || undefined,
        page,
        limit: 15,
      });
      setCustomers(data.customers);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  }, [query, page]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openDetails = async (customer) => {
    try {
      const detail = await fetchAdminCustomerDetail(customer.id);
      setSelected({ ...customer, ...detail });
    } catch (err) {
      showToast({ title: err.message || 'Unable to fetch customer details', variant: 'error' });
    }
  };

  const toggleStatus = async (customer) => {
    const nextStatus = customer.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await updateAdminCustomerStatus(customer.id, nextStatus);
      showToast({ title: `${customer.name} set to ${nextStatus}`, variant: 'success' });
      await loadCustomers();
    } catch (err) {
      showToast({ title: err.message || 'Unable to update status', variant: 'error' });
    }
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
      key: 'accountStatus',
      header: 'Status',
      render: (row) => (
        <Badge plain tone={row.accountStatus === 'ACTIVE' ? 'success' : 'danger'}>
          {row.accountStatus}
        </Badge>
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
            onClick={() => openDetails(row)}
            className="text-xs font-medium text-[#18181B] hover:underline"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => toggleStatus(row)}
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            {row.accountStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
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
          onSearch={(next) => {
            setQuery(next);
            setPage(1);
          }}
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading customers..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadCustomers} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={customers} />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Customer Details'}
      >
        {selected && (
          <div className="space-y-4">
            <dl className="space-y-2 text-sm">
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
            </dl>

            {selected.orders?.length > 0 && (
              <div className="border-t border-[#E4E4E7] pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                  Recent Orders
                </p>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {selected.orders.slice(0, 5).map((o) => (
                    <li key={o.id} className="flex justify-between">
                      <span className="font-mono">{o.orderNumber}</span>
                      <span>
                        {o.orderStatus} &bull; {formatCurrency(o.total)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
