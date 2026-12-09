import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  createAdminCoupon,
  deleteAdminCoupon,
  fetchAdminCoupons,
  updateAdminCoupon,
} from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import FormInput, { CheckboxInput, SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    code: '',
    discountType: 'PERCENTAGE',
    discountValue: '10',
    minOrderValue: '100',
    startDate: new Date().toISOString().slice(0, 10),
    expiryDate: '2027-06-30',
    usageLimit: '250',
    isActive: true,
  });
  const { showToast } = useToast();

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCoupons();
      setCoupons(data);
    } catch (err) {
      setError(err.message || 'Unable to load coupons.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createAdminCoupon({
        code: form.code.trim().toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderValue: Number(form.minOrderValue),
        startDate: new Date(form.startDate).toISOString(),
        expiryDate: new Date(`${form.expiryDate}T23:59:59Z`).toISOString(),
        usageLimit: Number(form.usageLimit),
        isActive: form.isActive,
      });
      setModalOpen(false);
      showToast({ title: `Coupon ${form.code.toUpperCase()} created`, variant: 'success' });
      await loadCoupons();
    } catch (err) {
      showToast({ title: err.message || 'Unable to create coupon', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (coupon) => {
    try {
      await updateAdminCoupon(coupon.id, { isActive: !coupon.isActive });
      showToast({
        title: `${coupon.code} ${coupon.isActive ? 'deactivated' : 'activated'}`,
        variant: 'info',
      });
      await loadCoupons();
    } catch (err) {
      showToast({ title: err.message || 'Unable to update coupon', variant: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAdminCoupon(deleteTarget.id);
      setDeleteTarget(null);
      showToast({ title: 'Coupon deleted', variant: 'success' });
      await loadCoupons();
    } catch (err) {
      setDeleteTarget(null);
      showToast({ title: err.message || 'Unable to delete coupon', variant: 'error' });
    }
  };

  const columns = [
    { key: 'code', header: 'Code', cellClassName: 'font-mono text-xs font-semibold' },
    {
      key: 'discountValue',
      header: 'Discount',
      cellClassName: 'tabular-nums',
      render: (row) =>
        row.discountType === 'PERCENTAGE'
          ? `${row.discountValue}%`
          : formatCurrency(row.discountValue),
    },
    {
      key: 'minOrderValue',
      header: 'Min Order',
      cellClassName: 'tabular-nums',
      render: (row) => formatCurrency(row.minOrderValue),
    },
    {
      key: 'usageLimit',
      header: 'Usage',
      cellClassName: 'tabular-nums text-xs',
      render: (row) => `${row.usedCount} / ${row.usageLimit}`,
    },
    {
      key: 'expiryDate',
      header: 'Expires',
      render: (row) => <span className="text-xs text-[#71717A]">{formatDate(row.expiryDate)}</span>,
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge plain tone={row.isActive ? 'success' : 'neutral'}>
          {row.isActive ? 'Active' : 'Inactive'}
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
            onClick={() => toggleActive(row)}
            className="text-xs font-medium text-[#0F766E] hover:underline"
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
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
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Coupons</h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Create promotional codes with validity windows, minimum spend, and usage limits.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New Coupon
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading coupons..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadCoupons} />
      ) : (
        <DataTable columns={columns} rows={coupons} />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Coupon">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormInput
            label="Coupon code"
            name="code"
            placeholder="WINTER20"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput
              label="Discount type"
              name="discountType"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              options={[
                { value: 'PERCENTAGE', label: 'Percentage (%)' },
                { value: 'FIXED', label: 'Fixed ($)' },
              ]}
            />
            <FormInput
              label="Discount value"
              name="discountValue"
              type="number"
              min="1"
              required
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Minimum order ($)"
              name="minOrderValue"
              type="number"
              min="0"
              required
              value={form.minOrderValue}
              onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
            />
            <FormInput
              label="Usage limit"
              name="usageLimit"
              type="number"
              min="1"
              required
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Start date"
              name="startDate"
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
            <FormInput
              label="Expiry date"
              name="expiryDate"
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            />
          </div>
          <CheckboxInput
            id="coupon-active"
            label="Coupon is active immediately"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              Create Coupon
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete coupon"
        message={`Delete coupon "${deleteTarget?.code || ''}"? Past orders retain their coupon snapshot.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
