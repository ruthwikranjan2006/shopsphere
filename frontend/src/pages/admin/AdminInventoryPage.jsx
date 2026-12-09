import { useCallback, useEffect, useState } from 'react';
import {
  adjustProductInventory,
  fetchInventoryList,
  fetchInventoryMovements,
} from '../../services/adminService';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import FormInput, { CheckboxInput, SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [movPagination, setMovPagination] = useState({ page: 1, totalPages: 1 });
  const [movPage, setMovPage] = useState(1);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [adjustTarget, setAdjustTarget] = useState(null);
  const [delta, setDelta] = useState('5');
  const [movementType, setMovementType] = useState('RESTOCK');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [invData, movData] = await Promise.all([
        fetchInventoryList({ lowStock: lowStockOnly ? 'true' : undefined }),
        fetchInventoryMovements({ page: movPage, limit: 15 }),
      ]);
      setProducts(invData.products);
      setMovements(movData.movements);
      setMovPagination(movData.pagination);
    } catch (err) {
      setError(err.message || 'Unable to load inventory.');
    } finally {
      setLoading(false);
    }
  }, [lowStockOnly, movPage]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    setSaving(true);
    try {
      await adjustProductInventory(adjustTarget.id, {
        quantityChange: Number(delta),
        movementType,
        reason: reason.trim(),
      });
      showToast({ title: `Stock updated for ${adjustTarget.sku}`, variant: 'success' });
      setAdjustTarget(null);
      await loadInventory();
    } catch (err) {
      showToast({ title: err.message || 'Stock adjustment failed', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const stockColumns = [
    { key: 'sku', header: 'SKU', cellClassName: 'font-mono text-xs' },
    { key: 'name', header: 'Product', cellClassName: 'font-medium' },
    {
      key: 'category',
      header: 'Category',
      render: (row) => row.category?.name || '—',
    },
    {
      key: 'stockQuantity',
      header: 'Available',
      cellClassName: 'tabular-nums',
      render: (row) => (
        <Badge
          plain
          tone={
            row.stockQuantity === 0 ? 'danger' : row.stockQuantity <= 5 ? 'warning' : 'success'
          }
        >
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
            setMovementType('RESTOCK');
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
    {
      key: 'sku',
      header: 'SKU',
      cellClassName: 'font-mono text-xs',
      render: (row) => row.product?.sku || '—',
    },
    {
      key: 'productName',
      header: 'Product',
      render: (row) => row.product?.name || '—',
    },
    {
      key: 'movementType',
      header: 'Type',
      render: (row) => <Badge plain>{row.movementType}</Badge>,
    },
    {
      key: 'quantityChange',
      header: 'Change',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => (row.quantityChange > 0 ? `+${row.quantityChange}` : row.quantityChange),
    },
    { key: 'newQuantity', header: 'New Qty', cellClassName: 'tabular-nums' },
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
          label="Show low-stock items only (≤ 5)"
          checked={lowStockOnly}
          onChange={(e) => setLowStockOnly(e.target.checked)}
        />
      </div>

      {loading ? (
        <LoadingSpinner label="Loading inventory..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadInventory} />
      ) : (
        <>
          <DataTable columns={stockColumns} rows={products} />

          <div className="space-y-4">
            <h2 className="text-base font-semibold text-[#18181B]">Stock Movement History</h2>
            <DataTable columns={movementColumns} rows={movements} />
            <Pagination
              currentPage={movPagination.page}
              totalPages={movPagination.totalPages}
              onPageChange={setMovPage}
            />
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust Stock — ${adjustTarget?.sku || ''}`}
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <p className="text-xs text-[#52525B]">
            Current stock for <strong>{adjustTarget?.name}</strong>: {adjustTarget?.stockQuantity}{' '}
            units
          </p>
          <SelectInput
            label="Movement type"
            name="movementType"
            value={movementType}
            onChange={(e) => setMovementType(e.target.value)}
            options={[
              { value: 'RESTOCK', label: 'Restock' },
              { value: 'ADJUSTMENT', label: 'Manual Adjustment' },
            ]}
          />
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
            <Button type="submit" size="sm" loading={saving}>
              Apply Adjustment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
