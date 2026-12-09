import { useState } from 'react';
import { Plus } from 'lucide-react';
import { SAMPLE_COUPONS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import FormInput, { CheckboxInput, SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState(SAMPLE_COUPONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    discountType: 'Percentage',
    discountValue: '10',
    minOrderValue: '100',
    startDate: '2026-12-09',
    expiryDate: '2027-01-31',
    usageLimit: '250',
    isActive: true,
  });
  const { showToast } = useToast();

  const handleCreate = (e) => {
    e.preventDefault();
    const created = {
      id: `coup-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      minOrderValue: Number(form.minOrderValue),
      startDate: form.startDate,
      expiryDate: form.expiryDate,
      usageLimit: Number(form.usageLimit),
      usedCount: 0,
      isActive: form.isActive,
    };
    setCoupons((prev) => [created, ...prev]);
    setModalOpen(false);
    showToast({ title: `Coupon ${created.code} created in preview`, variant: 'success' });
  };

  const toggleActive = (id) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const columns = [
    { key: 'code', header: 'Code', cellClassName: 'font-mono text-xs font-semibold' },
    {
      key: 'discountValue',
      header: 'Discount',
      cellClassName: 'tabular-nums',
      render: (row) =>
        row.discountType === 'Percentage'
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
        <Badge tone={row.isActive ? 'success' : 'neutral'}>
          {row.isActive ? 'Active' : 'Inactive'}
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
          onClick={() => toggleActive(row.id)}
          className="text-xs font-medium text-[#0F766E] hover:underline"
        >
          {row.isActive ? 'Deactivate' : 'Activate'}
        </button>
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

      <DataTable columns={columns} rows={coupons} />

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
                { value: 'Percentage', label: 'Percentage (%)' },
                { value: 'Fixed', label: 'Fixed ($)' },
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
            <Button type="submit" size="sm">
              Create Coupon
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
