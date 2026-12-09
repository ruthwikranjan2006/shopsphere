import { useState } from 'react';
import { SAMPLE_MOVEMENTS, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormInput, { CheckboxInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState(SAMPLE_PRODUCTS);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [delta, setDelta] = useState('0');
  const [reason, setReason] = useState('');
  const { showToast } = useToast();

  const rows = lowStockOnly ? products.filter((p) => p.stockQuantity <= 6) : products;

  const handleAdjust = (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const change = Number(delta);
    const nextQty = Math.max(0, adjustTarget.stockQuantity + change);
    setProducts((prev) =>
      prev.map((p) => (p.id === adjustTarget.id ? { ...p, stockQuantity: nextQty } : p))
    );
    showToast({
      title: `Stock updated for ${adjustTarget.sku}`,
      description: `Preview adjusted to ${nextQty} units.`,
      variant: 'success',
    });
    setAdjustTarget(null);
  };

  const stockColumns = [
    { key: 'sku', header: 'SKU', cellClassName: 'font-mono text-xs' },
    { key: 'name', header: 'Product', cellClassName: 'font-medium' },
    {
      key: 'stockQuantity',
      header: 'Available',
      cellClassName: 'tabular-nums',
      render: (row) => (
        <Badge tone={row.stockQuantity === 0 ? 'danger' : row.stockQuantity <= 6 ? 'warning' : 'success'}>
          {row.stockQuantity} units
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            setAdjustTarget(row);
            setDelta('5');
            setReason('Supplier restock');
          }}
          className="text-xs font-medium text-[#0F766E] hover:underline"
        >
          Adjust Stock
        </button>
      ),
    },
  ];

  const movementColumns = [
    { key: 'sku', header: 'SKU', cellClassName: 'font-mono text-xs' },
    { key: 'productName', header: 'Product' },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <Badge>{row.type}</Badge>,
    },
    {
      key: 'change',
      header: 'Change',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => (row.change > 0 ? `+${row.change}` : row.change),
    },
    {
      key: 'newQty',
      header: 'New Qty',
      cellClassName: 'tabular-nums',
    },
    { key: 'reason', header: 'Reason', cellClassName: 'text-xs text-[#52525B]' },
    {
      key: 'createdAt',
      header: 'Timestamp',
      render: (row) => <span className="text-xs text-[#71717A]">{formatDate(row.createdAt)}</span>,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Inventory</h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Monitor stock levels, low-stock thresholds, and immutable movement audit logs.
          </p>
        </div>

        <CheckboxInput
          id="low-stock-filter"
          label="Show low-stock items only (≤ 6)"
          checked={lowStockOnly}
          onChange={(e) => setLowStockOnly(e.target.checked)}
        />
      </div>

      <DataTable columns={stockColumns} rows={rows} />

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-[#18181B]">Stock Movement History</h2>
        <DataTable columns={movementColumns} rows={SAMPLE_MOVEMENTS} />
      </div>

      <Modal
        isOpen={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust Stock — ${adjustTarget?.sku || ''}`}
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <p className="text-xs text-[#52525B]">
            Current stock for <strong>{adjustTarget?.name}</strong>: {adjustTarget?.stockQuantity} units
          </p>
          <FormInput
            label="Quantity change (+ to add, - to deduct)"
            name="delta"
            type="number"
            required
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
          />
          <FormInput
            label="Audit reason"
            name="reason"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
            <Button variant="secondary" size="sm" onClick={() => setAdjustTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Apply Adjustment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
