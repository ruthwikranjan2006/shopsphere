import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import {
  createAdminProduct,
  fetchAdminCategories,
  fetchAdminProductById,
  updateAdminProduct,
} from '../../services/adminService';
import FormInput, { CheckboxInput, SelectInput, TextareaInput } from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingState';
import { useToast } from '../../context/ToastContext';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    sku: '',
    name: '',
    categoryId: '',
    description: '',
    price: '',
    discountPrice: '',
    stockQuantity: '0',
    status: 'DRAFT',
    isFeatured: false,
    images: [{ imageUrl: '/images/products/ceramic-vessel.svg', altText: '' }],
  });

  useEffect(() => {
    async function loadInitial() {
      try {
        const cats = await fetchAdminCategories();
        setCategories(cats);

        if (isEditing) {
          const prod = await fetchAdminProductById(id);
          setForm({
            sku: prod.sku,
            name: prod.name,
            categoryId: prod.categoryId,
            description: prod.description,
            price: String(prod.price),
            discountPrice: prod.discountPrice !== null ? String(prod.discountPrice) : '',
            stockQuantity: String(prod.stockQuantity),
            status: prod.status,
            isFeatured: Boolean(prod.isFeatured),
            images:
              prod.images?.length > 0
                ? prod.images.map((img) => ({ imageUrl: img.imageUrl, altText: img.altText || '' }))
                : [{ imageUrl: '/images/products/ceramic-vessel.svg', altText: '' }],
          });
        } else if (cats.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: cats[0].id }));
        }
      } catch (err) {
        showToast({ title: err.message || 'Unable to load product form', variant: 'error' });
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, [id, isEditing, showToast]);

  const updateImageRow = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => (i === index ? { ...img, [field]: value } : img)),
    }));
  };

  const addImageRow = () => {
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { imageUrl: '', altText: '' }],
    }));
  };

  const removeImageRow = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        categoryId: form.categoryId,
        description: form.description.trim(),
        price: Number(form.price),
        discountPrice: form.discountPrice !== '' ? Number(form.discountPrice) : null,
        stockQuantity: Number(form.stockQuantity),
        status: form.status,
        isFeatured: form.isFeatured,
        images: form.images
          .filter((img) => img.imageUrl.trim())
          .map((img, idx) => ({
            imageUrl: img.imageUrl.trim(),
            displayOrder: idx,
            altText: img.altText.trim() || form.name.trim(),
          })),
      };

      if (isEditing) {
        await updateAdminProduct(id, payload);
        showToast({ title: 'Product updated', variant: 'success' });
      } else {
        await createAdminProduct(payload);
        showToast({ title: 'Product created', variant: 'success' });
      }
      navigate('/admin/products');
    } catch (err) {
      showToast({ title: err.message || 'Unable to save product', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading product editor..." />;
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E4E4E7] pb-5">
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
          {isEditing ? `Edit ${form.name}` : 'Add New Product'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="space-y-4 rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#18181B]">Basic Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                label="Product name"
                name="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <FormInput
                label="SKU"
                name="sku"
                required
                placeholder="SS-HOM-001"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
              />
            </div>

            <TextareaInput
              label="Description"
              name="description"
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="space-y-4 rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#18181B]">Pricing &amp; Inventory</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormInput
                label="Regular price ($)"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              <FormInput
                label="Discount price ($)"
                name="discountPrice"
                type="number"
                step="0.01"
                min="0.01"
                value={form.discountPrice}
                onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
              />
              <FormInput
                label="Stock quantity"
                name="stockQuantity"
                type="number"
                min="0"
                required
                value={form.stockQuantity}
                onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-[#E4E4E7] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#18181B]">Product Images</h2>
              <Button variant="secondary" size="sm" onClick={addImageRow}>
                <Plus className="h-3.5 w-3.5" />
                Add Image
              </Button>
            </div>
            <div className="space-y-3">
              {form.images.map((img, idx) => (
                <div key={idx} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <FormInput
                    label={`Image URL #${idx + 1}`}
                    value={img.imageUrl}
                    onChange={(e) => updateImageRow(idx, 'imageUrl', e.target.value)}
                  />
                  <FormInput
                    label="Alt text"
                    value={img.altText}
                    onChange={(e) => updateImageRow(idx, 'altText', e.target.value)}
                  />
                  {form.images.length > 1 && (
                    <Button
                      variant="secondary"
                      size="md"
                      aria-label="Remove image"
                      onClick={() => removeImageRow(idx)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-4 rounded-lg border border-[#E4E4E7] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#18181B]">Organization</h2>
            <SelectInput
              label="Category"
              name="categoryId"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <SelectInput
              label="Status"
              name="status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'PUBLISHED', label: 'Published' },
                { value: 'DRAFT', label: 'Draft' },
                { value: 'ARCHIVED', label: 'Archived' },
              ]}
            />
            <CheckboxInput
              id="product-featured"
              label="Feature on homepage collection"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
          </div>

          <div className="flex gap-3">
            <Link to="/admin/products" className="flex-1">
              <Button variant="secondary" fullWidth>
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={saving} className="flex-1">
              {isEditing ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
