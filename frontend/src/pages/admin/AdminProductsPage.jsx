import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import SearchBar from '../../components/common/SearchBar';
import { useToast } from '../../context/ToastContext';

export default function AdminProductsPage() {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [query, setQuery] = useState('');
  const [archiveTarget, setArchiveTarget] = useState(null);
  const { showToast } = useToast();

  const filtered = products.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
  });

  const handleToggleStatus = (product) => {
    const next = product.status === 'Published' ? 'Unpublished' : 'Published';
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, status: next } : p)));
    showToast({ title: `${product.name} marked ${next}`, variant: 'info' });
  };

  const handleArchive = () => {
    if (!archiveTarget) return;
    setProducts((prev) => prev.filter((p) => p.id !== archiveTarget.id));
    setArchiveTarget(null);
    showToast({ title: 'Product removed from preview list', variant: 'info' });
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.image}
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
    { key: 'category', header: 'Category' },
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
        <Badge tone={row.stockQuantity === 0 ? 'danger' : row.stockQuantity <= 6 ? 'warning' : 'neutral'}>
          {row.stockQuantity} units
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'Published' ? 'success' : 'neutral'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right space-x-3',
      render: (row) => (
        <>
          <Link to={`/admin/products/${row.id}/edit`} className="text-xs font-medium text-[#18181B] hover:underline">
            Edit
          </Link>
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            {row.status === 'Published' ? 'Unpublish' : 'Publish'}
          </button>
          <button
            type="button"
            onClick={() => setArchiveTarget(row)}
            className="text-xs font-medium text-[#B91C1C] hover:underline"
          >
            Archive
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

      <div className="max-w-sm">
        <SearchBar
          initialQuery={query}
          placeholder="Filter by product name or SKU..."
          onSearch={setQuery}
        />
      </div>

      <DataTable columns={columns} rows={filtered} />

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleArchive}
        title="Archive product"
        message={`Archive "${archiveTarget?.name || ''}" from the active catalog?`}
        confirmLabel="Archive"
      />
    </div>
  );
}
