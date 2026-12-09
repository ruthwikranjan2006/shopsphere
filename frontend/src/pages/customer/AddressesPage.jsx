import { useCallback, useEffect, useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import AccountLayout from '../../layouts/AccountLayout';
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  updateAddress,
} from '../../services/accountService';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import LoadingSpinner from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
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
  addressType: 'HOME',
  isDefault: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const loadAddresses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAddresses();
      setAddresses(data);
    } catch (err) {
      showToast({ title: err.message || 'Unable to load addresses', variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      addressType: addr.addressType,
      isDefault: addr.isDefault,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateAddress(editingId, form);
        showToast({ title: 'Address updated', variant: 'success' });
      } else {
        await createAddress(form);
        showToast({ title: 'Address saved', variant: 'success' });
      }
      setModalOpen(false);
      await loadAddresses();
    } catch (err) {
      showToast({ title: err.message || 'Unable to save address', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAddress(deleteTarget.id);
      setDeleteTarget(null);
      showToast({ title: 'Address removed', variant: 'success' });
      await loadAddresses();
    } catch (err) {
      showToast({ title: err.message || 'Unable to remove address', variant: 'error' });
    }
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

      {loading ? (
        <LoadingSpinner label="Loading saved addresses..." />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          description="Add a delivery address so you can complete checkout quickly."
          actionLabel="Add Address"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-5"
            >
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
      )}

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
                { value: 'HOME', label: 'Home' },
                { value: 'WORK', label: 'Work' },
                { value: 'OTHER', label: 'Other' },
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
            <Button type="submit" size="sm" loading={saving}>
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
