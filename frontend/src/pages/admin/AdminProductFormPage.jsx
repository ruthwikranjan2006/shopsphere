import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import FormInput, { SelectInput, TextareaInput } from '../../components/ui/FormInput';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const existing = isEditing ? SAMPLE_PRODUCTS.find((p) => p.id === id) || SAMPLE_PRODUCTS[0] : null;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    sku: existing?.sku || '',
    name: existing?.name || '',
    categorySlug: existing?.categorySlug || SAMPLE_CATEGORIES[0].slug,
    description: existing?.description || '',
    price: existing?.price || '',
    discountPrice: existing?.discountPrice || '',
    stockQuantity: existing?.stockQuantity ?? 0,
    status: existing?.status || 'Published',
    imageUrl: existing?.image || '/images/products/ceramic-vessel.svg',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast({
      title: isEditing ? 'Product changes validated' : 'New product validated',
      description: 'Product persistence connects to /api/products in Phase 6.',
      variant: 'success',
    });
    navigate('/admin/products');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-5">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
            {isEditing ? `Edit ${existing.name}` : 'Add New Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 space-y-4">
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

          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#18181B]">Pricing &amp; Inventory</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormInput
                label="Regular price ($)"
                name="price"
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              <FormInput
                label="Discount price ($)"
                name="discountPrice"
                type="number"
                step="0.01"
                min="0"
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
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-[#18181B]">Organization &amp; Media</h2>
            <SelectInput
              label="Category"
              name="categorySlug"
              value={form.categorySlug}
              onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
              options={SAMPLE_CATEGORIES.map((c) => ({ value: c.slug, label: c.name }))}
            />
            <SelectInput
              label="Status"
              name="status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: 'Published', label: 'Published' },
                { value: 'Draft', label: 'Draft' },
                { value: 'Archived', label: 'Archived' },
              ]}
            />
            <FormInput
              label="Primary image URL"
              name="imageUrl"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </div>

          <div className="flex gap-3">
            <Link to="/admin/products" className="flex-1">
              <Button variant="secondary" fullWidth>
                Cancel
              </Button>
            </Link>
            <Button type="submit" className="flex-1">
              {isEditing ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
