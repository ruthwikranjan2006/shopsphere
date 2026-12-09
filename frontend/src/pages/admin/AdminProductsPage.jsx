import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  deleteAdminProduct,
  fetchAdminProducts,
  updateAdminProductStatus,
} from '../../services/adminService';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import { SelectInput } from '../../components/ui/FormInput';
import SearchBar from '../../components/common/SearchBar';
import { useToast } from '../../context/ToastContext';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminProducts({
        q: query.trim() || undefined,
        status: statusFilter,
        page,
        limit: 15,
      });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleStatusChange = async (product, nextStatus) => {
    try {
      await updateAdminProductStatus(product.id, nextStatus);
      showToast({ title: `${product.name} marked ${nextStatus}`, variant: 'success' });
      await loadProducts();
    } catch (err) {
      showToast({ title: err.message || 'Unable to update status', variant: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAdminProduct(deleteTarget.id);
      setDeleteTarget(null);
      showToast({ title: 'Product deleted', variant: 'success' });
      await loadProducts();
    } catch (err) {
      setDeleteTarget(null);
      showToast({ title: err.message || 'Unable to delete product', variant: 'error' });
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.images?.[0]?.imageUrl || '/images/products/ceramic-vessel.svg'}
            alt={row.name}
            className="h-10 w-8 rounded border border-[#E4E4E7] bg-[#F4F4F5] object-cover"
          />
          <div>
            <p className="text-sm font-medium text-[#18181B]">{row.name}</p>
            <p className="font-mono text-[11px] text-[#71717A]">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => row.category?.name || '—',
    },
    {
      key: 'price',
      header: 'Price',
      cellClassName: 'tabular-nums',
      render: (row) => formatCurrency(row.discountPrice ?? row.price),
    },
    {
      key: 'stockQuantity',
      header: 'Stock',
      cellClassName: 'tabular-nums',
      render: (row) => (
        <Badge
          plain
          tone={
            row.stockQuantity === 0 ? 'danger' : row.stockQuantity <= 5 ? 'warning' : 'neutral'
          }
        >
          {row.stockQuantity} units
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          plain
          tone={
            row.status === 'PUBLISHED'
              ? 'success'
              : row.status === 'ARCHIVED'
              ? 'danger'
              : 'neutral'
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
      cellClassName: 'text-right space-x-3 whitespace-nowrap',
      render: (row) => (
        <>
          <Link
            to={`/admin/products/${row.id}/edit`}
            className="text-xs font-medium text-[#18181B] hover:underline"
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={() =>
              handleStatusChange(row, row.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED')
            }
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            {row.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
          </button>
          {row.status !== 'ARCHIVED' && (
            <button
              type="button"
              onClick={() => handleStatusChange(row, 'ARCHIVED')}
              className="text-xs font-medium text-[#52525B] hover:underline"
            >
              Archive
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="text-xs font-medium text-[#B91C1C] hover:underline"
          >
            Delete
          </button>
        </>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Products</h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Manage SKUs, pricing, publishing visibility, and stock quantities.
          </p>
        </div>

        <Link to="/admin/products/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <SearchBar
          initialQuery={query}
          placeholder="Search product name or SKU..."
          onSearch={(next) => {
            setQuery(next);
            setPage(1);
          }}
          className="w-full sm:max-w-xs"
        />
        <div className="w-44">
          <SelectInput
            label="Status"
            name="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All statuses' },
              { value: 'PUBLISHED', label: 'Published' },
              { value: 'DRAFT', label: 'Draft' },
              { value: 'ARCHIVED', label: 'Archived' },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadProducts} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={products} />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete product"
        message={`Delete "${deleteTarget?.name || ''}"? Products with existing order history cannot be deleted and should be archived instead.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
