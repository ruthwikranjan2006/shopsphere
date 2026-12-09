import { useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import AccountLayout from '../../layouts/AccountLayout';
import { SAMPLE_ADDRESSES } from '../../data/uiFoundationData';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import FormInput, { CheckboxInput, SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  addressLine: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  addressType: 'Home',
  isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState(SAMPLE_ADDRESSES);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm(addr);
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingId) {
      setAddresses((prev) => prev.map((a) => (a.id === editingId ? { ...form, id: editingId } : a)));
      showToast({ title: 'Address preview updated', variant: 'info' });
    } else {
      setAddresses((prev) => [...prev, { ...form, id: `addr-${Date.now()}` }]);
      showToast({ title: 'Address preview added', variant: 'info' });
    }
    setModalOpen(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setAddresses((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    setDeleteTarget(null);
    showToast({ title: 'Address removed from preview', variant: 'info' });
  };

  return (
    <AccountLayout
      title="Saved Addresses"
      description="Manage delivery destinations for faster checkout."
    >
      <div className="mb-5 flex justify-end">
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Address
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((addr) => (
          <div key={addr.id} className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#71717A]" />
                  <span className="text-sm font-semibold text-[#18181B]">{addr.fullName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge>{addr.addressType}</Badge>
                  {addr.isDefault && <Badge tone="accent">Default</Badge>}
                </div>
              </div>
              <div className="mt-3 space-y-0.5 text-xs leading-5 text-[#52525B]">
                <p>{addr.addressLine}</p>
                <p>
                  {addr.city}, {addr.state} {addr.postalCode}
                </p>
                <p>{addr.country}</p>
                <p className="pt-1 text-[#71717A]">{addr.phone}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-[#E4E4E7] pt-3">
              <button
                type="button"
                onClick={() => openEdit(addr)}
                className="text-xs font-medium text-[#18181B] hover:underline"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(addr)}
                className="text-xs font-medium text-[#B91C1C] hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Address' : 'Add Delivery Address'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Full name"
              name="fullName"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <FormInput
              label="Phone"
              name="phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <FormInput
            label="Street address"
            name="addressLine"
            required
            value={form.addressLine}
            onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <FormInput
              label="City"
              name="city"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <FormInput
              label="State"
              name="state"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
            <FormInput
              label="Postal code"
              name="postalCode"
              required
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              label="Country"
              name="country"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
            <SelectInput
              label="Address type"
              name="addressType"
              value={form.addressType}
              onChange={(e) => setForm({ ...form, addressType: e.target.value })}
              options={[
                { value: 'Home', label: 'Home' },
                { value: 'Work', label: 'Work' },
                { value: 'Other', label: 'Other' },
              ]}
            />
          </div>
          <CheckboxInput
            id="default-address"
            label="Set as default delivery address"
            checked={form.isDefault}
            onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
          />
          <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Address
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete address"
        message={`Remove the address for ${deleteTarget?.fullName || 'this recipient'}?`}
        confirmLabel="Delete"
      />
    </AccountLayout>
  );
}
