import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from '../../services/adminService';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import FormInput, { TextareaInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { showToast } = useToast();

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', slug: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description || '' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        description: form.description.trim() || null,
      };
      if (editing) {
        await updateAdminCategory(editing.id, payload);
        showToast({ title: 'Category updated', variant: 'success' });
      } else {
        await createAdminCategory(payload);
        showToast({ title: 'Category created', variant: 'success' });
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      showToast({ title: err.message || 'Unable to save category', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAdminCategory(deleteTarget.id);
      setDeleteTarget(null);
      showToast({ title: 'Category deleted', variant: 'success' });
      await loadCategories();
    } catch (err) {
      setDeleteTarget(null);
      showToast({ title: err.message || 'Cannot delete category', variant: 'error' });
    }
  };

  const columns = [
    { key: 'name', header: 'Name', cellClassName: 'font-medium' },
    { key: 'slug', header: 'Slug', cellClassName: 'font-mono text-xs text-[#71717A]' },
    { key: 'description', header: 'Description', cellClassName: 'text-xs text-[#52525B]' },
    { key: 'productCount', header: 'Products', cellClassName: 'tabular-nums' },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-right',
      cellClassName: 'text-right space-x-3',
      render: (row) => (
        <>
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="text-xs font-medium text-[#18181B] hover:underline"
          >
            Edit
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
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Categories</h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Organize catalog structure and collection navigation.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Category
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadCategories} />
      ) : (
        <DataTable columns={columns} rows={categories} />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Create Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormInput
            label="Category name"
            name="name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <FormInput
            label="URL slug"
            name="slug"
            placeholder="auto-generated if blank"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <TextareaInput
            label="Description"
            name="description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-3 border-t border-[#E4E4E7] pt-4">
            <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete category"
        message={`Delete category "${deleteTarget?.name || ''}"? Only empty categories may be deleted.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
