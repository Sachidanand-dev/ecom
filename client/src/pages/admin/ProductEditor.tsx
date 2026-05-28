import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Spinner, Button } from '../../components';
import { toastSuccess, toastError } from '../../lib/toast';
import api from '../../lib/api';
import type { Product, Category } from '../../types';

interface VariantForm {
  name: string;
  value: string;
  price: number;
  stock: number;
  sku: string;
}

interface ImageForm {
  url: string;
  alt: string;
  isPrimary: boolean;
}

interface ProductForm {
  name: string;
  shortDescription: string;
  description: string;
  sku: string;
  price: number;
  compareAtPrice: number;
  costPrice: number;
  stock: number;
  category: string;
  tags: string;
  isActive: boolean;
  isFeatured: boolean;
  images: ImageForm[];
  variants: VariantForm[];
}

const emptyVariant: VariantForm = { name: '', value: '', price: 0, stock: 0, sku: '' };
const emptyImage: ImageForm = { url: '', alt: '', isPrimary: false };

const emptyForm: ProductForm = {
  name: '',
  shortDescription: '',
  description: '',
  sku: '',
  price: 0,
  compareAtPrice: 0,
  costPrice: 0,
  stock: 0,
  category: '',
  tags: '',
  isActive: true,
  isFeatured: false,
  images: [{ ...emptyImage, isPrimary: true }],
  variants: [{ ...emptyVariant }],
};

export default function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = id && id !== 'new';

  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(!!isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  // Load categories
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get('/categories?includeInactive=true');
        if (!cancelled) setCategories(res.data.data.categories || res.data.data.data || []);
      } catch { /* handled */ }
      finally { if (!cancelled) setIsLoadingCategories(false); }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  // Load product for editing
  useEffect(() => {
    if (!isEditing) return;
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await api.get(`/products/admin/${id}`);
        const p: Product = res.data.data.product || res.data.data;
        if (!cancelled) {
          setForm({
            name: p.name || '',
            shortDescription: p.shortDescription || '',
            description: p.description || '',
            sku: p.sku || '',
            price: p.price || 0,
            compareAtPrice: p.compareAtPrice || 0,
            costPrice: p.costPrice || 0,
            stock: p.stock || 0,
            category: typeof p.category === 'string' ? p.category : (p.category as Category)._id,
            tags: (p.tags || []).join(', '),
            isActive: p.isActive,
            isFeatured: p.isFeatured,
            images: p.images?.length ? p.images.map((img) => ({ url: img.url, alt: img.alt || '', isPrimary: img.isPrimary })) : [{ ...emptyImage, isPrimary: true }],
            variants: p.variants?.length ? p.variants.map((v) => ({ name: v.name, value: '', price: v.price, stock: v.stock, sku: v.sku })) : [{ ...emptyVariant }],
          });
        }
      } catch {
        if (!cancelled) toastError('Failed to load product');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [id, isEditing]);

  const updateField = (field: keyof ProductForm, value: string | number | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Variant handlers
  const updateVariant = (idx: number, field: keyof VariantForm, value: string | number) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: value } : v)),
    }));
  };

  const addVariant = () => {
    setForm((prev) => ({ ...prev, variants: [...prev.variants, { ...emptyVariant }] }));
  };

  const removeVariant = (idx: number) => {
    if (form.variants.length <= 1) return;
    setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== idx) }));
  };

  // Image handlers
  const updateImage = (idx: number, field: keyof ImageForm, value: string | boolean) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => {
        if (i === idx) {
          if (field === 'isPrimary' && value === true) {
            return { ...img, isPrimary: true };
          }
          return { ...img, [field]: value };
        }
        return field === 'isPrimary' && value === true ? { ...img, isPrimary: false } : img;
      }),
    }));
  };

  const addImage = () => {
    setForm((prev) => ({ ...prev, images: [...prev.images, { ...emptyImage }] }));
  };

  const removeImage = (idx: number) => {
    if (form.images.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx).map((img, i, arr) =>
        i === 0 && !arr.some((x) => x.isPrimary) ? { ...img, isPrimary: true } : img
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim() || !form.category) {
      toastError('Name, SKU, and Category are required');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        sku: form.sku.trim(),
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice) || 0,
        costPrice: Number(form.costPrice) || 0,
        stock: Number(form.stock),
        category: form.category,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        images: form.images.filter((img) => img.url.trim()).map((img) => ({
          url: img.url.trim(),
          alt: img.alt.trim(),
          isPrimary: img.isPrimary,
        })),
        variants: form.variants.filter((v) => v.name.trim() && v.sku.trim()).map((v) => ({
          name: v.name.trim(),
          value: v.value.trim() || v.name.trim(),
          price: Number(v.price) || 0,
          stock: Number(v.stock) || 0,
          sku: v.sku.trim(),
        })),
      };

      if (isEditing) {
        await api.put(`/products/${id}`, payload);
        toastSuccess('Product updated');
      } else {
        await api.post('/products', payload);
        toastSuccess('Product created');
      }
      navigate('/admin/products');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toastError(error?.response?.data?.message || 'Failed to save product');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoadingCategories && isEditing && isLoading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Product' : 'New Product'}
        </h1>
        <Link to="/admin/products">
          <Button variant="secondary" size="sm">← Back to Products</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-4xl">
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => updateField('sku', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
              <textarea
                value={form.shortDescription}
                onChange={(e) => updateField('shortDescription', e.target.value)}
                rows={2}
                maxLength={500}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">{form.shortDescription.length}/500</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                rows={4}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
              />
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                <input
                  type="number"
                  value={form.price || ''}
                  onChange={(e) => updateField('price', parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Compare At Price</label>
                <input
                  type="number"
                  value={form.compareAtPrice || ''}
                  onChange={(e) => updateField('compareAtPrice', parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price</label>
                <input
                  type="number"
                  value={form.costPrice || ''}
                  onChange={(e) => updateField('costPrice', parseFloat(e.target.value) || 0)}
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
                <input
                  type="number"
                  value={form.stock || ''}
                  onChange={(e) => updateField('stock', parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Category & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => updateField('tags', e.target.value)}
                  placeholder="e.g. cotton, summer, sale"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Toggles */}
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => updateField('isActive', e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Active
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => updateField('isFeatured', e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Featured
              </label>
            </div>

            {/* Images */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Images</label>
                <button type="button" onClick={addImage} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                  + Add Image
                </button>
              </div>
              <div className="space-y-3">
                {form.images.map((img, idx) => (
                  <div key={idx} className="flex gap-3 items-start p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        value={img.url}
                        onChange={(e) => updateImage(idx, 'url', e.target.value)}
                        placeholder="Image URL"
                        className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                      <input
                        type="text"
                        value={img.alt}
                        onChange={(e) => updateImage(idx, 'alt', e.target.value)}
                        placeholder="Alt text"
                        className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <label className="text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap">
                        <input
                          type="radio"
                          name="primary-image"
                          checked={img.isPrimary}
                          onChange={() => updateImage(idx, 'isPrimary', true)}
                          className="text-indigo-600 focus:ring-indigo-500"
                        />
                        Primary
                      </label>
                      {form.images.length > 1 && (
                        <button type="button" onClick={() => removeImage(idx)} className="text-red-500 hover:text-red-700 text-sm px-1">
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Variants */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">Variants</label>
                <button type="button" onClick={addVariant} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                  + Add Variant
                </button>
              </div>
              <div className="space-y-3">
                {form.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-2 md:grid-cols-5 gap-2 p-3 bg-gray-50 rounded-lg items-end">
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">Name</label>
                      <input
                        type="text"
                        value={v.name}
                        onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                        placeholder="e.g. Small"
                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">Value</label>
                      <input
                        type="text"
                        value={v.value}
                        onChange={(e) => updateVariant(idx, 'value', e.target.value)}
                        placeholder="e.g. S"
                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">SKU</label>
                      <input
                        type="text"
                        value={v.sku}
                        onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-0.5">Price</label>
                      <input
                        type="number"
                        value={v.price || ''}
                        onChange={(e) => updateVariant(idx, 'price', parseFloat(e.target.value) || 0)}
                        min="0" step="0.01"
                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="flex-1">
                        <label className="block text-xs text-gray-500 mb-0.5">Stock</label>
                        <input
                          type="number"
                          value={v.stock || ''}
                          onChange={(e) => updateVariant(idx, 'stock', parseInt(e.target.value) || 0)}
                          min="0"
                          className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />
                      </div>
                      {form.variants.length > 1 && (
                        <button type="button" onClick={() => removeVariant(idx)} className="text-red-500 hover:text-red-700 text-sm pt-4 px-1">
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 mt-6">
            <Link to="/admin/products">
              <Button type="button" variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {isEditing ? 'Update Product' : 'Create Product'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}