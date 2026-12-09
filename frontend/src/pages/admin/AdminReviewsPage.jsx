import { useState } from 'react';
import { SAMPLE_REVIEWS } from '../../data/uiFoundationData';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import { useToast } from '../../context/ToastContext';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState(SAMPLE_REVIEWS);
  const { showToast } = useToast();

  const updateStatus = (id, status) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    showToast({ title: `Review marked ${status}`, variant: 'info' });
  };

  const columns = [
    { key: 'productName', header: 'Product', cellClassName: 'font-medium' },
    { key: 'customerName', header: 'Customer' },
    { key: 'rating', header: 'Rating', cellClassName: 'tabular-nums' },
    { key: 'text', header: 'Review', cellClassName: 'max-w-md text-xs text-[#52525B]' },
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
          tone={
            row.status === 'Approved'
              ? 'success'
              : row.status === 'Hidden'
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
            onClick={() => updateStatus(row.id, 'Approved')}
            className="text-xs font-medium text-[#15803D] hover:underline"
          >
            Approve
          </button>
          <button
            type="button"
            onClick={() => updateStatus(row.id, 'Hidden')}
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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
          Review Moderation
        </h1>
        <p className="mt-1 text-xs text-[#71717A]">
          Approve verified product reviews or hide inappropriate submissions.
        </p>
      </div>

      <DataTable columns={columns} rows={reviews} />
    </div>
  );
}
