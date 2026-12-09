import { useCallback, useEffect, useState } from 'react';
import { fetchAdminReviews, moderateAdminReview } from '../../services/adminService';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import { SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminReviews(statusFilter);
      setReviews(data);
    } catch (err) {
      setError(err.message || 'Unable to load reviews.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleModerate = async (id, status) => {
    try {
      await moderateAdminReview(id, status);
      showToast({ title: `Review marked ${status}`, variant: 'success' });
      await loadReviews();
    } catch (err) {
      showToast({ title: err.message || 'Moderation failed', variant: 'error' });
    }
  };

  const columns = [
    {
      key: 'product',
      header: 'Product',
      cellClassName: 'font-medium',
      render: (row) => row.product?.name || '—',
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => row.user?.name || '—',
    },
    { key: 'rating', header: 'Rating', cellClassName: 'tabular-nums' },
    { key: 'comment', header: 'Review', cellClassName: 'max-w-md text-xs text-[#52525B]' },
    {
      key: 'createdAt',
      header: 'Submitted',
      render: (row) => <span className="text-xs text-[#71717A]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          plain
          tone={
            row.status === 'APPROVED'
              ? 'success'
              : row.status === 'HIDDEN'
              ? 'danger'
              : 'warning'
          }
        >
          {row.status}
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
            onClick={() => handleModerate(row.id, 'APPROVED')}
            className="text-xs font-medium text-[#15803D] hover:underline"
          >
            Approve
          </button>
          <button
            type="button"
            onClick={() => handleModerate(row.id, 'HIDDEN')}
            className="text-xs font-medium text-[#B91C1C] hover:underline"
          >
            Hide
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
            Review Moderation
          </h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Approve verified product reviews or hide inappropriate submissions.
          </p>
        </div>

        <div className="w-44">
          <SelectInput
            label="Filter status"
            name="reviewStatus"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All reviews' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'HIDDEN', label: 'Hidden' },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading reviews..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadReviews} />
      ) : (
        <DataTable columns={columns} rows={reviews} />
      )}
    </div>
  );
}
