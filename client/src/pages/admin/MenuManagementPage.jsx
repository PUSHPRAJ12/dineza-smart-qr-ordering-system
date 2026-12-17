import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { FolderPlus, ImagePlus, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  FoodImage,
  Input,
  Loader,
  Modal,
  Select,
} from '../../components';
import { VegIndicator } from '../../components/customer/VegIndicator';
import { fetchCategories, fetchProducts } from '../../redux/slices/menuSlice';
import { showToast } from '../../redux/slices/uiSlice';
import { menuService } from '../../services/menuService';
import { formatCurrency } from '../../utils/formatters';

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  isVeg: true,
  isAvailable: true,
  isFeatured: false,
  prepTime: '15 min',
  image: '',
  imagePublicId: '',
};

export default function MenuManagementPage() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: '', emoji: '🍽️' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        menuService.listCategories(),
        menuService.listProducts(),
      ]);
      setCategories(catRes.data || []);
      setProducts(prodRes.data || []);
    } catch {
      dispatch(showToast('Could not connect to MongoDB menu API', 'info'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return products.filter((item) => {
      const name = item.name?.toLowerCase() || '';
      const matchQuery = !query.trim() || name.includes(query.toLowerCase());
      const catId = item.categoryId?._id || item.categoryId;
      const matchCategory = categoryFilter === 'All' || catId === categoryFilter;
      const isAvail = item.isAvailable !== false;
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && isAvail) ||
        (statusFilter === 'inactive' && !isAvail);
      return matchQuery && matchCategory && matchStatus;
    });
  }, [products, query, categoryFilter, statusFilter]);

  const activeCount = products.filter((p) => p.isAvailable !== false).length;

  const toggleAvailability = async (product) => {
    const nextState = product.isAvailable === false;
    setProducts((prev) =>
      prev.map((p) => (p._id === product._id ? { ...p, isAvailable: nextState } : p))
    );
    try {
      await menuService.updateProduct(product._id, { isAvailable: nextState });
      dispatch(fetchProducts());
      dispatch(showToast(`${product.name} marked ${nextState ? 'Active' : 'Inactive'}`));
    } catch {
      dispatch(showToast('Failed to update availability', 'info'));
    }
  };

  const openCreate = () => {
    setEditingProduct(null);
    setForm({ ...emptyProduct, categoryId: categories[0]?._id || '' });
    setProductModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      description: product.description || product.tagline || '',
      price: product.price ?? '',
      categoryId: product.categoryId?._id || product.categoryId || '',
      isVeg: Boolean(product.isVeg),
      isAvailable: product.isAvailable !== false,
      isFeatured: Boolean(product.isFeatured),
      prepTime: product.prepTime || '15 min',
      image: product.image || '',
      imagePublicId: product.imagePublicId || '',
    });
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await menuService.uploadProductImage(file);
      setForm((f) => ({
        ...f,
        image: res.data?.imageUrl || '',
        imagePublicId: res.data?.publicId || '',
      }));
      dispatch(showToast('Dish photo uploaded to Cloudinary'));
    } catch (err) {
      dispatch(showToast(err.message || 'Image upload failed', 'info'));
    } finally {
      setUploadingImage(false);
    }
  };

  const submitProduct = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === '' || !form.categoryId) return;

    const payload = {
      name: form.name.trim(),
      description: form.description,
      tagline: form.description,
      price: Number(form.price),
      categoryId: form.categoryId,
      isVeg: form.isVeg,
      isAvailable: form.isAvailable,
      isFeatured: form.isFeatured,
      prepTime: form.prepTime || '15 min',
      image: form.image.trim(),
      imagePublicId: form.image.trim() ? form.imagePublicId : '',
    };

    try {
      if (editingProduct) {
        const res = await menuService.updateProduct(editingProduct._id, payload);
        setProducts((prev) =>
          prev.map((p) => (p._id === editingProduct._id ? res.data : p))
        );
        dispatch(showToast(`${payload.name} updated`));
      } else {
        const res = await menuService.createProduct(payload);
        setProducts((prev) => [res.data, ...prev]);
        dispatch(showToast(`${payload.name} added to MongoDB`));
      }
      dispatch(fetchProducts());
      setProductModalOpen(false);
    } catch {
      dispatch(showToast('Error saving dish', 'info'));
    }
  };

  const handleDeleteProduct = async (product) => {
    try {
      await menuService.deleteProduct(product._id);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      dispatch(fetchProducts());
      dispatch(showToast(`Deleted ${product.name}`, 'info'));
    } catch {
      dispatch(showToast('Could not delete dish', 'info'));
    }
  };

  const submitCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;
    try {
      const res = await menuService.createCategory({
        name: categoryForm.name.trim(),
        emoji: categoryForm.emoji || '🍽️',
      });
      setCategories((prev) => [...prev, res.data]);
      dispatch(fetchCategories());
      dispatch(showToast(`Category "${res.data.name}" created`));
      setCategoryForm({ name: '', emoji: '🍽️' });
      setCategoryModalOpen(false);
    } catch {
      dispatch(showToast('Could not create category', 'info'));
    }
  };

  const handleDeleteCategory = async (cat) => {
    try {
      await menuService.deleteCategory(cat._id);
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      if (categoryFilter === cat._id) setCategoryFilter('All');
      dispatch(fetchCategories());
      dispatch(showToast(`Removed category ${cat.name}`, 'info'));
    } catch {
      dispatch(showToast('Could not delete category', 'info'));
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-espresso-900">
              Menu &amp; Categories
            </h1>
            <Badge variant="success">
              {activeCount}/{products.length} Active
            </Badge>
          </div>
          <p className="text-sm text-espresso-600 mt-1">
            Manage dishes, categories, and instant availability across the digital menu.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button variant="outline" onClick={() => setCategoryModalOpen(true)}>
            <FolderPlus size={16} /> Manage Categories
          </Button>
          <Button onClick={openCreate} disabled={categories.length === 0}>
            <Plus size={16} /> Add New Dish
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardBody className="p-4 flex flex-col gap-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-espresso-400 pointer-events-none"
              />
              <Input
                placeholder="Search dishes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="[&_input]:pl-10"
              />
            </div>

            <div className="inline-flex bg-cream-100 p-1 rounded-xl self-start sm:self-auto">
              {[
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'inactive', label: 'Inactive' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-white text-espresso-900 shadow-xs'
                      : 'text-espresso-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-sand-200/80">
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-all whitespace-nowrap ${
                categoryFilter === 'All'
                  ? 'bg-brand-500 text-white shadow-xs'
                  : 'bg-cream-100 text-espresso-600 hover:text-espresso-900'
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <span
                key={cat._id}
                className="inline-flex items-center gap-1 rounded-full bg-cream-100/70 pr-1"
              >
                <button
                  type="button"
                  onClick={() => setCategoryFilter(cat._id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-all whitespace-nowrap ${
                    categoryFilter === cat._id
                      ? 'bg-brand-500 text-white shadow-xs'
                      : 'text-espresso-600 hover:text-espresso-900'
                  }`}
                >
                  {cat.emoji} {cat.name}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="w-6 h-6 rounded-full grid place-items-center text-espresso-400 hover:bg-crimson-50 hover:text-crimson-600 cursor-pointer shrink-0"
                  aria-label={`Delete ${cat.name}`}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Modern Food Product Cards Grid */}
      {loading ? (
        <Loader label="Loading MongoDB menu..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5 items-stretch">
          {filtered.map((item) => {
            const isActive = item.isAvailable !== false;
            return (
              <Card
                key={item._id}
                interactive
                className={`h-full overflow-hidden flex flex-col group ${!isActive ? 'opacity-70' : ''}`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-100 shrink-0">
                  <FoodImage
                    dish={item}
                    className="w-full h-full"
                    imgClassName="object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/50 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
                    <span className="bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs">
                      <VegIndicator isVeg={item.isVeg} />
                      {item.isVeg ? 'Veg' : 'Non-Veg'}
                    </span>
                    <Badge variant="neutral" className="max-w-full truncate">
                      {item.categoryId?.name || 'Menu'}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 right-3">
                    <Badge variant={isActive ? 'success' : 'warning'}>
                      {isActive ? 'Available' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <CardBody className="flex-1 flex flex-col gap-3 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2.5">
                      <h3 className="font-heading font-bold text-base text-espresso-900 leading-snug line-clamp-2">
                        {item.name}
                      </h3>
                      <span className="font-extrabold text-base text-brand-500 tabular-nums shrink-0">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    <p className="text-xs text-espresso-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {item.tagline || item.description}
                    </p>
                  </div>

                  <div className="mt-auto pt-3 border-t border-sand-200 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(item)}
                      className="inline-flex items-center gap-2 cursor-pointer"
                      title="Toggle Active / Inactive"
                    >
                      <span
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
                          isActive ? 'bg-basil-600 justify-end' : 'bg-sand-300 justify-start'
                        }`}
                      >
                        <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs" />
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          isActive ? 'text-basil-600' : 'text-espresso-600'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                        <Pencil size={14} /> Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteProduct(item)}
                        className="text-crimson-600"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Dish' : 'Add New Dish'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setProductModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="product-form">
              {editingProduct ? 'Save Changes' : 'Create Dish'}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={submitProduct} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Dish Name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
            <Input
              label="Price (INR)"
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              options={categories.map((c) => ({ value: c._id, label: c.name }))}
            />
            <Input
              label="Prep Time"
              value={form.prepTime}
              onChange={(e) => setForm((f) => ({ ...f, prepTime: e.target.value }))}
            />
          </div>

          <Input
            label="Short Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />

          <div className="p-3.5 rounded-2xl border border-sand-200 bg-cream-50/70 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-espresso-700 inline-flex items-center gap-1.5">
                <ImagePlus size={14} className="text-brand-500" />
                Dish Photo (Cloudinary)
              </span>
              {form.image && (
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, image: '', imagePublicId: '' }))}
                  className="text-xs font-semibold text-crimson-600 hover:underline cursor-pointer"
                >
                  Remove Photo
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <FoodImage
                dish={{ name: form.name, image: form.image }}
                src={form.image || undefined}
                className="w-16 h-16 rounded-xl border border-sand-200 shrink-0"
              />
              <div className="flex-1 flex flex-col gap-2">
                <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-sand-300 bg-white text-xs font-semibold text-espresso-900 hover:bg-cream-100 cursor-pointer w-fit transition-colors">
                  <Upload size={14} className="text-brand-500" />
                  {uploadingImage ? 'Uploading to Cloudinary...' : 'Upload Dish Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
                <Input
                  placeholder="Or paste HTTPS image URL..."
                  value={form.image}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, image: e.target.value, imagePublicId: '' }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-sm font-medium">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isVeg}
                onChange={(e) => setForm((f) => ({ ...f, isVeg: e.target.checked }))}
                className="accent-basil-600 w-4 h-4"
              />
              Vegetarian
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
                className="accent-brand-500 w-4 h-4"
              />
              Active on Menu
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                className="accent-saffron-600 w-4 h-4"
              />
              Chef&apos;s Pick
            </label>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title="Add Category"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCategoryModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="category-form">
              Create Category
            </Button>
          </>
        }
      >
        <form id="category-form" onSubmit={submitCategory} className="flex flex-col gap-3">
          <Input
            label="Category Name"
            placeholder="e.g., Chef Specials"
            value={categoryForm.name}
            onChange={(e) => setCategoryForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Emoji Icon"
            value={categoryForm.emoji}
            onChange={(e) => setCategoryForm((f) => ({ ...f, emoji: e.target.value }))}
          />
        </form>
      </Modal>
    </div>
  );
}
