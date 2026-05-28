import { useState, useEffect } from 'react';
import { Spinner, Button, Modal } from '../../components';
import { toastSuccess, toastError } from '../../lib/toast';
import api from '../../lib/api';
import type { Category } from '../../types';

interface CategoryForm {
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

const emptyForm: CategoryForm = { name: '', description: '', image: '', isActive: true };

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories?includeInactive=true');
      setCategories(res.data.data.categories);
    } catch { /* handled */ }
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || '', image: cat.image || '', isActive: cat.isActive });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toastError('Name is required'); return; }
    setIsSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, form);
        toastSuccess('Category updated');
      } else {
        await api.post('/categories', form);
        toastSuccess('Category created');
      }
      setShowModal(false);
      fetchCategories();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toastError(axiosErr?.response?.data?.message || 'Failed to save category');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? Products in this category will be unaffected.`)) return;
    setDeletingId(id);
    try {
      await api.delete(`/categories/${id}`);
      toastSuccess('Category deleted');
      fetchCategories();
    } catch {
      toastError('Failed to delete category');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <Button variant="primary" size="sm" onClick={openCreate}>+ Add Category</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Description</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5} className="text-center py-12"><Spinner /></td></tr>
              ) : categories.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">No categories yet</td></tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat._id} className="border-t hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {cat.image && <img src={cat.image} alt={cat.name} className="w-8 h-8 rounded object-cover bg-gray-100" />}
                        <span className="font-medium text-gray-900">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{cat.description || '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-400">{cat.slug}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cat.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(cat)}>Edit</Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(cat._id, cat.name)}
                          isLoading={deletingId === cat._id}
                          className="text-red-600 hover:text-red-700"
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Category' : 'New Category'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="e.g., Electronics"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
              placeholder="Brief description..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="https://..."
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            Active
          </label>
          <div className="flex gap-2 pt-2">
            <Button variant="primary" onClick={handleSave} isLoading={isSaving}>
              {editing ? 'Update' : 'Create'}
            </Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}