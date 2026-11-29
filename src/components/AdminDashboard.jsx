import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, Package, Image as ImageIcon, Layers, ShoppingBag, Users,
  CreditCard, AlertTriangle, Ticket, MonitorPlay, LayoutTemplate, Palette,
  Truck, Percent, Star, BarChart3, Bell, FileText, Settings, Search, Plus,
  Edit3, Trash2, Upload, CheckCircle2, XCircle, Printer, Download, Eye,
  ArrowUp, ArrowDown, GripVertical, Shield, Lock, LogOut, RefreshCw, Menu, X,
  Smartphone, Tablet, Monitor, RotateCcw, Save, Ban, Check, Sparkles
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api';

const SIDEBAR_MODULES = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Images', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'orders', label: 'Orders & Invoices', icon: ShoppingBag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments & Refunds', icon: CreditCard },
  { id: 'inventory', label: 'Inventory & Stock', icon: AlertTriangle },
  { id: 'coupons', label: 'Coupons & Offers', icon: Ticket },
  { id: 'banners', label: 'Banner Manager', icon: MonitorPlay },
  { id: 'homepage', label: 'Homepage Builder', icon: LayoutTemplate },
  { id: 'theme', label: 'Live Theme Editor', icon: Palette },
  { id: 'shipping', label: 'Shipping & Pincodes', icon: Truck },
  { id: 'tax', label: 'GST & Tax Settings', icon: Percent },
  { id: 'reviews', label: 'Reviews & Ratings', icon: Star },
  { id: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'cms', label: 'Website Pages (CMS)', icon: FileText },
  { id: 'settings', label: 'Admin & Security', icon: Settings },
];

export default function AdminDashboard() {
  // --- AUTHENTICATION & PROTECTED ADMIN ROUTE ---
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('lornex_admin_auth') === 'true'
  );
  const [loginEmail, setLoginEmail] = useState('admin@lornex.in');
  const [loginPass, setLoginPass] = useState('lornex2026');
  const [authError, setAuthError] = useState('');

  // --- NAVIGATION & GLOBAL UI ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- CORE DATABASE STATES ---
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [banners, setBanners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [config, setConfig] = useState(null);
  const [blockedPhones, setBlockedPhones] = useState([]);

  // --- PRODUCT MODAL & MULTI-IMAGE UPLOAD STATES ---
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [zoomImage, setZoomImage] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [productForm, setProductForm] = useState({
    name: '', sku: '', description: '', price: '', discountPrice: '',
    category: '', subcategory: '', sizes: '', colors: '', stock: 10,
    status: 'Active', isFeatured: false, isBestSeller: false, isNewArrival: true,
    images: [], mainImage: '', videoUrl: ''
  });

  // --- ORDER INVOICE & FILTER STATES ---
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [selectedOrderInvoice, setSelectedOrderInvoice] = useState(null);

  // --- CATEGORY, COUPON, BANNER FORMS ---
  const [catForm, setCatForm] = useState({ name: '', image: '', subcategories: '', status: 'Active' });
  const [couponForm, setCouponForm] = useState({
    code: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 499, expiryDate: '', status: 'Active'
  });
  const [bannerForm, setBannerForm] = useState({
    title: '', description: '', image: '', buttonText: 'Shop Now', buttonLink: '/products', isActive: true
  });

  // --- THEME EDITOR PREVIEW STATE ---
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // --- APPLY THEME TO ENTIRE CUSTOMER WEBSITE ---
  const applyThemeToDocument = (themeObj) => {
    if (!themeObj) return;
    const root = document.documentElement;
    root.style.setProperty('--lornex-primary', themeObj.primaryColor);
    root.style.setProperty('--lornex-secondary', themeObj.secondaryColor);
    root.style.setProperty('--lornex-bg', themeObj.backgroundColor);
    root.style.setProperty('--lornex-text', themeObj.textColor);
    root.style.setProperty('--lornex-btn', themeObj.buttonColor);
    root.style.setProperty('--lornex-radius', themeObj.borderRadius);
    root.style.fontFamily = themeObj.fontFamily;
    localStorage.setItem('lornex_site_theme', JSON.stringify(themeObj));
  };

  // --- FETCH ALL DATA FROM MONGODB ---
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, ordRes, coupRes, banRes, revRes, cfgRes] = await Promise.all([
        fetch(`${API_BASE}/admin/products`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/admin/categories`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/orders`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/admin/coupons`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/admin/banners`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/admin/reviews`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/admin/config`).then((r) => r.json()).catch(() => null),
      ]);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      setCategories(Array.isArray(catRes) ? catRes : []);
      setOrders(Array.isArray(ordRes) ? ordRes : []);
      setCoupons(Array.isArray(coupRes) ? coupRes : []);
      setBanners(Array.isArray(banRes) ? banRes : []);
      setReviews(Array.isArray(revRes) ? revRes : []);
      if (cfgRes) {
        setConfig(cfgRes);
        applyThemeToDocument(cfgRes.theme);
      }
    } catch (err) {
      notify('Error syncing with MongoDB backend', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) loadAllData();
  }, [isAuthenticated]);

  // --- ADMIN LOGIN HANDLER ---
  const handleAdminLogin = (e) => {
    e.preventDefault();
    const savedPass = localStorage.getItem('lornex_admin_pass') || 'lornex2026';
    if (loginEmail === 'admin@lornex.in' && loginPass === savedPass) {
      localStorage.setItem('lornex_admin_auth', 'true');
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Invalid Admin Credentials (Default: admin@lornex.in / lornex2026)');
    }
  };

  // --- DIRECT DEVICE IMAGE / VIDEO UPLOAD HANDLER ---
  const handleDeviceFileUpload = async (fileList, target = 'product') => {
    if (!fileList || fileList.length === 0) return;
    const formData = new FormData();
    Array.from(fileList).forEach((file) => formData.append('files', file));

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/admin/upload`, { method: 'POST', body: formData });
      const data = await res.json();
      if (data.urls) {
        if (target === 'product') {
          setProductForm((prev) => {
            const combined = [...prev.images, ...data.urls];
            return { ...prev, images: combined, mainImage: prev.mainImage || combined[0] };
          });
        } else if (target === 'video') {
          setProductForm((prev) => ({ ...prev, videoUrl: data.urls[0] }));
        } else if (target === 'category') {
          setCatForm((prev) => ({ ...prev, image: data.urls[0] }));
        } else if (target === 'banner') {
          setBannerForm((prev) => ({ ...prev, image: data.urls[0] }));
        }
        notify('Uploaded directly from device!');
      }
    } catch (err) {
      notify('File upload failed. Check server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // --- SAVE PRODUCT (ADD / EDIT) ---
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      discountPrice: Number(productForm.discountPrice || 0),
      stock: Number(productForm.stock),
      sizes: typeof productForm.sizes === 'string' ? productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean) : productForm.sizes,
      colors: typeof productForm.colors === 'string' ? productForm.colors.split(',').map((c) => c.trim()).filter(Boolean) : productForm.colors,
      mainImage: productForm.mainImage || productForm.images[0] || ''
    };

    const url = editingProduct ? `${API_BASE}/admin/products/${editingProduct._id}` : `${API_BASE}/admin/products`;
    const method = editingProduct ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      notify(editingProduct ? 'Product Updated!' : 'New Product Added!');
      setProductModalOpen(false);
      setEditingProduct(null);
      loadAllData();
    } else {
      notify('Failed to save product (Check unique SKU)', 'error');
    }
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '', sku: `LRX-${Math.floor(1000 + Math.random() * 9000)}`, description: '',
      price: '', discountPrice: '', category: categories[0]?.name || 'Watches',
      subcategory: '', sizes: 'Free Size', colors: 'Black, Silver', stock: 15,
      status: 'Active', isFeatured: false, isBestSeller: false, isNewArrival: true,
      images: [], mainImage: '', videoUrl: ''
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      ...prod,
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : '',
      colors: Array.isArray(prod.colors) ? prod.colors.join(', ') : '',
    });
    setProductModalOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    await fetch(`${API_BASE}/admin/products/${id}`, { method: 'DELETE' });
    notify('Product deleted');
    loadAllData();
  };

  const handleBulkDeleteProducts = async () => {
    if (!selectedProductIds.length || !window.confirm(`Delete ${selectedProductIds.length} selected products?`)) return;
    await fetch(`${API_BASE}/admin/products/bulk-delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selectedProductIds })
    });
    setSelectedProductIds([]);
    notify('Bulk products deleted');
    loadAllData();
  };

  // --- REORDER PRODUCT IMAGES ---
  const moveProductImage = (index, direction) => {
    const newImgs = [...productForm.images];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= newImgs.length) return;
    [newImgs[index], newImgs[targetIdx]] = [newImgs[targetIdx], newImgs[index]];
    setProductForm({ ...productForm, images: newImgs });
  };

  // --- ORDER STATUS UPDATE ---
  const handleUpdateOrderStatus = async (orderId, status) => {
    const res = await fetch(`${API_BASE}/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      notify(`Order marked as ${status}`);
    }
  };

  // --- SAVE CONFIG (THEME, HOMEPAGE, SHIPPING, TAX, CMS) ---
  const handleSaveConfig = async (updatedFields, message = 'Settings saved to MongoDB!') => {
    const newConfig = { ...config, ...updatedFields };
    setConfig(newConfig);
    if (updatedFields.theme) applyThemeToDocument(updatedFields.theme);

    await fetch(`${API_BASE}/admin/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedFields)
    });
    notify(message);
  };

  // --- DERIVED METRICS & CUSTOMERS ---
  const metrics = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const uniqueCustomersMap = new Map();
    orders.forEach((o) => {
      if (!uniqueCustomersMap.has(o.phone)) {
        uniqueCustomersMap.set(o.phone, {
          name: o.customerName,
          phone: o.phone,
          address: o.address,
          totalOrders: 1,
          totalSpent: o.totalAmount || 0,
        });
      } else {
        const existing = uniqueCustomersMap.get(o.phone);
        existing.totalOrders += 1;
        existing.totalSpent += o.totalAmount || 0;
      }
    });
    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalCustomers: uniqueCustomersMap.size,
      totalRevenue,
      pendingOrders,
      completedOrders,
      customersList: Array.from(uniqueCustomersMap.values()),
    };
  }, [products, orders]);

  // --- EXPORT CSV / EXCEL ---
  const exportOrdersCSV = () => {
    const headers = ['OrderID,Customer,Phone,Amount,Status,Date'];
    const rows = orders.map(
      (o) => `LRX-${o._id.slice(-6).toUpperCase()},"${o.customerName}",${o.phone},${o.totalAmount},${o.status},${new Date(o.createdAt).toLocaleDateString()}`
    );
    const blob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `LORNEX_Sales_Report_${Date.now()}.csv`;
    link.click();
    notify('Excel/CSV Report Downloaded!');
  };

  // ============================================================================
  // PROTECTED ADMIN LOGIN VIEW
  // ============================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050914] flex items-center justify-center p-4 text-white">
        <form
          onSubmit={handleAdminLogin}
          className="w-full max-w-md p-8 rounded-3xl bg-[#080d1a] border-2 border-cyan-400/50 shadow-[0_0_50px_rgba(34,211,238,0.2)] space-y-6"
        >
          <div className="text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-slate-950 font-black text-2xl">
              L
            </div>
            <h1 className="mt-4 text-2xl font-black tracking-tight">LORNEX ADMIN CONTROL</h1>
            <p className="text-sm text-cyan-300 font-semibold">Protected Store Management Portal</p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-500 text-red-200 text-xs font-bold">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">Admin Email</label>
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700 focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">Password</label>
            <input
              type="password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700 focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-slate-950 font-black uppercase tracking-wider cursor-pointer hover:brightness-110"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  // ============================================================================
  // MAIN ADMIN PANEL LAYOUT
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#050914] text-white flex flex-col lg:flex-row antialiased">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-2xl font-bold text-sm shadow-2xl border flex items-center gap-2.5 ${
            toast.type === 'error'
              ? 'bg-red-950 border-red-500 text-red-200'
              : 'bg-[#081526] border-cyan-400 text-cyan-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* SIDEBAR NAVIGATION */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#060b16] border-r border-slate-800/90 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 text-slate-950 font-black flex items-center justify-center text-lg">
              L
            </span>
            <div>
              <span className="font-black text-lg tracking-wider block leading-none">LORNEX</span>
              <span className="text-[11px] font-bold text-cyan-400">ENTERPRISE ADMIN</span>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {SIDEBAR_MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => {
                  setActiveTab(mod.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-cyan-400/20 to-purple-600/20 text-cyan-300 border border-cyan-400/40'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-cyan-400' : ''}`} />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={() => {
              localStorage.removeItem('lornex_admin_auth');
              setIsAuthenticated(false);
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER WITH GLOBAL SEARCH */}
        <header className="sticky top-0 z-30 bg-[#060b16]/95 border-b border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative w-64 sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Global search products, orders, customers..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#04070f] border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadAllData}
              title="Sync Database"
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={openAddProductModal}
              className="px-4 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer hover:brightness-110"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        {/* WORKSPACE */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto space-y-6">
          {/* ==============================================================
              1. DASHBOARD OVERVIEW
          ============================================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black">Store Overview</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[
                  { label: 'Total Revenue', val: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`, color: 'text-emerald-400' },
                  { label: 'Total Orders', val: metrics.totalOrders, color: 'text-cyan-400' },
                  { label: 'Total Products', val: metrics.totalProducts, color: 'text-purple-400' },
                  { label: 'Total Customers', val: metrics.totalCustomers, color: 'text-blue-400' },
                  { label: 'Pending Orders', val: metrics.pendingOrders, color: 'text-amber-400' },
                  { label: 'Completed Orders', val: metrics.completedOrders, color: 'text-emerald-300' },
                ].map((stat, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-[#080d1a] border border-slate-800">
                    <span className="text-xs font-bold text-slate-400 uppercase">{stat.label}</span>
                    <div className={`mt-2 text-3xl font-black ${stat.color}`}>{stat.val}</div>
                  </div>
                ))}
              </div>

              {/* Sales Overview Chart Bar & Recent Orders */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 p-6 rounded-2xl bg-[#080d1a] border border-slate-800">
                  <h3 className="text-lg font-black mb-4">Weekly Sales Pulse</h3>
                  <div className="flex items-end justify-between h-44 gap-2 pt-4">
                    {[45, 70, 55, 90, 65, 100, 85].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div
                          style={{ height: `${h}%` }}
                          className="w-full rounded-t-lg bg-gradient-to-t from-purple-600 to-cyan-400"
                        />
                        <span className="text-xs text-slate-400 font-bold">
                          {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 p-6 rounded-2xl bg-[#080d1a] border border-slate-800">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-black">Recent Orders</h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-bold text-cyan-400 hover:underline cursor-pointer"
                    >
                      View All Orders →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((ord) => (
                      <div
                        key={ord._id}
                        className="p-3.5 rounded-xl bg-[#04070f] border border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-black text-cyan-300 text-sm">
                            LRX-{ord._id.slice(-6).toUpperCase()}
                          </span>
                          <span className="mx-2 text-slate-600">•</span>
                          <span className="font-bold text-sm">{ord.customerName}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-emerald-400 text-sm">
                            ₹{ord.totalAmount?.toLocaleString('en-IN')}
                          </span>
                          <span className="px-2.5 py-1 rounded-md bg-slate-800 text-xs font-bold">
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {orders.length === 0 && <p className="text-sm text-slate-400">No orders placed yet.</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              2 & 3. PRODUCT & DIRECT DEVICE IMAGE MANAGEMENT
          ============================================================== */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black">Products & Media Gallery ({products.length})</h2>
                  <p className="text-sm text-slate-400">Upload images directly from your device, manage variants & badges</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="h-10 px-3 rounded-xl bg-[#080d1a] border border-slate-700 text-sm font-bold"
                  >
                    <option value="ALL">All Categories</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>

                  {selectedProductIds.length > 0 && (
                    <button
                      onClick={handleBulkDeleteProducts}
                      className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-bold cursor-pointer"
                    >
                      Delete Selected ({selectedProductIds.length})
                    </button>
                  )}

                  <button
                    onClick={openAddProductModal}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-slate-950 font-black text-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add New Product
                  </button>
                </div>
              </div>

              {/* Products Table */}
              <div className="rounded-2xl bg-[#080d1a] border border-slate-800 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <th className="p-4">
                        <input
                          type="checkbox"
                          onChange={(e) =>
                            setSelectedProductIds(e.target.checked ? products.map((p) => p._id) : [])
                          }
                        />
                      </th>
                      <th className="p-4">Product</th>
                      <th className="p-4">SKU & Category</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Badges</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {products
                      .filter((p) => (categoryFilter === 'ALL' ? true : p.category === categoryFilter))
                      .filter((p) => p.name.toLowerCase().includes(globalSearch.toLowerCase()))
                      .map((prod) => (
                        <tr key={prod._id} className="hover:bg-slate-900/50">
                          <td className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedProductIds.includes(prod._id)}
                              onChange={(e) =>
                                setSelectedProductIds((prev) =>
                                  e.target.checked ? [...prev, prod._id] : prev.filter((id) => id !== prod._id)
                                )
                              }
                            />
                          </td>
                          <td className="p-4 flex items-center gap-3">
                            <img
                              src={prod.mainImage || prod.images?.[0] || 'https://via.placeholder.com/60'}
                              alt={prod.name}
                              onClick={() => setZoomImage(prod.mainImage || prod.images?.[0])}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-700 cursor-zoom-in"
                            />
                            <div>
                              <div className="font-bold text-white">{prod.name}</div>
                              <div className="text-xs text-slate-400">{prod.images?.length || 0} images</div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-xs font-bold text-cyan-300">{prod.sku}</div>
                            <div className="text-xs text-slate-400">{prod.category}</div>
                          </td>
                          <td className="p-4">
                            <div className="font-black text-emerald-400">
                              ₹{(prod.discountPrice || prod.price).toLocaleString('en-IN')}
                            </div>
                            {prod.discountPrice > 0 && (
                              <div className="text-xs line-through text-slate-500">₹{prod.price}</div>
                            )}
                          </td>
                          <td className="p-4 font-bold">
                            <span className={prod.stock <= 5 ? 'text-red-400' : 'text-white'}>
                              {prod.stock} units
                            </span>
                          </td>
                          <td className="p-4 space-x-1">
                            {prod.isFeatured && <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">Featured</span>}
                            {prod.isBestSeller && <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">Best Seller</span>}
                            {prod.isNewArrival && <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-bold">New</span>}
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                prod.status === 'Active'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-slate-700 text-slate-300'
                              }`}
                            >
                              {prod.status}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              onClick={() => openEditProductModal(prod)}
                              className="p-2 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod._id)}
                              className="p-2 rounded-lg bg-slate-800 hover:bg-red-500/20 text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==============================================================
              4. CATEGORY MANAGEMENT
          ============================================================== */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch(`${API_BASE}/admin/categories`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      ...catForm,
                      subcategories: catForm.subcategories.split(',').map((s) => s.trim()).filter(Boolean)
                    })
                  });
                  setCatForm({ name: '', image: '', subcategories: '', status: 'Active' });
                  notify('Category Saved!');
                  loadAllData();
                }}
                className="lg:col-span-4 p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4 h-fit"
              >
                <h3 className="text-xl font-black">Add Category</h3>
                <input
                  type="text"
                  placeholder="Category Name (e.g., Smart Watches)"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
                <input
                  type="text"
                  placeholder="Subcategories (comma separated)"
                  value={catForm.subcategories}
                  onChange={(e) => setCatForm({ ...catForm, subcategories: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
                <label className="block p-3 rounded-xl border border-dashed border-cyan-400/50 text-center cursor-pointer text-sm text-cyan-300 font-bold">
                  <Upload className="w-4 h-4 inline mr-2" />
                  Upload Category Image from Device
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleDeviceFileUpload(e.target.files, 'category')}
                  />
                </label>
                {catForm.image && <img src={catForm.image} alt="Preview" className="w-20 h-20 rounded-xl object-cover" />}
                <button type="submit" className="w-full py-3 rounded-xl bg-cyan-400 text-slate-950 font-black cursor-pointer">
                  Save Category
                </button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div key={cat._id} className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={cat.image || 'https://via.placeholder.com/50'} alt={cat.name} className="w-14 h-14 rounded-xl object-cover" />
                      <div>
                        <h4 className="font-black text-white">{cat.name}</h4>
                        <p className="text-xs text-slate-400">{cat.subcategories?.join(', ') || 'No subcategories'}</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch(`${API_BASE}/admin/categories/${cat._id}`, { method: 'DELETE' });
                        loadAllData();
                      }}
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              5. ORDER MANAGEMENT & INVOICE PRINTING
          ============================================================== */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-black">Customer Orders ({orders.length})</h2>
                <div className="flex flex-wrap gap-2">
                  {['ALL', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                        orderStatusFilter === st
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-[#080d1a] border border-slate-800 text-slate-300'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#080d1a] border border-slate-800 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Products</th>
                      <th className="p-4">Total</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {orders
                      .filter((o) => (orderStatusFilter === 'ALL' ? true : o.status === orderStatusFilter))
                      .filter((o) =>
                        o.customerName?.toLowerCase().includes(globalSearch.toLowerCase()) ||
                        o._id?.toLowerCase().includes(globalSearch.toLowerCase())
                      )
                      .map((ord) => (
                        <tr key={ord._id} className="hover:bg-slate-900/50">
                          <td className="p-4 font-black text-cyan-300">LRX-{ord._id.slice(-6).toUpperCase()}</td>
                          <td className="p-4">
                            <div className="font-bold">{ord.customerName}</div>
                            <div className="text-xs text-slate-400">+91 {ord.phone}</div>
                            <div className="text-xs text-slate-500 max-w-xs truncate">{ord.address}</div>
                          </td>
                          <td className="p-4 text-xs space-y-1">
                            {ord.items?.map((item, idx) => (
                              <div key={idx}>{item.name} × {item.quantity}</div>
                            ))}
                          </td>
                          <td className="p-4 font-black text-emerald-400">₹{ord.totalAmount?.toLocaleString('en-IN')}</td>
                          <td className="p-4">
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                              className="px-3 py-1.5 rounded-lg bg-[#04070f] border border-slate-700 text-xs font-bold"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => setSelectedOrderInvoice(ord)}
                              className="px-3 py-1.5 rounded-lg bg-cyan-400/15 text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" /> Invoice
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==============================================================
              6. CUSTOMER MANAGEMENT
          ============================================================== */}
          {activeTab === 'customers' && (
            <div className="rounded-2xl bg-[#080d1a] border border-slate-800 p-6">
              <h2 className="text-2xl font-black mb-4">Registered & Ordering Customers ({metrics.customersList.length})</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase">
                      <th className="p-3">Customer Name</th>
                      <th className="p-3">Phone</th>
                      <th className="p-3">Address</th>
                      <th className="p-3">Orders</th>
                      <th className="p-3">Total Spent</th>
                      <th className="p-3">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {metrics.customersList.map((cust, i) => {
                      const isBlocked = blockedPhones.includes(cust.phone);
                      return (
                        <tr key={i}>
                          <td className="p-3 font-bold">{cust.name}</td>
                          <td className="p-3 text-cyan-300">+91 {cust.phone}</td>
                          <td className="p-3 text-slate-400 max-w-xs truncate">{cust.address}</td>
                          <td className="p-3 font-bold">{cust.totalOrders}</td>
                          <td className="p-3 font-black text-emerald-400">₹{cust.totalSpent.toLocaleString('en-IN')}</td>
                          <td className="p-3">
                            <button
                              onClick={() =>
                                setBlockedPhones((prev) =>
                                  isBlocked ? prev.filter((p) => p !== cust.phone) : [...prev, cust.phone]
                                )
                              }
                              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                isBlocked ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/20 text-emerald-300'
                              }`}
                            >
                              {isBlocked ? 'Blocked (Unblock)' : 'Active (Block)'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==============================================================
              7. PAYMENT & REFUND MANAGEMENT
          ============================================================== */}
          {activeTab === 'payments' && (
            <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Payments & Refunds Ledger</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase">
                      <th className="p-3">Order Ref</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {orders.map((o) => (
                      <tr key={o._id}>
                        <td className="p-3 font-bold text-cyan-300">LRX-{o._id.slice(-6).toUpperCase()}</td>
                        <td className="p-3">{o.customerName}</td>
                        <td className="p-3 font-black">₹{o.totalAmount?.toLocaleString('en-IN')}</td>
                        <td className="p-3">
                          <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                            {o.status === 'Cancelled' ? 'Refunded' : 'Captured'}
                          </span>
                        </td>
                        <td className="p-3">
                          {o.status !== 'Cancelled' && (
                            <button
                              onClick={() => handleUpdateOrderStatus(o._id, 'Cancelled')}
                              className="px-3 py-1 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold cursor-pointer"
                            >
                              Issue Refund
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==============================================================
              8. INVENTORY & LOW STOCK ALERTS
          ============================================================== */}
          {activeTab === 'inventory' && (
            <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Inventory & Low Stock Alerts</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {products.map((p) => (
                  <div key={p._id} className="p-4 rounded-xl bg-[#04070f] border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold">{p.name}</div>
                      <div className={`text-xs font-bold ${p.stock <= 5 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {p.stock === 0 ? 'OUT OF STOCK' : p.stock <= 5 ? `LOW STOCK (${p.stock} left)` : `In Stock: ${p.stock}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={p.stock}
                        onBlur={async (e) => {
                          await fetch(`${API_BASE}/admin/products/${p._id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ stock: Number(e.target.value) })
                          });
                          notify('Stock updated!');
                          loadAllData();
                        }}
                        className="w-20 h-9 px-2 rounded-lg bg-[#080d1a] border border-slate-700 text-center font-bold"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              9. COUPON & DISCOUNT MANAGEMENT
          ============================================================== */}
          {activeTab === 'coupons' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch(`${API_BASE}/admin/coupons`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(couponForm)
                  });
                  notify('Coupon Created!');
                  loadAllData();
                }}
                className="lg:col-span-4 p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4 h-fit"
              >
                <h3 className="text-xl font-black">Create Promo Coupon</h3>
                <input
                  type="text"
                  placeholder="Coupon Code (e.g., LORNEX20)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700 font-bold"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                    className="h-11 px-3 rounded-xl bg-[#04070f] border border-slate-700"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Discount Value"
                    value={couponForm.discountValue}
                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })}
                    className="h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                    required
                  />
                </div>
                <input
                  type="number"
                  placeholder="Min Order Amount (₹)"
                  value={couponForm.minOrderAmount}
                  onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
                <input
                  type="date"
                  value={couponForm.expiryDate}
                  onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
                <button type="submit" className="w-full py-3 rounded-xl bg-cyan-400 text-slate-950 font-black cursor-pointer">
                  Save Coupon
                </button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coupons.map((cp) => (
                  <div key={cp._id} className="p-5 rounded-2xl bg-[#080d1a] border border-cyan-400/30 flex justify-between items-center">
                    <div>
                      <span className="px-3 py-1 rounded-lg bg-cyan-400/20 text-cyan-300 font-black text-sm">{cp.code}</span>
                      <div className="mt-2 font-bold">
                        {cp.discountType === 'percentage' ? `${cp.discountValue}% OFF` : `₹${cp.discountValue} OFF`}
                      </div>
                      <div className="text-xs text-slate-400">Min Order: ₹{cp.minOrderAmount}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch(`${API_BASE}/admin/coupons/${cp._id}`, { method: 'DELETE' });
                        loadAllData();
                      }}
                      className="p-2 text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              10. BANNER MANAGEMENT
          ============================================================== */}
          {activeTab === 'banners' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await fetch(`${API_BASE}/admin/banners`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bannerForm)
                  });
                  setBannerForm({ title: '', description: '', image: '', buttonText: 'Shop Now', buttonLink: '/products', isActive: true });
                  notify('Banner Published!');
                  loadAllData();
                }}
                className="lg:col-span-4 p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4 h-fit"
              >
                <h3 className="text-xl font-black">Create Hero Banner</h3>
                <input
                  type="text"
                  placeholder="Banner Title"
                  value={bannerForm.title}
                  onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
                <input
                  type="text"
                  placeholder="Banner Subtitle / Description"
                  value={bannerForm.description}
                  onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
                <label className="block p-3 rounded-xl border border-dashed border-cyan-400 text-center cursor-pointer text-sm text-cyan-300 font-bold">
                  <Upload className="w-4 h-4 inline mr-2" /> Upload Banner from Device
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleDeviceFileUpload(e.target.files, 'banner')} />
                </label>
                {bannerForm.image && <img src={bannerForm.image} alt="Banner" className="w-full h-28 object-cover rounded-xl" />}
                <button type="submit" className="w-full py-3 rounded-xl bg-cyan-400 text-slate-950 font-black cursor-pointer">
                  Save Banner
                </button>
              </form>

              <div className="lg:col-span-8 space-y-4">
                {banners.map((b) => (
                  <div key={b._id} className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img src={b.image} alt={b.title} className="w-28 h-16 rounded-xl object-cover" />
                      <div>
                        <h4 className="font-black">{b.title}</h4>
                        <p className="text-xs text-slate-400">{b.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch(`${API_BASE}/admin/banners/${b._id}`, { method: 'DELETE' });
                        loadAllData();
                      }}
                      className="p-2 text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              11. HOMEPAGE SECTION BUILDER & REORDERING
          ============================================================== */}
          {activeTab === 'homepage' && config && (
            <div className="max-w-3xl p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Homepage Layout & Section Order</h2>
              <div className="space-y-2.5">
                {config.homepageSections.map((sec, idx) => (
                  <div key={sec.id} className="p-4 rounded-xl bg-[#04070f] border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-4 h-4 text-slate-500" />
                      <span className="font-bold">{sec.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (idx === 0) return;
                          const arr = [...config.homepageSections];
                          [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                          handleSaveConfig({ homepageSections: arr }, 'Section order updated');
                        }}
                        className="p-1.5 rounded bg-slate-800 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (idx === config.homepageSections.length - 1) return;
                          const arr = [...config.homepageSections];
                          [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                          handleSaveConfig({ homepageSections: arr }, 'Section order updated');
                        }}
                        className="p-1.5 rounded bg-slate-800 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          const arr = config.homepageSections.map((s) =>
                            s.id === sec.id ? { ...s, enabled: !s.enabled } : s
                          );
                          handleSaveConfig({ homepageSections: arr }, 'Section visibility updated');
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          sec.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {sec.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              12. FULL WEBSITE LIVE THEME CUSTOMIZER
          ============================================================== */}
          {activeTab === 'theme' && config?.theme && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-5 p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
                <h2 className="text-xl font-black">Website Theme Customizer</h2>

                {/* Theme Presets */}
                <div className="flex gap-2">
                  {[
                    { name: 'Cyber Cyan', primaryColor: '#22d3ee', secondaryColor: '#9333ea', backgroundColor: '#080d1a', textColor: '#ffffff' },
                    { name: 'Royal Gold', primaryColor: '#f59e0b', secondaryColor: '#b45309', backgroundColor: '#09090b', textColor: '#fafafa' },
                    { name: 'Clean Light', primaryColor: '#2563eb', secondaryColor: '#0f172a', backgroundColor: '#f8fafc', textColor: '#0f172a' },
                  ].map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => setConfig({ ...config, theme: { ...config.theme, ...preset } })}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold cursor-pointer"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                  {[
                    { key: 'primaryColor', label: 'Primary Color' },
                    { key: 'secondaryColor', label: 'Secondary Color' },
                    { key: 'backgroundColor', label: 'Background Color' },
                    { key: 'textColor', label: 'Text Color' },
                    { key: 'buttonColor', label: 'Button Color' },
                    { key: 'cardTheme', label: 'Product Card Color' },
                  ].map((item) => (
                    <label key={item.key} className="p-2.5 rounded-xl bg-[#04070f] border border-slate-800 flex items-center justify-between">
                      <span>{item.label}</span>
                      <input
                        type="color"
                        value={config.theme[item.key] || '#22d3ee'}
                        onChange={(e) =>
                          setConfig({
                            ...config,
                            theme: { ...config.theme, [item.key]: e.target.value }
                          })
                        }
                        className="w-8 h-8 rounded cursor-pointer bg-transparent"
                      />
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Font Family</label>
                    <select
                      value={config.theme.fontFamily}
                      onChange={(e) => setConfig({ ...config, theme: { ...config.theme, fontFamily: e.target.value } })}
                      className="w-full h-10 px-3 rounded-xl bg-[#04070f] border border-slate-700 text-xs font-bold"
                    >
                      <option value="Inter, sans-serif">Inter Modern</option>
                      <option value="'Poppins', sans-serif">Poppins Geometric</option>
                      <option value="monospace">Tech Monospace</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Border Radius</label>
                    <select
                      value={config.theme.borderRadius}
                      onChange={(e) => setConfig({ ...config, theme: { ...config.theme, borderRadius: e.target.value } })}
                      className="w-full h-10 px-3 rounded-xl bg-[#04070f] border border-slate-700 text-xs font-bold"
                    >
                      <option value="4px">Sharp (4px)</option>
                      <option value="12px">Modern (12px)</option>
                      <option value="24px">Pill / Soft (24px)</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => handleSaveConfig({ theme: config.theme }, 'Theme Applied to Entire Website!')}
                    className="flex-1 py-3 rounded-xl bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer"
                  >
                    Apply & Save Theme
                  </button>
                  <button
                    onClick={() =>
                      handleSaveConfig(
                        {
                          theme: {
                            mode: 'dark', primaryColor: '#22d3ee', secondaryColor: '#9333ea',
                            backgroundColor: '#080d1a', textColor: '#ffffff', buttonColor: '#22d3ee',
                            cardTheme: '#0d1426', fontFamily: 'Inter, sans-serif', borderRadius: '16px'
                          }
                        },
                        'Reset to Default LORNEX Theme'
                      )
                    }
                    className="px-4 py-3 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {/* LIVE RESPONSIVE PREVIEW */}
              <div className="xl:col-span-7 p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm">Live Customer Storefront Preview</span>
                  <div className="flex gap-2">
                    {[
                      { id: 'desktop', icon: Monitor, width: 'w-full' },
                      { id: 'tablet', icon: Tablet, width: 'max-w-md mx-auto' },
                      { id: 'mobile', icon: Smartphone, width: 'max-w-xs mx-auto' },
                    ].map((dev) => {
                      const DIcon = dev.icon;
                      return (
                        <button
                          key={dev.id}
                          onClick={() => setPreviewDevice(dev.id)}
                          className={`p-2 rounded-lg cursor-pointer ${
                            previewDevice === dev.id ? 'bg-cyan-400 text-slate-950' : 'bg-slate-900 text-slate-400'
                          }`}
                        >
                          <DIcon className="w-4 h-4" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: config.theme.backgroundColor,
                    color: config.theme.textColor,
                    fontFamily: config.theme.fontFamily,
                    borderRadius: config.theme.borderRadius
                  }}
                  className={`p-6 border border-slate-700 transition-all ${
                    previewDevice === 'mobile' ? 'max-w-xs mx-auto' : previewDevice === 'tablet' ? 'max-w-md mx-auto' : 'w-full'
                  }`}
                >
                  <div className="flex justify-between items-center pb-4 border-b border-white/10">
                    <span style={{ color: config.theme.primaryColor }} className="font-black text-lg">LORNEX</span>
                    <span
                      style={{ backgroundColor: config.theme.buttonColor, borderRadius: config.theme.borderRadius }}
                      className="px-3 py-1 text-xs font-black text-slate-950"
                    >
                      Cart (2)
                    </span>
                  </div>
                  <div className="my-5">
                    <h4 className="text-xl font-black">Next-Gen Smart Watches</h4>
                    <p className="text-xs opacity-75 mt-1">Live preview of your selected colors, fonts & radius.</p>
                  </div>
                  <div
                    style={{ backgroundColor: config.theme.cardTheme, borderRadius: config.theme.borderRadius }}
                    className="p-4 border border-white/10 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sm">LORNEX Ultra Pro Watch</div>
                      <div style={{ color: config.theme.primaryColor }} className="font-black">₹2,499</div>
                    </div>
                    <button
                      style={{ backgroundColor: config.theme.buttonColor, borderRadius: config.theme.borderRadius }}
                      className="px-4 py-2 text-xs font-black text-slate-950"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              13 & 14. SHIPPING & GST / TAX MANAGEMENT
          ============================================================== */}
          {(activeTab === 'shipping' || activeTab === 'tax') && config && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
                <h3 className="text-xl font-black">Shipping & Pincode Settings</h3>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Standard Delivery Charge (₹)</label>
                  <input
                    type="number"
                    value={config.shipping.standardCharge}
                    onChange={(e) =>
                      setConfig({ ...config, shipping: { ...config.shipping, standardCharge: Number(e.target.value) } })
                    }
                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Free Shipping Minimum Order (₹)</label>
                  <input
                    type="number"
                    value={config.shipping.freeShippingThreshold}
                    onChange={(e) =>
                      setConfig({ ...config, shipping: { ...config.shipping, freeShippingThreshold: Number(e.target.value) } })
                    }
                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Serviceable Pincodes</label>
                  <textarea
                    value={config.shipping.serviceablePincodes}
                    onChange={(e) =>
                      setConfig({ ...config, shipping: { ...config.shipping, serviceablePincodes: e.target.value } })
                    }
                    className="w-full p-3 rounded-xl bg-[#04070f] border border-slate-700 text-sm"
                  />
                </div>
                <button
                  onClick={() => handleSaveConfig({ shipping: config.shipping }, 'Shipping rules saved!')}
                  className="px-6 py-3 rounded-xl bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer"
                >
                  Save Shipping Settings
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4 h-fit">
                <h3 className="text-xl font-black">GST & Tax Configuration</h3>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">GST Percentage (%)</label>
                  <input
                    type="number"
                    value={config.tax.gstPercentage}
                    onChange={(e) => setConfig({ ...config, tax: { ...config.tax, gstPercentage: Number(e.target.value) } })}
                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Company GSTIN</label>
                  <input
                    type="text"
                    value={config.tax.gstNumber}
                    onChange={(e) => setConfig({ ...config, tax: { ...config.tax, gstNumber: e.target.value } })}
                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  />
                </div>
                <button
                  onClick={() => handleSaveConfig({ tax: config.tax }, 'GST settings saved!')}
                  className="px-6 py-3 rounded-xl bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer"
                >
                  Save Tax Settings
                </button>
              </div>
            </div>
          )}

          {/* ==============================================================
              15. REVIEWS & RATINGS
          ============================================================== */}
          {activeTab === 'reviews' && (
            <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Customer Reviews & Ratings</h2>
              {reviews.length === 0 ? (
                <p className="text-slate-400 text-sm">No customer reviews submitted yet.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="p-4 rounded-xl bg-[#04070f] border border-slate-800 flex justify-between items-center">
                    <div>
                      <div className="font-bold">{rev.customerName} — ⭐ {rev.rating}/5</div>
                      <p className="text-xs text-slate-300 mt-1">{rev.comment}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={async () => {
                          await fetch(`${API_BASE}/admin/reviews/${rev._id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: 'Approved' })
                          });
                          loadAllData();
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        onClick={async () => {
                          await fetch(`${API_BASE}/admin/reviews/${rev._id}`, { method: 'DELETE' });
                          loadAllData();
                        }}
                        className="px-3 py-1 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ==============================================================
              16. REPORTS & ANALYTICS (EXPORT EXCEL / PDF)
          ============================================================== */}
          {activeTab === 'analytics' && (
            <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-black">Sales Reports & Analytics</h2>
                <div className="flex gap-3">
                  <button
                    onClick={exportOrdersCSV}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Export Excel (CSV)
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Export PDF / Print
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-[#04070f] border border-slate-800">
                  <span className="text-xs text-slate-400">Daily Avg Revenue</span>
                  <div className="text-2xl font-black text-cyan-300 mt-1">
                    ₹{Math.round(metrics.totalRevenue / 7).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#04070f] border border-slate-800">
                  <span className="text-xs text-slate-400">Monthly Projection</span>
                  <div className="text-2xl font-black text-purple-400 mt-1">
                    ₹{(metrics.totalRevenue * 4).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#04070f] border border-slate-800">
                  <span className="text-xs text-slate-400">Average Order Value</span>
                  <div className="text-2xl font-black text-emerald-400 mt-1">
                    ₹{orders.length ? Math.round(metrics.totalRevenue / orders.length).toLocaleString('en-IN') : 0}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#04070f] border border-slate-800">
                  <span className="text-xs text-slate-400">Fulfillment Rate</span>
                  <div className="text-2xl font-black text-amber-400 mt-1">
                    {orders.length ? Math.round((metrics.completedOrders / orders.length) * 100) : 100}%
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==============================================================
              17. NOTIFICATION PREFERENCES
          ============================================================== */}
          {activeTab === 'notifications' && config?.notifications && (
            <div className="max-w-2xl p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Automated Store Alerts</h2>
              {[
                { key: 'newOrder', label: 'New Order Instant Alert' },
                { key: 'paymentAlert', label: 'UPI / Card Payment Confirmation' },
                { key: 'lowStock', label: 'Low Stock Inventory Warning' },
                { key: 'customerSignup', label: 'New Customer Activity' },
              ].map((item) => (
                <div key={item.key} className="p-4 rounded-xl bg-[#04070f] border border-slate-800 flex justify-between items-center">
                  <span className="font-bold">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={config.notifications[item.key]}
                    onChange={(e) =>
                      handleSaveConfig({
                        notifications: { ...config.notifications, [item.key]: e.target.checked }
                      })
                    }
                    className="w-5 h-5 accent-cyan-400 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}

          {/* ==============================================================
              18. WEBSITE CONTENT MANAGEMENT (CMS PAGES)
          ============================================================== */}
          {activeTab === 'cms' && config?.cmsPages && (
            <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Website Pages & Policies Editor</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: 'aboutUs', label: 'About Us' },
                  { key: 'contactUs', label: 'Contact Us' },
                  { key: 'privacyPolicy', label: 'Privacy Policy' },
                  { key: 'termsConditions', label: 'Terms & Conditions' },
                  { key: 'returnPolicy', label: 'Return Policy' },
                  { key: 'shippingPolicy', label: 'Shipping Policy' },
                ].map((pg) => (
                  <div key={pg.key}>
                    <label className="block text-xs font-bold text-cyan-300 uppercase mb-1">{pg.label}</label>
                    <textarea
                      rows={3}
                      value={config.cmsPages[pg.key] || ''}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          cmsPages: { ...config.cmsPages, [pg.key]: e.target.value }
                        })
                      }
                      className="w-full p-3 rounded-xl bg-[#04070f] border border-slate-700 text-sm"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => handleSaveConfig({ cmsPages: config.cmsPages }, 'Website Pages Published!')}
                className="px-6 py-3 rounded-xl bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                Save All Website Pages
              </button>
            </div>
          )}

          {/* ==============================================================
              19. ADMIN SETTINGS, PASSWORD & ACTIVITY LOGS
          ============================================================== */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const newPass = e.target.newPass.value;
                  if (newPass.length >= 6) {
                    localStorage.setItem('lornex_admin_pass', newPass);
                    notify('Admin Password Updated!');
                    e.target.reset();
                  }
                }}
                className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4 h-fit"
              >
                <h3 className="text-xl font-black">Admin Security & Password</h3>
                <div className="p-3 rounded-xl bg-[#04070f] border border-slate-800 text-sm">
                  <div><strong>Role:</strong> Super Admin (Full Access)</div>
                  <div className="text-slate-400">Email: admin@lornex.in</div>
                </div>
                <input
                  name="newPass"
                  type="password"
                  placeholder="Enter New Admin Password (min 6 chars)"
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
                <button type="submit" className="px-6 py-3 rounded-xl bg-cyan-400 text-slate-950 font-black text-sm cursor-pointer">
                  Update Password
                </button>
              </form>

              <div className="p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-3">
                <h3 className="text-xl font-black">Recent Admin Activity Logs</h3>
                <div className="max-h-72 overflow-y-auto space-y-2 text-xs">
                  {(config?.activityLogs || []).slice().reverse().map((log, i) => (
                    <div key={i} className="p-3 rounded-xl bg-[#04070f] border border-slate-800 flex justify-between">
                      <span className="font-bold text-slate-200">{log.action}</span>
                      <span className="text-slate-500">{new Date(log.time).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ====================================================================
          MODAL: ADD / EDIT PRODUCT + MULTI-IMAGE DRAG & DROP DEVICE UPLOAD
      ==================================================================== */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#080d1a] border-2 border-cyan-400/60 p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-2xl font-black">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button type="button" onClick={() => setProductModalOpen(false)} className="p-2 rounded-full bg-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* DIRECT DEVICE UPLOAD & DRAG-DROP ZONE */}
            <div className="p-5 rounded-2xl bg-[#04070f] border-2 border-dashed border-cyan-400/60 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-black text-cyan-300">Product Photos & Video (Direct Device Upload)</h4>
                  <p className="text-xs text-slate-400">Select multiple photos from gallery/computer, reorder, or set main image</p>
                </div>
                <div className="flex gap-2">
                  <label className="px-4 py-2.5 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-4 h-4" /> Upload Photos
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleDeviceFileUpload(e.target.files, 'product')}
                    />
                  </label>
                  <label className="px-4 py-2.5 rounded-xl bg-purple-600 text-white font-black text-xs cursor-pointer flex items-center gap-1.5">
                    <MonitorPlay className="w-4 h-4" /> Upload Video
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => handleDeviceFileUpload(e.target.files, 'video')}
                    />
                  </label>
                </div>
              </div>

              {/* Optional Image URL Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Or paste external image URL here..."
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl bg-[#080d1a] border border-slate-700 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!imageUrlInput.trim()) return;
                    setProductForm((prev) => ({
                      ...prev,
                      images: [...prev.images, imageUrlInput.trim()],
                      mainImage: prev.mainImage || imageUrlInput.trim()
                    }));
                    setImageUrlInput('');
                  }}
                  className="px-4 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
                >
                  Add URL
                </button>
              </div>

              {/* IMAGE GALLERY PREVIEW, MAIN SELECT, REORDER & DELETE */}
              {productForm.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {productForm.images.map((imgUrl, idx) => {
                    const isMain = productForm.mainImage === imgUrl;
                    return (
                      <div
                        key={idx}
                        className={`relative rounded-xl overflow-hidden border-2 ${
                          isMain ? 'border-cyan-400' : 'border-slate-800'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt="Preview"
                          onClick={() => setZoomImage(imgUrl)}
                          className="w-full h-28 object-cover cursor-zoom-in"
                        />
                        <div className="p-1.5 bg-slate-950/90 flex items-center justify-between text-[10px]">
                          <button
                            type="button"
                            onClick={() => setProductForm({ ...productForm, mainImage: imgUrl })}
                            className={`px-1.5 py-0.5 rounded font-bold cursor-pointer ${
                              isMain ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {isMain ? 'Main ★' : 'Set Main'}
                          </button>
                          <div className="flex gap-1">
                            <button type="button" onClick={() => moveProductImage(idx, -1)} className="p-1 bg-slate-800 rounded">←</button>
                            <button type="button" onClick={() => moveProductImage(idx, 1)} className="p-1 bg-slate-800 rounded">→</button>
                            <button
                              type="button"
                              onClick={() =>
                                setProductForm({
                                  ...productForm,
                                  images: productForm.images.filter((_, i) => i !== idx)
                                })
                              }
                              className="p-1 bg-red-600/30 text-red-300 rounded"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* PRODUCT DETAILS FORM */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Product Name *</label>
                <input
                  type="text"
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Product SKU *</label>
                <input
                  type="text"
                  value={productForm.sku}
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Regular Price (₹) *</label>
                <input
                  type="number"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Discount Offer Price (₹)</label>
                <input
                  type="number"
                  value={productForm.discountPrice}
                  onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Category *</label>
                <input
                  type="text"
                  list="cat-options"
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
                <datalist id="cat-options">
                  {categories.map((c) => <option key={c._id} value={c.name} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Subcategory</label>
                <input
                  type="text"
                  value={productForm.subcategory}
                  onChange={(e) => setProductForm({ ...productForm, subcategory: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Sizes (comma separated)</label>
                <input
                  type="text"
                  placeholder="40mm, 44mm, Free Size"
                  value={productForm.sizes}
                  onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Colors (comma separated)</label>
                <input
                  type="text"
                  placeholder="Titanium Black, Silver, Midnight Blue"
                  value={productForm.colors}
                  onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Stock Quantity *</label>
                <input
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Product Status</label>
                <select
                  value={productForm.status}
                  onChange={(e) => setProductForm({ ...productForm, status: e.target.value })}
                  className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Product Description</label>
              <textarea
                rows={3}
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#04070f] border border-slate-700 text-sm"
              />
            </div>

            {/* PRODUCT HIGHLIGHTS */}
            <div className="flex flex-wrap gap-6 text-sm font-bold">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isFeatured}
                  onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
                  className="w-4 h-4 accent-cyan-400"
                />
                Featured Product
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isBestSeller}
                  onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
                  className="w-4 h-4 accent-cyan-400"
                />
                Best Seller
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={productForm.isNewArrival}
                  onChange={(e) => setProductForm({ ...productForm, isNewArrival: e.target.checked })}
                  className="w-4 h-4 accent-cyan-400"
                />
                New Arrival
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-6 py-3 rounded-xl bg-slate-800 font-bold text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-600 text-slate-950 font-black text-sm cursor-pointer"
              >
                {editingProduct ? 'Save Changes' : 'Publish Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ====================================================================
          MODAL: PRINTABLE / DOWNLOADABLE CUSTOMER INVOICE
      ==================================================================== */}
      {selectedOrderInvoice && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white text-slate-950 p-8 space-y-5">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h3 className="text-2xl font-black tracking-tight">LORNEX TAX INVOICE</h3>
                <p className="text-xs text-slate-500">GSTIN: {config?.tax?.gstNumber || '32AABCL1234F1Z5'}</p>
              </div>
              <span className="px-3 py-1 rounded bg-slate-900 text-white text-xs font-black">
                LRX-{selectedOrderInvoice._id.slice(-6).toUpperCase()}
              </span>
            </div>

            <div className="text-sm space-y-1">
              <div><strong>Billed To:</strong> {selectedOrderInvoice.customerName}</div>
              <div><strong>Phone:</strong> +91 {selectedOrderInvoice.phone}</div>
              <div><strong>Address:</strong> {selectedOrderInvoice.address}</div>
              <div><strong>Date:</strong> {new Date(selectedOrderInvoice.createdAt).toLocaleString()}</div>
            </div>

            <table className="w-full text-left text-sm border-t border-b">
              <thead>
                <tr className="border-b text-xs text-slate-500">
                  <th className="py-2">Item</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrderInvoice.items?.map((it, i) => (
                  <tr key={i} className="border-b">
                    <td className="py-2 font-semibold">{it.name}</td>
                    <td className="py-2">{it.quantity}</td>
                    <td className="py-2 text-right font-bold">₹{(it.price * it.quantity).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between items-center text-lg font-black">
              <span>Grand Total (Incl. GST)</span>
              <span>₹{selectedOrderInvoice.totalAmount?.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedOrderInvoice(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 font-bold text-sm cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-slate-950 text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          IMAGE ZOOM LIGHTBOX MODAL
      ==================================================================== */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <img src={zoomImage} alt="Zoomed" className="max-w-full max-h-[90vh] rounded-2xl border border-cyan-400/50" />
        </div>
      )}
    </div>
  );
}