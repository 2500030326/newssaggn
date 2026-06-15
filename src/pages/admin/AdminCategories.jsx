import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Edit3, LayoutGrid, Loader2, Plus, Trash2, X } from 'lucide-react';
import AdminNav from '../../components/AdminNav';
import { adminAPI } from '../../utils/api';

const emptyForm = { name: '', slug: '', status: 'Active' };

const slugify = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const AdminCategories = ({ showNav = true }) => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminAPI.listCategories();
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (err) {
      setError('Unable to load categories. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const active = categories.filter((category) => category.status !== 'Inactive').length;
    return { total: categories.length, active, inactive: categories.length - active };
  }, [categories]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const handleNameChange = (name) => {
    setForm((prev) => ({ ...prev, name, slug: prev.slug && editingId ? prev.slug : slugify(name) }));
  };

  const saveCategory = async () => {
    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      status: form.status,
    };

    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const updated = await adminAPI.updateCategory(editingId, payload);
        setCategories((prev) => prev.map((category) => (category.id === editingId ? updated : category)));
      } else {
        const created = await adminAPI.createCategory(payload);
        setCategories((prev) => [created, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError('Failed to save category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const editCategory = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || '',
      slug: category.slug || '',
      status: category.status || 'Active',
    });
    setShowForm(true);
    setError('');
  };

  const deleteCategory = async (categoryId) => {
    if (!window.confirm('Delete this category permanently?')) return;
    try {
      await adminAPI.deleteCategory(categoryId);
      setCategories((prev) => prev.filter((category) => category.id !== categoryId));
    } catch (err) {
      setError('Failed to delete category. Please try again.');
    }
  };

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full px-4 py-12 md:px-6 mt-20">
      <div className="mx-auto max-w-7xl">
        {showNav && <AdminNav />}

        <section className="rounded-[2rem] border border-white/10 bg-white/10 p-6 shadow-glass-lg backdrop-blur-2xl">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-neon-cyan">Category Operations</p>
              <h1 className="text-3xl font-black text-white">Manage Categories</h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowForm(true);
                setEditingId(null);
                setForm(emptyForm);
                setError('');
              }}
              className="inline-flex items-center gap-2 rounded-3xl bg-gradient-neon px-5 py-3 font-bold text-white shadow-neon-cyan hover:opacity-95 transition-all"
            >
              <Plus size={18} /> Add Category
            </button>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-dark-800/90 p-4">
              <p className="text-sm text-gray-400">Total Categories</p>
              <p className="mt-2 text-3xl font-bold text-white">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-dark-800/90 p-4">
              <p className="text-sm text-gray-400">Active</p>
              <p className="mt-2 text-3xl font-bold text-emerald-300">{stats.active}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-dark-800/90 p-4">
              <p className="text-sm text-gray-400">Inactive</p>
              <p className="mt-2 text-3xl font-bold text-red-300">{stats.inactive}</p>
            </div>
          </div>

          {showForm && (
            <div className="mb-6 rounded-3xl border border-white/10 bg-dark-800/90 p-6">
              <div className="grid gap-4 md:grid-cols-3">
                <label className="space-y-2">
                  <span className="text-sm text-gray-300">Category Name</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => handleNameChange(event.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-neon-cyan"
                    placeholder="Technology"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm text-gray-300">Slug</span>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(event) => setForm((prev) => ({ ...prev, slug: slugify(event.target.value) }))}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-neon-cyan"
                    placeholder="technology"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm text-gray-300">Status</span>
                  <select
                    value={form.status}
                    onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
                    className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-neon-cyan"
                  >
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </label>
              </div>

              {error && <p className="mt-4 text-sm text-neon-pink">{error}</p>}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={saveCategory}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-3xl bg-neon-cyan px-5 py-3 font-semibold text-black hover:opacity-90 transition-all disabled:opacity-60"
                >
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                  {saving ? 'Saving...' : editingId ? 'Update Category' : 'Save Category'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 rounded-3xl border border-white/10 px-5 py-3 text-white hover:bg-white/5 transition-all"
                >
                  <X size={18} /> Cancel
                </button>
              </div>
            </div>
          )}

          {!showForm && error && <p className="mb-4 text-sm text-neon-pink">{error}</p>}

          {loading ? (
            <div className="py-10 text-center text-gray-400">Loading categories...</div>
          ) : categories.length === 0 ? (
            <div className="rounded-3xl bg-dark-800/90 p-8 text-center text-gray-400">No categories available yet.</div>
          ) : (
            <div className="grid gap-4">
              {categories.map((category) => (
                <div key={category.id} className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-dark-800/90 p-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neon-cyan/15 text-neon-cyan">
                      <LayoutGrid size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-white">{category.name}</p>
                      <p className="text-sm text-gray-400">{category.slug || slugify(category.name || '')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-sm ${category.status === 'Inactive' ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                      {category.status || 'Active'}
                    </span>
                    <button type="button" onClick={() => editCategory(category)} className="rounded-xl bg-white/5 p-3 text-gray-200 hover:bg-white/10">
                      <Edit3 size={16} />
                    </button>
                    <button type="button" onClick={() => deleteCategory(category.id)} className="rounded-xl bg-neon-pink/10 p-3 text-neon-pink hover:bg-neon-pink/20">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </motion.main>
  );
};

export default AdminCategories;
