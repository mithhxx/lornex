import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, Package, Layers, ShoppingBag, Users,
  CreditCard, AlertTriangle, Ticket, MonitorPlay, LayoutTemplate, Palette,
  Truck, Percent, Star, BarChart3, Bell, FileText, Settings, Search, Plus,
  Edit3, Trash2, Upload, Printer, Download,
  ArrowUp, ArrowDown, GripVertical, LogOut, RefreshCw, Menu, X,
  Smartphone, Tablet, Monitor, Sparkles, Gift, HelpCircle, Send
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || 'https://lorn-m6c2.onrender.com';

const SIDEBAR_MODULES = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Images', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'orders', label: 'Orders & Invoices', icon: ShoppingBag },
  { id: 'customers', label: 'Customers & Users', icon: Users },
  { id: 'payments', label: 'Payments & Refunds', icon: CreditCard },
  { id: 'inventory', label: 'Inventory & Stock', icon: AlertTriangle },
  { id: 'coupons', label: 'Coupons & Offers', icon: Ticket },
  { id: 'giftcards', label: 'Gift Cards', icon: Gift },
  { id: 'support', label: 'Support Tickets', icon: HelpCircle },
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
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('lornex_admin_auth') === 'true'
  );
  const [loginEmail, setLoginEmail] = useState('admin@lornex.in');
  const [loginPass, setLoginPass] = useState('lornex2026');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [giftCards, setGiftCards] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [banners, setBanners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [config, setConfig] = useState(null);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [zoomImage, setZoomImage] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [productForm, setProductForm] = useState({
    name: '', brand: 'Lornex', sku: '', description: '', price: '', discountPrice: '',
    category: '', subcategory: '', sizes: '', colors: '', stock: 10,
    status: 'Active', isFeatured: false, isBestSeller: false, isNewArrival: true,
    images: [], mainImage: '', videoUrl: ''
  });

  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [selectedOrderInvoice, setSelectedOrderInvoice] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', image: '', subcategories: '', status: 'Active' });
  const [couponForm, setCouponForm] = useState({
    code: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 499, expiryDate: '', status: 'Active'
  });
  const [giftCardForm, setGiftCardForm] = useState({
    code: '', initialAmount: 500, recipientEmail: '', expiryDate: ''
  });
  const [bannerForm, setBannerForm] = useState({
    title: '', description: '', image: '', buttonText: 'Shop Now', buttonLink: '/products', isActive: true
  });
  const [ticketReplies, setTicketReplies] = useState({});
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const notify = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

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

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, ordRes, userRes, coupRes, giftRes, supRes, banRes, revRes, cfgRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/products`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/categories`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/orders`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/users`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/coupons`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/giftcards`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/support`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/banners`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/reviews`).then((r) => r.json()).catch(() => []),
        fetch(`${API_BASE}/api/admin/config`).then((r) => r.json()).catch(() => null),
      ]);
      setProducts(Array.isArray(prodRes) ? prodRes : []);
      setCategories(Array.isArray(catRes) ? catRes : []);
      setOrders(Array.isArray(ordRes) ? ordRes : []);
      setRegisteredUsers(Array.isArray(userRes) ? userRes : []);
      setCoupons(Array.isArray(coupRes) ? coupRes : []);
      setGiftCards(Array.isArray(giftRes) ? giftRes : []);
      setSupportTickets(Array.isArray(supRes) ? supRes : []);
      setBanners(Array.isArray(banRes) ? banRes : []);
      setReviews(Array.isArray(revRes) ? revRes : []);
      if (cfgRes) {
        setConfig(cfgRes);
        applyThemeToDocument(cfgRes.theme);
      }
    } catch {
      notify('Error syncing with MongoDB backend', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) loadAllData();
  }, [isAuthenticated]);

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

  const handleDeviceFileUpload = async (fileList, target = 'product') => {
    if (!fileList || fileList.length === 0) return;
    const formData = new FormData();
    Array.from(fileList).forEach((file) => formData.append('files', file));
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/admin/upload`, { method: 'POST', body: formData });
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
    } catch {
      notify('File upload failed. Check server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const parsedSizes = typeof productForm.sizes === 'string'
      ? productForm.sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : productForm.sizes;
    const parsedColors = typeof productForm.colors === 'string'
      ? productForm.colors.split(',').map((c) => c.trim()).filter(Boolean)
      : productForm.colors;
    const mainImg = productForm.mainImage || productForm.images[0] || '';
    const payload = {
      ...productForm,
      image: mainImg,
      mainImage: mainImg,
      price: Number(productForm.discountPrice || productForm.price),
      originalPrice: Number(productForm.price),
      discountPrice: Number(productForm.discountPrice || 0),
      stock: Number(productForm.stock),
      countInStock: Number(productForm.stock),
      sizes: parsedSizes,
      colors: parsedColors,
      colours: parsedColors,
    };

    const url = editingProduct ? `${API_BASE}/api/admin/products/${editingProduct._id}` : `${API_BASE}/api/admin/products`;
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
      name: '', brand: 'Lornex', sku: `LRX-${Math.floor(1000 + Math.random() * 9000)}`, description: '',
      price: '', discountPrice: '', category: categories[0]?.name || 'Smart Watches',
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
      brand: prod.brand || 'Lornex',
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : '',
      colors: Array.isArray(prod.colors) ? prod.colors.join(', ') : '',
    });
    setProductModalOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    await fetch(`${API_BASE}/api/admin/products/${id}`, { method: 'DELETE' });
    notify('Product deleted');
    loadAllData();
  };

  const handleBulkDeleteProducts = async () => {
    if (!selectedProductIds.length || !window.confirm(`Delete ${selectedProductIds.length} selected products?`)) return;
    await fetch(`${API_BASE}/api/admin/products/bulk-delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selectedProductIds })
    });
    setSelectedProductIds([]);
    notify('Bulk products deleted');
    loadAllData();
  };

  const moveProductImage = (index, direction) => {
    const newImgs = [...productForm.images];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= newImgs.length) return;
    [newImgs[index], newImgs[targetIdx]] = [newImgs[targetIdx], newImgs[index]];
    setProductForm({ ...productForm, images: newImgs });
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    const res = await fetch(`${API_BASE}/api/orders/${orderId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      notify(`Order marked as ${status}`);
    }
  };

  const handleUpdateRefundStatus = async (orderId, refundStatus) => {
    const res = await fetch(`${API_BASE}/api/admin/orders/${orderId}/refund`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refundStatus })
    });
    if (res.ok) {
      notify(`Refund marked as ${refundStatus}`);
      loadAllData();
    }
  };

  const handleSaveConfig = async (updatedFields, message = 'Settings saved to MongoDB!') => {
    const newConfig = { ...config, ...updatedFields };
    setConfig(newConfig);
    if (updatedFields.theme) applyThemeToDocument(updatedFields.theme);
    await fetch(`${API_BASE}/api/admin/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedFields)
    });
    notify(message);
  };

  const metrics = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned')
      .reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalCustomers: registeredUsers.length || orders.length,
      totalRevenue,
      pendingOrders,
      completedOrders,
    };
  }, [products, orders, registeredUsers]);

  const exportOrdersCSV = () => {
    const headers = ['OrderID,Invoice,Customer,Phone,Amount,Payment,Status,Date'];
    const rows = orders.map(
      (o) =>
        `LRX-${o._id.slice(-6).toUpperCase()},${o.invoiceNumber || ''},"${o.customerName}",${o.phone},${o.totalAmount},${o.paymentMethod || 'COD'},${o.status},${new Date(o.createdAt).toLocaleDateString()}`
    );
    const blob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `LORNEX_Sales_Report_${Date.now()}.csv`;
    link.click();
    notify('Excel/CSV Report Downloaded!');
  };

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

  return (
    <div className="min-h-screen bg-[#050914] text-white flex flex-col lg:flex-row antialiased">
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

      <div className="flex-1 flex flex-col min-w-0">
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
                placeholder="Global search products, orders, users..."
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

        <main className="flex-1 p-4 sm:p-8 overflow-y-auto space-y-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-black">Store Overview</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[
                  { label: 'Total Revenue', val: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`, color: 'text-emerald-400' },
                  { label: 'Total Orders', val: metrics.totalOrders, color: 'text-cyan-400' },
                  { label: 'Total Products', val: metrics.totalProducts, color: 'text-purple-400' },
                  { label: 'Registered Users', val: metrics.totalCustomers, color: 'text-blue-400' },
                  { label: 'Pending Orders', val: metrics.pendingOrders, color: 'text-amber-400' },
                  { label: 'Delivered Orders', val: metrics.completedOrders, color: 'text-emerald-300' },
                ].map((stat, i) => (
                  <div key={i} className="p-5 rounded-2xl bg-[#080d1a] border border-slate-800">
                    <span className="text-xs font-bold text-slate-400 uppercase">{stat.label}</span>
                    <div className={`mt-2 text-3xl font-black ${stat.color}`}>{stat.val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'homepage' && config && (
            <div className="max-w-3xl p-6 rounded-2xl bg-[#080d1a] border border-slate-800 space-y-4">
              <h2 className="text-2xl font-black">Homepage Layout & Section Order</h2>
              <div className="p-4 rounded-xl bg-[#04070f] border border-cyan-500/40 flex items-center justify-between mb-4">
                <div>
                  <span className="font-bold text-white block">Show "Grab Your Coupons" Section</span>
                  <span className="text-xs text-slate-400">സ്റ്റോർ പേജിൽ കൂപ്പൺ സെക്ഷൻ കാണിക്കണോ വേണ്ടയോ എന്ന് തീരുമാനിക്കുക</span>
                </div>
                <input
                  type="checkbox"
                  checked={config.showCoupons !== false}
                  onChange={(e) =>
                    handleSaveConfig({ showCoupons: e.target.checked }, 'Coupon section visibility updated!')
                  }
                  className="w-5 h-5 accent-cyan-400 cursor-pointer"
                />
              </div>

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
                  <label className="block text-xs text-slate-400 font-bold mb-1">COD Advance Payment (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={config.shipping?.codAdvancePercent ?? 20}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        shipping: { ...config.shipping, codAdvancePercent: Number(e.target.value) },
                      })
                    }
                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] border border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 font-bold mb-1">Serviceable Pincodes (comma separated)</label>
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
            </div>
          )}
        </main>
      </div>
    </div>
  );
}