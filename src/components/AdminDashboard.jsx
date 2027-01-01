import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { API_BASE } from '../config';
import { applyStoreTheme, DEFAULT_CONFIG, DEFAULT_THEME, THEME_PRESETS } from '../themeConfig';
import StoreImage from './StoreImage';
import {
  LayoutDashboard, Package, Layers, ShoppingBag, Users, CreditCard,
  AlertTriangle, Ticket, MonitorPlay, LayoutTemplate, Palette, Truck,
  Percent, Star, BarChart3, Bell, FileText, Settings, Search, Plus,
  Edit3, Trash2, Upload, Download, ArrowUp, ArrowDown, GripVertical,
  LogOut, RefreshCw, Menu, X, Sparkles, Gift, HelpCircle
} from 'lucide-react';

const RESOLVED_API_BASE = API_BASE;

const LOCAL_CONFIG_KEY = 'lornex_store_config';

const DEFAULT_FEATURE_FLAGS = {
  showPromoCards: false,      // 10% OFF, Free Express, 20% OFF — default OFF
  showFlashDrop: false,       // Flash Tech Drop countdown timer — default OFF
  enableSoundEffects: true,   // UI Sound Effects — default ON
};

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

const EMPTY_PRODUCT = {
  name: '',
  brand: 'Lornex',
  sku: '',
  description: '',
  price: '',
  discountPrice: '',
  category: '',
  subcategory: '',
  sizes: '',
  colors: '',
  stock: 10,
  status: 'Active',
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true,
  images: [],
  mainImage: '',
  videoUrl: '',
};

const ENDPOINTS = {
  products: '/api/admin/products',
  categories: '/api/admin/categories',
  orders: '/api/orders',
  customers: '/api/admin/users',
  coupons: '/api/admin/coupons',
  giftcards: '/api/admin/giftcards',
  support: '/api/admin/support',
  banners: '/api/admin/banners',
  reviews: '/api/admin/reviews',
  config: '/api/admin/config',
  cms: '/api/admin/pages',
};

const READ_FALLBACKS = {
  products: ['/api/products'],
  categories: ['/api/categories'],
  customers: ['/api/users'],
  coupons: ['/api/coupons'],
  giftcards: ['/api/giftcards'],
  support: ['/api/support'],
  banners: ['/api/store/home-data'],
  reviews: ['/api/reviews'],
  config: ['/api/store/config'],
  cms: ['/api/pages', '/api/store/pages'],
};

function normalizeList(data, key) {
  if (Array.isArray(data)) return data.filter((item) => item && typeof item === 'object');
  if (!data || typeof data !== 'object') return [];
  const aliases = {
    products: ['products', 'items', 'results'],
    categories: ['categories', 'items', 'results'],
    orders: ['orders', 'items', 'results'],
    customers: ['customers', 'users', 'items', 'results'],
    coupons: ['coupons', 'items', 'results'],
    giftcards: ['giftcards', 'giftCards', 'giftcards', 'items', 'results'],
    support: ['tickets', 'supportTickets', 'requests', 'items', 'results'],
    banners: ['banners', 'items', 'results'],
    reviews: ['reviews', 'items', 'results'],
    cms: ['pages', 'cmsPages', 'items', 'results'],
  };
  for (const name of aliases[key] || [key, 'items', 'results']) {
    if (Array.isArray(data[name])) return normalizeList(data[name], key);
  }
  if (data.data && typeof data.data === 'object') return normalizeList(data.data, key);
  return [];
}

function money(value) {
  const amount = Number(value);
  return `₹${(Number.isFinite(amount) ? amount : 0).toLocaleString('en-IN')}`;
}

function displayValue(value) {
  if (value == null || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.join(', ') || '—';
  if (typeof value === 'object') return value.name || value.email || value._id || '—';
  return String(value);
}

function readLocalConfig() {
  try {
    const raw = window.localStorage.getItem(LOCAL_CONFIG_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalConfig(nextConfig) {
  try {
    window.localStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(nextConfig));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function buildConfig(fetchedConfig = {}) {
  const localConfig = readLocalConfig();
  const merged = {
    ...DEFAULT_CONFIG,
    ...DEFAULT_FEATURE_FLAGS,
    ...localConfig,
    ...(fetchedConfig && typeof fetchedConfig === 'object' && !Array.isArray(fetchedConfig) ? fetchedConfig : {}),
  };
  return {
    ...merged,
    showPromoCards: merged.showPromoCards === true || String(merged.showPromoCards).toLowerCase() === 'true',
    showFlashDrop: merged.showFlashDrop === true || String(merged.showFlashDrop).toLowerCase() === 'true',
    enableSoundEffects: merged.enableSoundEffects !== false &&
      String(merged.enableSoundEffects).toLowerCase() !== 'false',
    homepageSections: fetchedConfig?.homepageSections ?? localConfig.homepageSections ?? DEFAULT_CONFIG.homepageSections ?? [],
    shipping: { ...DEFAULT_CONFIG.shipping, ...(localConfig.shipping || {}), ...(fetchedConfig?.shipping || {}) },
    theme: { ...DEFAULT_THEME, ...(localConfig.theme || {}), ...(fetchedConfig?.theme || {}) },
  };
}

const ADMIN_TOKEN_KEY = 'lornex_admin_token';
const LOGIN_PATH = '/api/users/login';
const MISSING_TOKEN_MESSAGE = 'Admin session token is missing. Sign in with your admin account.';

function readAdminToken() {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

function clearAdminSession() {
  try {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    return true;
  } catch {
    return false;
  }
}

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(readAdminToken()));
  const [loginEmail, setLoginEmail] = useState('admin@lornex.in');
  const [loginPass, setLoginPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sectionErrors, setSectionErrors] = useState({});
  const toastTimeoutRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [giftCards, setGiftCards] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [banners, setBanners] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [cmsPages, setCmsPages] = useState([]);

  const initialConfig = useMemo(() => buildConfig(), []);
  const [config, setConfig] = useState(initialConfig);
  const [configDraft, setConfigDraft] = useState(initialConfig);
  const [configSaving, setConfigSaving] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productSaving, setProductSaving] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [recordModal, setRecordModal] = useState(null);
  const [recordSaving, setRecordSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimeoutRef.current), []);

  const requestJson = useCallback(async (path, options) => {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const headers = new Headers(options?.headers || {});
    const isLogin = normalizedPath === LOGIN_PATH;
    const token = isLogin ? null : readAdminToken();

    if (!isLogin && !token) {
      setAuthError(MISSING_TOKEN_MESSAGE);
      setIsAuthenticated(false);
      throw new Error(MISSING_TOKEN_MESSAGE);
    }
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(`${RESOLVED_API_BASE}${normalizedPath}`, {
        ...options,
        headers,
        credentials: 'omit',
        signal: options?.signal || controller.signal,
      });
      const text = await response.text();
      let data = null;

      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }

      if (!response.ok) {
        let message = data && typeof data === 'object' && data.message;
        const invalidSession = response.status === 401 && (
          message === 'Authentication token has expired' ||
          message === 'Invalid authentication token'
        );

        if (!isLogin && invalidSession && readAdminToken() === token) {
          message = 'Your admin session expired or is invalid. Sign in again.';
          clearAdminSession();
          setAuthError(message);
          setIsAuthenticated(false);
        }
        const error = new Error(message || `Request failed (${response.status}).`);
        error.status = response.status;
        throw error;
      }

      return data;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }, []);

  const loadResource = useCallback(async (key) => {
    const paths = [ENDPOINTS[key], ...(READ_FALLBACKS[key] || [])];
    for (const path of paths) {
      try {
        return await requestJson(path);
      } catch (error) {
        if (error.status !== 404 && error.status !== 405) throw error;
      }
    }
    return key === 'config' ? DEFAULT_CONFIG : [];
  }, [requestJson]);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const keys = Object.keys(ENDPOINTS);
      const results = await Promise.allSettled(
        keys.map((key) => loadResource(key))
      );

      const dataByKey = {};
      const nextErrors = {};
      const successfulKeys = new Set();

      results.forEach((result, index) => {
        const key = keys[index];
        if (result.status === 'fulfilled') {
          dataByKey[key] = result.value;
          successfulKeys.add(key);
        } else {
          nextErrors[key] = result.reason?.message || 'Could not load data.';
        }
      });

      setSectionErrors(nextErrors);

      if (successfulKeys.has('products')) setProducts(normalizeList(dataByKey.products, 'products'));
      if (successfulKeys.has('categories')) setCategories(normalizeList(dataByKey.categories, 'categories'));
      if (successfulKeys.has('orders')) setOrders(normalizeList(dataByKey.orders, 'orders'));
      if (successfulKeys.has('customers')) setRegisteredUsers(normalizeList(dataByKey.customers, 'customers'));
      if (successfulKeys.has('coupons')) setCoupons(normalizeList(dataByKey.coupons, 'coupons'));
      if (successfulKeys.has('giftcards')) setGiftCards(normalizeList(dataByKey.giftcards, 'giftcards'));
      if (successfulKeys.has('support')) setSupportTickets(normalizeList(dataByKey.support, 'support'));
      if (successfulKeys.has('banners')) setBanners(normalizeList(dataByKey.banners, 'banners'));
      if (successfulKeys.has('reviews')) setReviews(normalizeList(dataByKey.reviews, 'reviews'));
      if (successfulKeys.has('cms')) setCmsPages(normalizeList(dataByKey.cms, 'cms'));

      if (successfulKeys.has('config')) {
        const responseConfig = dataByKey.config?.config ||
          dataByKey.config?.data?.config ||
          dataByKey.config?.data ||
          dataByKey.config;
        const nextConfig = buildConfig(responseConfig);
        setConfig(nextConfig);
        setConfigDraft(nextConfig);
        writeLocalConfig(nextConfig);
        applyStoreTheme(nextConfig.theme);
      }

    } catch (error) {
      setSectionErrors((previous) => ({
        ...previous,
        dashboard: error.message || 'Could not sync with the backend.',
      }));
    } finally {
      setLoading(false);
    }
  }, [loadResource]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const loadId = window.setTimeout(loadAllData, 0);
    return () => window.clearTimeout(loadId);
  }, [isAuthenticated, loadAllData]);

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    if (signingIn) return;
    setSigningIn(true);
    setAuthError('');

    try {
      const session = await requestJson(LOGIN_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail.trim().toLowerCase(), password: loginPass }),
      });

      const isAllowedAdmin =
        session?.isAdmin === true ||
        session?.user?.isAdmin === true ||
        String(session?.role || session?.user?.role || '').toLowerCase() === 'admin';

      if (!isAllowedAdmin) {
        setAuthError('The backend did not grant admin access to this account.');
        return;
      }

      const token =
        session?.token ||
        session?.accessToken ||
        session?.access_token ||
        session?.user?.token;

      if (typeof token !== 'string' || !token.trim()) {
        setAuthError('The backend did not return an admin session token.');
        return;
      }

      try {
        window.localStorage.setItem(ADMIN_TOKEN_KEY, token.trim());
      } catch {
        setAuthError('Browser storage is unavailable. Enable storage to sign in.');
        return;
      }
      setLoginPass('');
      setIsAuthenticated(true);
    } catch (error) {
      setAuthError(error.message || 'Admin sign-in failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      sku: `LRX-${Math.floor(1000 + Math.random() * 9000)}`,
      category: categories[0]?.name || '',
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductForm({
      ...EMPTY_PRODUCT,
      ...product,
      brand: product.brand || 'Lornex',
      price: product.originalPrice ?? product.price ?? '',
      discountPrice: product.discountPrice ?? '',
      stock: product.stock ?? product.countInStock ?? 0,
      images: Array.isArray(product.images)
        ? product.images
        : product.image
          ? [product.image]
          : [],
      mainImage: product.mainImage || product.image || '',
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : product.sizes || '',
      colors: Array.isArray(product.colors)
        ? product.colors.join(', ')
        : Array.isArray(product.colours)
          ? product.colours.join(', ')
          : product.colors || product.colours || '',
    });
    setProductModalOpen(true);
  };

  const uploadImages = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return [];
    if (files.some((file) => !file.type.startsWith('image/'))) {
      throw new Error('Choose image files only.');
    }
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    try {
      setUploading(true);
      const data = await requestJson('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const urls = Array.isArray(data?.urls) ? data.urls : [];
      if (!urls.length) throw new Error('The server did not return uploaded image URLs.');
      return urls;
    } finally {
      setUploading(false);
    }
  };

  const handleDeviceFileUpload = async (fileList) => {
    try {
      const urls = await uploadImages(fileList);
      setProductForm((previous) => {
        const images = [...previous.images, ...urls];
        return { ...previous, images, mainImage: previous.mainImage || images[0] };
      });
      notify('Images uploaded.');
    } catch (error) {
      notify(error.message || 'File upload failed.', 'error');
    }
  };

  const handleRecordFileUpload = async (fileList) => {
    try {
      const [image] = await uploadImages(fileList);
      if (!image) return;
      setRecordModal((previous) => (
        previous ? { ...previous, form: { ...previous.form, image } } : previous
      ));
      notify('Image uploaded.');
    } catch (error) {
      notify(error.message || 'File upload failed.', 'error');
    }
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();

    const splitList = (value) =>
      (Array.isArray(value) ? value : String(value || '').split(','))
        .map((item) => String(item).trim())
        .filter(Boolean);

    const sizes = splitList(productForm.sizes);
    const colors = splitList(productForm.colors);
    const mainImage = productForm.mainImage || productForm.images[0] || '';
    const originalPrice = Number(productForm.price);
    const discountPrice = Number(productForm.discountPrice || 0);
    const stock = Number(productForm.stock || 0);

    if (!String(productForm.name || '').trim()) {
      notify('Enter a name for the product.', 'error');
      return;
    }
    if (![originalPrice, discountPrice, stock].every((n) => Number.isFinite(n) && n >= 0)) {
      notify('Enter a valid price, discount price and stock.', 'error');
      return;
    }

    const payload = {
      ...productForm,
      image: mainImage,
      mainImage,
      price: discountPrice > 0 ? discountPrice : originalPrice,
      originalPrice,
      discountPrice,
      stock,
      countInStock: stock,
      sizes,
      colors,
      colours: colors,
    };
    const productId = editingProduct?._id || editingProduct?.id;
    const url = productId
      ? `${ENDPOINTS.products}/${encodeURIComponent(productId)}`
      : ENDPOINTS.products;

    try {
      setProductSaving(true);
      await requestJson(url, {
        method: productId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setProductModalOpen(false);
      setEditingProduct(null);
      notify(productId ? 'Product updated.' : 'Product added.');
      await loadAllData();
    } catch (error) {
      notify(error.message || 'Could not save product. Check the SKU and try again.', 'error');
    } finally {
      setProductSaving(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    const id = product?._id || product?.id;
    if (!id || !window.confirm('Delete this product permanently?')) return;

    try {
      await requestJson(`${ENDPOINTS.products}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      notify('Product deleted.');
      await loadAllData();
    } catch (error) {
      notify(error.message || 'Could not delete product.', 'error');
    }
  };

  const handleUpdateOrderStatus = async (order, status) => {
    const id = order?._id || order?.id;
    if (!id) return;

    try {
      await requestJson(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      setOrders((previous) =>
        previous.map((item) =>
          (item._id || item.id) === id ? { ...item, status } : item
        )
      );
      notify(`Order marked ${status}.`);
    } catch (error) {
      notify(error.message || 'Could not update order.', 'error');
    }
  };

  const handleSaveConfig = async (updatedFields, message = 'Settings saved.') => {
    const nextConfig = buildConfig({
      ...(config || {}),
      ...updatedFields,
      ...(updatedFields.theme
        ? { theme: { ...(config?.theme || DEFAULT_THEME), ...updatedFields.theme } }
        : {}),
      ...(updatedFields.shipping
        ? { shipping: { ...(config?.shipping || DEFAULT_CONFIG.shipping), ...updatedFields.shipping } }
        : {}),
    });

    // Optimistically save locally so toggles persist even if backend lacks the field.
    setConfig(nextConfig);
    setConfigDraft(nextConfig);
    writeLocalConfig(nextConfig);
    if (updatedFields.theme) applyStoreTheme(nextConfig.theme);

    try {
      setConfigSaving(true);
      const options = {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      };
      try {
        await requestJson(ENDPOINTS.config, options);
      } catch (error) {
        if (error.status !== 404 && error.status !== 405) throw error;
        await requestJson(READ_FALLBACKS.config[0], options);
      }
      notify(message);
    } catch (error) {
      notify(
        error.message ? `Saved locally (server: ${error.message})` : 'Saved locally; backend sync failed.',
        'error'
      );
    } finally {
      setConfigSaving(false);
    }
  };

  const openRecordModal = (type, record = null) => {
    const form = type === 'categories'
      ? {
          name: record?.name || '',
          status: record?.status || 'Active',
          image: record?.image || '',
          subcategories: Array.isArray(record?.subcategories)
            ? record.subcategories.join(', ')
            : record?.subcategories || '',
        }
      : {
          title: record?.title || '',
          subtitle: record?.subtitle || '',
          description: record?.description || '',
          image: record?.image || record?.imageUrl || '',
          buttonText: record?.buttonText || record?.ctaText || '',
          buttonLink: record?.buttonLink || '',
          isActive: record?.isActive !== false,
        };
    setRecordModal({ type, record, form });
  };

  const handleSaveRecord = async (event) => {
    event.preventDefault();
    if (!recordModal) return;
    const { type, record, form } = recordModal;
    const id = record?._id || record?.id;
    const payload = type === 'categories'
      ? {
          ...form,
          name: form.name.trim(),
          subcategories: String(form.subcategories || '')
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
        }
      : {
          ...form,
          title: form.title.trim(),
          imageUrl: form.image,
          ctaText: form.buttonText,
        };

    if (!payload.name && type === 'categories') {
      notify('Enter a category name.', 'error');
      return;
    }
    if (!payload.title && type === 'banners') {
      notify('Enter a banner title.', 'error');
      return;
    }

    try {
      setRecordSaving(true);
      await requestJson(
        id ? `${ENDPOINTS[type]}/${encodeURIComponent(id)}` : ENDPOINTS[type],
        {
          method: id ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      setRecordModal(null);
      notify(type === 'categories' ? 'Category saved.' : 'Banner saved.');
      await loadAllData();
    } catch (error) {
      notify(error.message || 'Could not save changes.', 'error');
    } finally {
      setRecordSaving(false);
    }
  };

  const handleDeleteRecord = async (type, record) => {
    const id = record?._id || record?.id;
    const label = type === 'categories' ? 'category' : 'banner';
    if (!id || !window.confirm(`Delete this ${label}?`)) return;
    try {
      await requestJson(`${ENDPOINTS[type]}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      notify(`${label[0].toUpperCase()}${label.slice(1)} deleted.`);
      await loadAllData();
    } catch (error) {
      notify(error.message || `Could not delete ${label}.`, 'error');
    }
  };

  const metrics = useMemo(() => {
    const validOrders = orders.filter((order) =>
      !['cancelled', 'returned'].includes(String(order.status || '').toLowerCase())
    );
    const totalRevenue = validOrders.reduce(
      (total, order) => total + Number(
        order.totalAmount ?? order.totalPrice ?? order.grandTotal ?? order.amount ?? order.total ?? 0
      ),
      0
    );

    return {
      totalRevenue,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalCustomers: registeredUsers.length,
      pendingOrders: orders.filter((order) =>
        ['pending', 'processing'].includes(String(order.status || '').toLowerCase())
      ).length,
      completedOrders: orders.filter((order) =>
        String(order.status || '').toLowerCase() === 'delivered'
      ).length,
    };
  }, [orders, products, registeredUsers]);

  const visibleOrders = useMemo(() => {
    const filtered = orderStatusFilter === 'ALL'
      ? orders
      : orders.filter((order) => order.status === orderStatusFilter);

    if (!globalSearch.trim()) return filtered;
    const query = globalSearch.toLowerCase();
    return filtered.filter((order) =>
      JSON.stringify(order).toLowerCase().includes(query)
    );
  }, [globalSearch, orderStatusFilter, orders]);

  const searchRows = useCallback((rows) => {
    if (!globalSearch.trim()) return rows;
    const query = globalSearch.toLowerCase();
    return rows.filter((row) => JSON.stringify(row).toLowerCase().includes(query));
  }, [globalSearch]);

  const exportOrdersCSV = () => {
    const escapeCsv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const rows = [
      ['Order ID', 'Invoice', 'Customer', 'Phone', 'Amount', 'Payment', 'Status', 'Date'],
      ...orders.map((order) => [
        order._id || order.id,
        order.invoiceNumber,
        order.customerName || order.name,
        order.phone,
        order.totalAmount ?? order.amount,
        order.paymentMethod || 'COD',
        order.status,
        order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '',
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = `LORNEX_Sales_Report_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const renderFeatureToggles = () => (
    <div className="space-y-3">
      <ToggleRow
        title="Promo Offer Cards"
        description="Show 10% OFF, Free Express & 20% OFF cards on homepage (Default: OFF)"
        checked={Boolean(configDraft.showPromoCards)}
        onChange={(checked) => {
          setConfigDraft((prev) => ({ ...prev, showPromoCards: checked }));
          handleSaveConfig({ showPromoCards: checked }, `Promo Offer Cards turned ${checked ? 'ON' : 'OFF'}.`);
        }}
      />
      <ToggleRow
        title="Flash Tech Drop Timer"
        description="Show the countdown timer banner on homepage (Default: OFF)"
        checked={Boolean(configDraft.showFlashDrop)}
        onChange={(checked) => {
          setConfigDraft((prev) => ({ ...prev, showFlashDrop: checked }));
          handleSaveConfig({ showFlashDrop: checked }, `Flash Tech Drop timer turned ${checked ? 'ON' : 'OFF'}.`);
        }}
      />
      <ToggleRow
        title="UI Sound Effects"
        description="Enable Web Audio button & interaction sounds across the storefront (Default: ON)"
        checked={configDraft.enableSoundEffects !== false}
        onChange={(checked) => {
          setConfigDraft((prev) => ({ ...prev, enableSoundEffects: checked }));
          handleSaveConfig({ enableSoundEffects: checked }, `UI Sound Effects turned ${checked ? 'ON' : 'OFF'}.`);
        }}
      />
    </div>
  );

  const tableFor = (title, rows, columns, actions = null, errorKey = null) => {
    const filteredRows = searchRows(rows);
    const errorMessage = errorKey ? sectionErrors[errorKey] : null;

    return (
      <Panel title={title} right={actions}>
        {!filteredRows.length ? (
          <EmptyState
            loading={loading}
            error={errorMessage}
            message={globalSearch.trim() ? 'No matching records found.' : 'No items yet.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  {columns.map((column) => (
                    <th key={column.key} className="px-4 py-3 font-bold">{column.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, index) => (
                  <tr
                    key={row._id || row.id || row.sku || index}
                    className="border-b border-slate-800/70 last:border-0 hover:bg-slate-900/50"
                  >
                    {columns.map((column) => (
                      <td key={column.key} className="px-4 py-3 text-slate-200">
                        {column.render
                          ? column.render(row)
                          : displayValue(row[column.key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    );
  };

  const renderActiveSection = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-2xl font-black">Store Overview</h1>
              <span className="rounded-lg border border-slate-800 bg-[#080d1a] px-3 py-1 text-xs font-semibold text-slate-400">
                API: {RESOLVED_API_BASE}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                ['Total Revenue', sectionErrors.orders ? '—' : money(metrics.totalRevenue), 'text-emerald-300'],
                ['Total Orders', sectionErrors.orders ? '—' : metrics.totalOrders, 'text-cyan-300'],
                ['Total Products', sectionErrors.products ? '—' : metrics.totalProducts, 'text-purple-300'],
                ['Registered Users', sectionErrors.customers ? '—' : metrics.totalCustomers, 'text-blue-300'],
                ['Pending Orders', sectionErrors.orders ? '—' : metrics.pendingOrders, 'text-amber-300'],
                ['Delivered Orders', sectionErrors.orders ? '—' : metrics.completedOrders, 'text-emerald-200'],
              ].map(([label, value, color]) => (
                <div key={label} className="rounded-2xl border border-slate-800 bg-[#080d1a] p-5">
                  <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
                  <p className={`mt-2 text-3xl font-black ${color}`}>{value}</p>
                </div>
              ))}
            </div>
            {tableFor('Recent Orders', [...orders].slice(0, 8), [
              { key: '_id', label: 'Order ID', render: (row) => row.invoiceNumber || row._id || row.id },
              { key: 'customerName', label: 'Customer', render: (row) => row.customerName || row.name },
              { key: 'totalAmount', label: 'Amount', render: (row) => money(row.totalAmount ?? row.amount) },
              { key: 'status', label: 'Status' },
            ], null, 'orders')}
          </div>
        );

      case 'products':
        return tableFor('Products & Images', products, [
          { key: 'name', label: 'Product' },
          { key: 'sku', label: 'SKU' },
          { key: 'category', label: 'Category' },
          { key: 'price', label: 'Price', render: (row) => money(row.price) },
          { key: 'stock', label: 'Stock', render: (row) => row.stock ?? row.countInStock ?? 0 },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <div className="flex gap-2">
                <button type="button" onClick={() => openEditProductModal(row)} className="icon-button" title="Edit product" aria-label="Edit product">
                  <Edit3 size={16} />
                </button>
                <button type="button" onClick={() => handleDeleteProduct(row)} className="icon-button text-rose-300" title="Delete product" aria-label="Delete product">
                  <Trash2 size={16} />
                </button>
              </div>
            ),
          },
        ], null, 'products');

      case 'categories':
        return tableFor('Categories', categories, [
          { key: 'name', label: 'Category' },
          { key: 'status', label: 'Status' },
          { key: 'subcategories', label: 'Subcategories' },
          {
            key: 'image',
            label: 'Image',
            render: (row) => (
              <StoreImage src={row.image} alt={row.name || 'Category'} className="h-12 w-16 rounded-lg object-cover" />
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <div className="flex gap-2">
                <button type="button" onClick={() => openRecordModal('categories', row)} className="icon-button" title="Edit category" aria-label="Edit category">
                  <Edit3 size={16} />
                </button>
                <button type="button" onClick={() => handleDeleteRecord('categories', row)} className="icon-button text-rose-300" title="Delete category" aria-label="Delete category">
                  <Trash2 size={16} />
                </button>
              </div>
            ),
          },
        ], <button type="button" onClick={() => openRecordModal('categories')} className="primary-button"><Plus size={16} /> Add Category</button>, 'categories');

      case 'orders':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-black">Orders & Invoices</h1>
              <div className="flex flex-wrap gap-2">
                <select
                  value={orderStatusFilter}
                  onChange={(event) => setOrderStatusFilter(event.target.value)}
                  className="field w-auto"
                >
                  {['ALL', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned']
                    .map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
                <button type="button" onClick={exportOrdersCSV} className="secondary-button">
                  <Download size={16} /> Export CSV
                </button>
              </div>
            </div>
            {tableFor('Orders', visibleOrders, [
              { key: '_id', label: 'Order / Invoice', render: (row) => row.invoiceNumber || row._id || row.id },
              { key: 'customerName', label: 'Customer', render: (row) => row.customerName || row.name },
              { key: 'totalAmount', label: 'Amount', render: (row) => money(row.totalAmount ?? row.amount) },
              { key: 'paymentMethod', label: 'Payment' },
              {
                key: 'status',
                label: 'Status',
                render: (row) => (
                  <select
                    value={row.status || 'Pending'}
                    onChange={(event) => handleUpdateOrderStatus(row, event.target.value)}
                    className="field w-auto"
                  >
                    {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned']
                      .map((status) => <option key={status}>{status}</option>)}
                  </select>
                ),
              },
            ], null, 'orders')}
          </div>
        );

      case 'customers':
        return tableFor('Customers & Users', registeredUsers, [
          { key: 'name', label: 'Name', render: (row) => row.name || row.customerName },
          { key: 'email', label: 'Email' },
          { key: 'phone', label: 'Phone' },
          { key: 'createdAt', label: 'Joined', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
        ], null, 'customers');

      case 'payments':
        return tableFor('Payments & Refunds', orders, [
          { key: 'invoiceNumber', label: 'Invoice', render: (row) => row.invoiceNumber || row._id || row.id },
          { key: 'customerName', label: 'Customer', render: (row) => row.customerName || row.name },
          { key: 'paymentMethod', label: 'Payment method' },
          { key: 'totalAmount', label: 'Amount', render: (row) => money(row.totalAmount ?? row.amount) },
          { key: 'paymentStatus', label: 'Payment status', render: (row) => row.paymentStatus || row.status },
          { key: 'refundStatus', label: 'Refund status' },
        ], null, 'orders');

      case 'inventory':
        return tableFor('Inventory & Stock', products, [
          { key: 'name', label: 'Product' },
          { key: 'sku', label: 'SKU' },
          { key: 'stock', label: 'Stock', render: (row) => row.stock ?? row.countInStock ?? 0 },
          { key: 'status', label: 'Status' },
          { key: 'category', label: 'Category' },
        ], null, 'products');

      case 'coupons':
        return tableFor('Coupons & Offers', coupons, [
          { key: 'code', label: 'Code' },
          { key: 'discountType', label: 'Type' },
          { key: 'discountValue', label: 'Discount' },
          { key: 'minOrderAmount', label: 'Minimum order', render: (row) => money(row.minOrderAmount) },
          { key: 'status', label: 'Status' },
          { key: 'expiryDate', label: 'Expires' },
        ], null, 'coupons');

      case 'giftcards':
        return tableFor('Gift Cards', giftCards, [
          { key: 'code', label: 'Code' },
          { key: 'initialAmount', label: 'Value', render: (row) => money(row.initialAmount) },
          { key: 'recipientEmail', label: 'Recipient' },
          { key: 'expiryDate', label: 'Expires' },
          { key: 'status', label: 'Status' },
        ], null, 'giftcards');

      case 'support':
        return tableFor('Support Tickets', supportTickets, [
          { key: 'subject', label: 'Subject', render: (row) => row.subject || row.title },
          { key: 'customerName', label: 'Customer', render: (row) => row.customerName || row.name || row.email },
          { key: 'status', label: 'Status' },
          { key: 'createdAt', label: 'Created', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
        ], null, 'support');

      case 'banners':
        return tableFor('Banner Manager', banners, [
          { key: 'title', label: 'Title' },
          {
            key: 'image',
            label: 'Image',
            render: (row) => (
              <StoreImage src={row.image || row.imageUrl} alt={row.title || 'Banner'} className="h-12 w-20 rounded-lg object-cover" />
            ),
          },
          { key: 'description', label: 'Description' },
          { key: 'buttonText', label: 'Button', render: (row) => row.buttonText || row.ctaText || '—' },
          { key: 'buttonLink', label: 'Link' },
          { key: 'isActive', label: 'Active', render: (row) => row.isActive === false ? 'No' : 'Yes' },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <div className="flex gap-2">
                <button type="button" onClick={() => openRecordModal('banners', row)} className="icon-button" title="Edit banner" aria-label="Edit banner">
                  <Edit3 size={16} />
                </button>
                <button type="button" onClick={() => handleDeleteRecord('banners', row)} className="icon-button text-rose-300" title="Delete banner" aria-label="Delete banner">
                  <Trash2 size={16} />
                </button>
              </div>
            ),
          },
        ], <button type="button" onClick={() => openRecordModal('banners')} className="primary-button"><Plus size={16} /> Add Banner</button>, 'banners');

      case 'reviews':
        return tableFor('Reviews & Ratings', reviews, [
          { key: 'productName', label: 'Product', render: (row) => row.productName || row.product },
          { key: 'customerName', label: 'Customer', render: (row) => row.customerName || row.name },
          { key: 'rating', label: 'Rating' },
          { key: 'comment', label: 'Review', render: (row) => row.comment || row.review },
          { key: 'status', label: 'Status' },
        ], null, 'reviews');

      case 'homepage': {
        const sections = configDraft?.homepageSections || [];
        return (
          <Panel title="Homepage Layout & Storefront Toggles">
            <div className="space-y-4">
              {renderFeatureToggles()}
              <ToggleRow
                title="Show Coupon Section"
                description="Display available coupon codes on the storefront"
                checked={configDraft.showCoupons !== false}
                onChange={(checked) => setConfigDraft({ ...configDraft, showCoupons: checked })}
              />

              {sections.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold uppercase text-slate-400">Section Order</p>
                  {sections.map((section, index) => (
                    <div key={section.id || index} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#050914] p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <GripVertical size={17} className="shrink-0 text-slate-500" />
                        <span className="truncate font-bold">{section.name || section.id}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          className="icon-button"
                          disabled={index === 0}
                          onClick={() => {
                            const next = [...sections];
                            [next[index - 1], next[index]] = [next[index], next[index - 1]];
                            setConfigDraft({ ...configDraft, homepageSections: next });
                          }}
                          title="Move up"
                        ><ArrowUp size={16} /></button>
                        <button
                          type="button"
                          className="icon-button"
                          disabled={index === sections.length - 1}
                          onClick={() => {
                            const next = [...sections];
                            [next[index + 1], next[index]] = [next[index], next[index + 1]];
                            setConfigDraft({ ...configDraft, homepageSections: next });
                          }}
                          title="Move down"
                        ><ArrowDown size={16} /></button>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => setConfigDraft({
                            ...configDraft,
                            homepageSections: sections.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, enabled: !item.enabled } : item
                            ),
                          })}
                        >{section.enabled ? 'Enabled' : 'Disabled'}</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="primary-button"
                disabled={configSaving}
                onClick={() => handleSaveConfig({
                  showCoupons: configDraft.showCoupons,
                  showPromoCards: Boolean(configDraft.showPromoCards),
                  showFlashDrop: Boolean(configDraft.showFlashDrop),
                  enableSoundEffects: configDraft.enableSoundEffects !== false,
                  homepageSections: configDraft.homepageSections,
                }, 'Homepage settings saved.')}
              >{configSaving ? 'Saving…' : 'Save Homepage Settings'}</button>
            </div>
          </Panel>
        );
      }

      case 'shipping':
      case 'tax': {
        const shipping = configDraft?.shipping || {};
        return (
          <Panel title={activeTab === 'tax' ? 'GST & Tax Settings' : 'Shipping & Pincode Settings'}>
            <div className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Standard delivery charge (₹)" type="number" min="0" value={shipping.standardCharge ?? ''} onChange={(value) => setConfigDraft({
                ...configDraft, shipping: { ...shipping, standardCharge: Number(value) },
              })} />
              <Field label="Free shipping minimum (₹)" type="number" min="0" value={shipping.freeShippingThreshold ?? ''} onChange={(value) => setConfigDraft({
                ...configDraft, shipping: { ...shipping, freeShippingThreshold: Number(value) },
              })} />
              <Field label="COD advance payment (%)" type="number" min="0" max="100" value={shipping.codAdvancePercent ?? 20} onChange={(value) => setConfigDraft({
                ...configDraft, shipping: { ...shipping, codAdvancePercent: Number(value) },
              })} />
              <Field label="GST / tax rate (%)" type="number" min="0" max="100" value={configDraft.taxRate ?? ''} onChange={(value) => setConfigDraft({
                ...configDraft, taxRate: Number(value),
              })} />
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">
                Serviceable pincodes (comma separated)
                <textarea
                  value={shipping.serviceablePincodes || ''}
                  onChange={(event) => setConfigDraft({
                    ...configDraft,
                    shipping: { ...shipping, serviceablePincodes: event.target.value },
                  })}
                  className="field mt-1 min-h-24"
                />
              </label>
              <button
                type="button"
                className="primary-button sm:col-span-2"
                disabled={configSaving}
                onClick={() => handleSaveConfig({
                  shipping: configDraft.shipping,
                  taxRate: configDraft.taxRate,
                }, 'Shipping and tax settings saved.')}
              >{configSaving ? 'Saving…' : 'Save Settings'}</button>
            </div>
          </Panel>
        );
      }

      case 'theme': {
        const theme = configDraft?.theme || {};
        const updateTheme = (key, value) => {
          const nextTheme = { ...theme, [key]: value, id: 'custom', name: 'Custom' };
          setConfigDraft({ ...(configDraft || {}), theme: nextTheme });
          applyStoreTheme(nextTheme, { persist: false });
        };
        return (
          <Panel title="Live Theme Editor">
            <div className="max-w-5xl space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {THEME_PRESETS.map((preset) => {
                  const selected = theme.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setConfigDraft({ ...configDraft, theme: { ...preset } });
                        applyStoreTheme(preset, { persist: false });
                      }}
                      className="rounded-xl border p-3 text-left transition hover:brightness-110"
                      style={{
                        backgroundColor: preset.surfaceColor,
                        borderColor: selected ? preset.primaryColor : preset.borderColor,
                        color: preset.textColor,
                        boxShadow: selected ? `0 0 0 1px ${preset.primaryColor}` : 'none',
                      }}
                    >
                      <span className="flex items-center justify-between gap-2 font-bold">
                        {preset.name}
                        <span className="flex gap-1.5" aria-hidden="true">
                          {[preset.primaryColor, preset.secondaryColor, preset.buttonColor].map((color) => (
                            <span key={color} className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
                          ))}
                        </span>
                      </span>
                      <span className="mt-3 block rounded-lg p-2 text-xs font-bold" style={{
                        backgroundColor: preset.backgroundColor,
                        color: preset.mutedColor,
                      }}>
                        Preview <span className="ml-2 rounded px-2 py-0.5" style={{
                          backgroundColor: preset.buttonColor,
                          color: preset.backgroundColor,
                        }}>Shop now</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div
                className="overflow-hidden rounded-2xl border p-5 sm:p-7"
                style={{
                  backgroundColor: theme.backgroundColor,
                  borderColor: theme.borderColor,
                  borderRadius: theme.borderRadius,
                  color: theme.textColor,
                  fontFamily: theme.fontFamily,
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: theme.primaryColor }}>Lornex storefront preview</p>
                    <h3 className="mt-2 text-xl font-black sm:text-2xl">Upgrade your everyday tech</h3>
                    <p className="mt-1 text-sm" style={{ color: theme.mutedColor }}>Your selected palette is applied live across the storefront.</p>
                  </div>
                  <button type="button" className="rounded-xl px-4 py-2 font-bold" style={{
                    backgroundColor: theme.buttonColor,
                    borderRadius: theme.borderRadius,
                    color: theme.backgroundColor,
                  }}>Explore collection</button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {['Smart Watch', 'Audio Gear', 'Pro Gadgets'].map((label) => (
                    <div key={label} className="rounded-xl border p-3" style={{
                      backgroundColor: theme.surfaceColor,
                      borderColor: theme.borderColor,
                      borderRadius: theme.borderRadius,
                    }}>
                      <span className="text-xs font-bold" style={{ color: theme.secondaryColor }}>{label}</span>
                      <p className="mt-2 text-sm font-black">Designed for what’s next</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ['primaryColor', 'Primary color'],
                  ['secondaryColor', 'Secondary color'],
                  ['backgroundColor', 'Background color'],
                  ['surfaceColor', 'Card / surface color'],
                  ['borderColor', 'Border color'],
                  ['textColor', 'Text color'],
                  ['mutedColor', 'Muted text color'],
                  ['buttonColor', 'Button color'],
                ].map(([key, label]) => (
                  <label key={key} className="text-xs font-bold text-slate-400">
                    {label}
                    <div className="mt-1 flex gap-2">
                      <input
                        type="color"
                        value={/^#[0-9a-f]{6}$/i.test(theme[key] || '') ? theme[key] : DEFAULT_THEME[key]}
                        onChange={(event) => updateTheme(key, event.target.value)}
                        className="h-11 w-14 rounded-lg border border-slate-700 bg-[#050914] p-1"
                      />
                      <input
                        value={theme[key] || ''}
                        onChange={(event) => updateTheme(key, event.target.value)}
                        className="field"
                        placeholder="#22d3ee"
                      />
                    </div>
                  </label>
                ))}
                <Field
                  label="Border radius"
                  value={theme.borderRadius || ''}
                  onChange={(value) => updateTheme('borderRadius', value)}
                  placeholder="12px"
                />
                <Field
                  label="Font family"
                  value={theme.fontFamily || ''}
                  onChange={(value) => updateTheme('fontFamily', value)}
                  placeholder="Inter, sans-serif"
                />
                <button
                  type="button"
                  className="primary-button sm:col-span-2"
                  disabled={configSaving}
                  onClick={() => handleSaveConfig({ theme: { ...theme } }, 'Theme settings saved.')}
                >{configSaving ? 'Saving…' : 'Save Theme'}</button>
              </div>
            </div>
          </Panel>
        );
      }

      case 'analytics':
        return (
          <div className="space-y-6">
            <h1 className="text-2xl font-black">Reports & Analytics</h1>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <Metric label="Revenue" value={money(metrics.totalRevenue)} />
              <Metric label="Orders" value={metrics.totalOrders} />
              <Metric label="Customers" value={metrics.totalCustomers} />
            </div>
            {tableFor('Sales Orders', orders, [
              { key: 'createdAt', label: 'Date', render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—' },
              { key: 'invoiceNumber', label: 'Invoice', render: (row) => row.invoiceNumber || row._id || row.id },
              { key: 'totalAmount', label: 'Revenue', render: (row) => money(row.totalAmount ?? row.amount) },
              { key: 'status', label: 'Status' },
            ], <button type="button" onClick={exportOrdersCSV} className="secondary-button"><Download size={16} /> Export CSV</button>, 'orders')}
          </div>
        );

      case 'notifications':
        return (
          <Panel title="Notifications">
            <p className="text-sm text-slate-400">
              Notification settings and recent notices are shown here when provided by the admin API.
            </p>
            <EmptyState loading={loading} message="No notification records are available." />
          </Panel>
        );

      case 'cms':
        return tableFor('Website Pages (CMS)', cmsPages, [
          { key: 'title', label: 'Page', render: (row) => row.title || row.name },
          { key: 'slug', label: 'Slug', render: (row) => row.slug || row.path },
          { key: 'status', label: 'Status' },
          { key: 'updatedAt', label: 'Updated', render: (row) => row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : '—' },
        ], null, 'cms');

      case 'settings':
        return (
          <div className="space-y-6">
            <Panel title="Storefront Feature Settings">
              {renderFeatureToggles()}
            </Panel>
            <Panel title="Admin & Security">
              <p className="text-sm text-slate-400">
                Admin access is managed through this dashboard’s login. Use Logout to end this browser session.
              </p>
              <button
                type="button"
                className="secondary-button mt-4"
                onClick={() => {
                  const cleared = clearAdminSession();
                  setIsAuthenticated(false);
                  if (!cleared) setAuthError('Could not clear the saved admin session from browser storage.');
                }}
              ><LogOut size={16} /> Logout Admin</button>
            </Panel>
          </div>
        );

      default:
        return <EmptyState message="Select a section from the sidebar." />;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-root flex min-h-screen items-center justify-center p-4 text-white">
        <form onSubmit={handleAdminLogin} className="admin-panel w-full max-w-md space-y-5 p-7 sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-600 text-2xl font-black text-slate-950">L</div>
            <h1 className="mt-4 text-2xl font-black">LORNEX ADMIN CONTROL</h1>
            <p className="text-sm font-semibold text-cyan-300">Protected Store Management Portal</p>
          </div>
          {authError && <p role="alert" className="rounded-xl border border-rose-500 bg-rose-950/60 p-3 text-sm text-rose-200">{authError}</p>}
          <Field label="Admin email" type="email" value={loginEmail} onChange={setLoginEmail} required />
          <Field label="Password" type="password" value={loginPass} onChange={setLoginPass} required />
          <button type="submit" disabled={signingIn} className="primary-button w-full">
            {signingIn ? 'Signing in…' : 'Unlock Dashboard'}
          </button>
        </form>
        <AdminStyles />
      </div>
    );
  }

  return (
    <div className="admin-root min-h-screen text-white">
      <AdminStyles />

      {toast && (
        <div className={`fixed bottom-4 right-4 z-[70] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold shadow-xl ${
          toast.type === 'error'
            ? 'border-rose-500 bg-rose-950 text-rose-200'
            : 'border-cyan-400 bg-[#081526] text-cyan-200'
        }`}>
          <Sparkles size={16} /> {toast.msg}
        </div>
      )}

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800 bg-[#060b16] transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-800 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 font-black text-slate-950">L</span>
              <div>
                <span className="block font-black tracking-wider">LORNEX</span>
                <span className="text-[11px] font-bold text-cyan-400">ENTERPRISE ADMIN</span>
              </div>
            </div>
            <button type="button" onClick={() => setMobileMenuOpen(false)} className="text-slate-400 lg:hidden" aria-label="Close menu">
              <X size={22} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {SIDEBAR_MODULES.map((module) => {
              const Icon = module.icon;
              const active = activeTab === module.id;
              return (
                <button
                  key={module.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(module.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-bold transition ${
                    active
                      ? 'border-cyan-400/40 bg-gradient-to-r from-cyan-400/15 to-purple-600/15 text-cyan-200'
                      : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon size={17} className={active ? 'text-cyan-300' : ''} />
                  <span className="truncate">{module.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-800 p-4">
            <button
              type="button"
              onClick={() => {
                const cleared = clearAdminSession();
                setIsAuthenticated(false);
                if (!cleared) setAuthError('Could not clear the saved admin session from browser storage.');
              }}
              className="secondary-button w-full border-rose-500/30 text-rose-300 hover:bg-rose-950/40"
            ><LogOut size={16} /> Logout Admin</button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#060b16]/95 px-4 py-3 backdrop-blur sm:px-7">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button type="button" onClick={() => setMobileMenuOpen(true)} className="icon-button lg:hidden" aria-label="Open menu">
                <Menu size={19} />
              </button>
              <div className="relative min-w-0 max-w-xl flex-1">
                <Search size={16} className="absolute left-3.5 top-3 text-slate-500" />
                <input
                  value={globalSearch}
                  onChange={(event) => setGlobalSearch(event.target.value)}
                  placeholder="Search this section…"
                  className="field pl-10"
                />
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={loadAllData}
                title="Refresh data"
                className="icon-button text-cyan-300"
                disabled={loading}
              ><RefreshCw size={17} className={loading ? 'animate-spin' : ''} /></button>
              <button type="button" onClick={openAddProductModal} className="primary-button">
                <Plus size={17} /> <span className="hidden sm:inline">Add Product</span><span className="sm:hidden">Add</span>
              </button>
            </div>
          </header>

          <main className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-7">
            {renderActiveSection()}
          </main>
        </div>
      </div>

      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setProductModalOpen(false);
          }}
        >
          <form onSubmit={handleSaveProduct} className="admin-panel my-auto w-full max-w-3xl space-y-5 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
                <p className="mt-1 text-sm text-slate-400">Add product details, pricing, stock and images.</p>
              </div>
              <button type="button" className="icon-button" onClick={() => setProductModalOpen(false)} aria-label="Close product form">
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Product name" value={productForm.name} onChange={(value) => setProductForm({ ...productForm, name: value })} required />
              <Field label="Brand" value={productForm.brand} onChange={(value) => setProductForm({ ...productForm, brand: value })} />
              <Field label="SKU" value={productForm.sku} onChange={(value) => setProductForm({ ...productForm, sku: value })} />
              <Field label="Category" value={productForm.category} onChange={(value) => setProductForm({ ...productForm, category: value })} />
              <Field label="Subcategory" value={productForm.subcategory} onChange={(value) => setProductForm({ ...productForm, subcategory: value })} />
              <Field label="Price (₹)" type="number" min="0" step="0.01" value={productForm.price} onChange={(value) => setProductForm({ ...productForm, price: value })} required />
              <Field label="Discount price (₹)" type="number" min="0" step="0.01" value={productForm.discountPrice} onChange={(value) => setProductForm({ ...productForm, discountPrice: value })} />
              <Field label="Stock" type="number" min="0" value={productForm.stock} onChange={(value) => setProductForm({ ...productForm, stock: value })} />
              <Field label="Sizes (comma separated)" value={productForm.sizes} onChange={(value) => setProductForm({ ...productForm, sizes: value })} />
              <Field label="Colors (comma separated)" value={productForm.colors} onChange={(value) => setProductForm({ ...productForm, colors: value })} />
              <label className="text-xs font-bold text-slate-400 sm:col-span-2">
                Description
                <textarea
                  value={productForm.description}
                  onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
                  className="field mt-1 min-h-24"
                />
              </label>
              <Field label="Video URL" value={productForm.videoUrl} onChange={(value) => setProductForm({ ...productForm, videoUrl: value })} />
              <label className="text-xs font-bold text-slate-400">
                Status
                <select
                  value={productForm.status}
                  onChange={(event) => setProductForm({ ...productForm, status: event.target.value })}
                  className="field mt-1"
                >
                  <option>Active</option><option>Inactive</option>
                </select>
              </label>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#050914] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-bold">Product images</h3>
                <label className="secondary-button cursor-pointer">
                  <Upload size={16} /> {uploading ? 'Uploading…' : 'Upload images'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    disabled={uploading}
                    onChange={(event) => {
                      handleDeviceFileUpload(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </label>
              </div>
              <Field
                label="Main image URL"
                value={productForm.mainImage}
                onChange={(value) => setProductForm({ ...productForm, mainImage: value })}
                placeholder="https://…"
              />
              {productForm.images.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {productForm.images.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative">
                      <button
                        type="button"
                        onClick={() => setProductForm({ ...productForm, mainImage: image })}
                        className={`h-20 w-20 overflow-hidden rounded-lg border ${productForm.mainImage === image ? 'border-cyan-400' : 'border-slate-700'}`}
                        title="Set as main image"
                      ><StoreImage src={image} alt={`Product ${index + 1}`} className="h-full w-full object-cover" /></button>
                      <button
                        type="button"
                        className="absolute -right-2 -top-2 rounded-full bg-rose-600 p-1"
                        onClick={() => {
                          const images = productForm.images.filter((_, itemIndex) => itemIndex !== index);
                          setProductForm({
                            ...productForm,
                            images,
                            mainImage: productForm.mainImage === image ? (images[0] || '') : productForm.mainImage,
                          });
                        }}
                        aria-label="Remove image"
                      ><X size={12} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4">
              {[
                ['isFeatured', 'Featured'],
                ['isBestSeller', 'Best seller'],
                ['isNewArrival', 'New arrival'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(productForm[key])}
                    onChange={(event) => setProductForm({ ...productForm, [key]: event.target.checked })}
                    className="accent-cyan-400"
                  />
                  {label}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
              <button type="button" className="secondary-button" onClick={() => setProductModalOpen(false)}>Cancel</button>
              <button type="submit" className="primary-button" disabled={productSaving}>
                {productSaving ? 'Saving…' : editingProduct ? 'Update Product' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}

      {recordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setRecordModal(null);
          }}
        >
          <form onSubmit={handleSaveRecord} className="admin-panel my-auto w-full max-w-2xl space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">
                  {recordModal.record ? 'Edit' : 'Add'} {recordModal.type === 'categories' ? 'Category' : 'Banner'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">Changes are saved to the store backend.</p>
              </div>
              <button type="button" className="icon-button" onClick={() => setRecordModal(null)} aria-label="Close form">
                <X size={18} />
              </button>
            </div>

            {recordModal.type === 'categories' ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Category name"
                  value={recordModal.form.name}
                  onChange={(value) => setRecordModal((previous) => ({
                    ...previous, form: { ...previous.form, name: value },
                  }))}
                  required
                />
                <Field
                  label="Subcategories (comma separated)"
                  value={recordModal.form.subcategories}
                  onChange={(value) => setRecordModal((previous) => ({
                    ...previous, form: { ...previous.form, subcategories: value },
                  }))}
                />
                <label className="text-xs font-bold text-slate-400">
                  Status
                  <select
                    value={recordModal.form.status}
                    onChange={(event) => setRecordModal((previous) => ({
                      ...previous, form: { ...previous.form, status: event.target.value },
                    }))}
                    className="field mt-1"
                  ><option>Active</option><option>Inactive</option></select>
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Banner title"
                  value={recordModal.form.title}
                  onChange={(value) => setRecordModal((previous) => ({
                    ...previous, form: { ...previous.form, title: value },
                  }))}
                  required
                />
                <Field
                  label="Subtitle"
                  value={recordModal.form.subtitle}
                  onChange={(value) => setRecordModal((previous) => ({
                    ...previous, form: { ...previous.form, subtitle: value },
                  }))}
                />
                <Field
                  label="Button text"
                  value={recordModal.form.buttonText}
                  onChange={(value) => setRecordModal((previous) => ({
                    ...previous, form: { ...previous.form, buttonText: value },
                  }))}
                />
                <Field
                  label="Button link"
                  value={recordModal.form.buttonLink}
                  onChange={(value) => setRecordModal((previous) => ({
                    ...previous, form: { ...previous.form, buttonLink: value },
                  }))}
                  placeholder="/#products or https://…"
                />
                <label className="flex items-center gap-2 text-sm font-bold text-slate-300 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={recordModal.form.isActive}
                    onChange={(event) => setRecordModal((previous) => ({
                      ...previous, form: { ...previous.form, isActive: event.target.checked },
                    }))}
                    className="h-5 w-5 accent-cyan-400"
                  />
                  Show this banner on the storefront
                </label>
                <label className="text-xs font-bold text-slate-400 sm:col-span-2">
                  Description
                  <textarea
                    value={recordModal.form.description}
                    onChange={(event) => setRecordModal((previous) => ({
                      ...previous, form: { ...previous.form, description: event.target.value },
                    }))}
                    className="field mt-1 min-h-24"
                  />
                </label>
              </div>
            )}

            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#050914] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-bold">Image</span>
                <label className="secondary-button cursor-pointer">
                  <Upload size={16} /> {uploading ? 'Uploading…' : 'Upload image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(event) => {
                      handleRecordFileUpload(event.target.files);
                      event.target.value = '';
                    }}
                  />
                </label>
              </div>
              <Field
                label="Image URL"
                value={recordModal.form.image}
                onChange={(value) => setRecordModal((previous) => ({
                  ...previous, form: { ...previous.form, image: value },
                }))}
                placeholder="https://…"
              />
              <StoreImage
                src={recordModal.form.image}
                alt={recordModal.form.title || recordModal.form.name || 'Image preview'}
                className="h-36 w-full rounded-xl object-cover"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
              <button type="button" className="secondary-button" onClick={() => setRecordModal(null)}>Cancel</button>
              <button type="submit" className="primary-button" disabled={recordSaving || uploading}>
                {recordSaving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#050914] p-4">
      <div className="min-w-0">
        <span className="block font-bold text-slate-100">{title}</span>
        {description && <span className="mt-0.5 block text-xs text-slate-400">{description}</span>}
      </div>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          checked={Boolean(checked)}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-slate-700 transition peer-checked:bg-cyan-400" />
        <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

function Panel({ title, right, children }) {
  return (
    <section className="admin-panel min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black">{title}</h1>
        {right}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ loading = false, error = null, message = 'No records found.' }) {
  return (
    <div className={`rounded-xl border border-dashed p-8 text-center text-sm ${
      error ? 'border-rose-500/50 bg-rose-950/20 text-rose-200' : 'border-slate-800 text-slate-400'
    }`}>
      {loading ? 'Loading…' : error ? `Could not load: ${error}` : message}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#080d1a] p-5">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-black text-cyan-200">{value}</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  required = false,
  min,
  max,
  step,
}) {
  return (
    <label className="block text-xs font-bold text-slate-400">
      {label}
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        className="field mt-1"
      />
    </label>
  );
}

function AdminStyles() {
  return (
    <style>{`
      .admin-root {
        background:
          radial-gradient(ellipse at 12% 0%, rgba(34, 211, 238, .07), transparent 34rem),
          #050914;
        color: #f8fafc;
      }
      .admin-panel {
        border: 1px solid rgba(51, 65, 85, .8);
        border-radius: 1rem;
        background: rgba(8, 13, 26, .96);
        padding: 1.25rem;
        box-shadow: 0 14px 40px rgba(0, 0, 0, .14);
      }
      .field {
        display: block;
        width: 100%;
        min-height: 2.75rem;
        border: 1px solid #334155;
        border-radius: .75rem;
        background: #04070f;
        padding: .65rem .85rem;
        color: #f8fafc;
        font-size: .875rem;
        outline: none;
      }
      .field:focus {
        border-color: #22d3ee;
        box-shadow: 0 0 0 2px rgba(34, 211, 238, .15);
      }
      .field option { background: #080d1a; }
      .primary-button, .secondary-button, .icon-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: .5rem;
        border-radius: .75rem;
        font-size: .875rem;
        font-weight: 800;
        transition: .15s ease;
      }
      .primary-button {
        min-height: 2.65rem;
        border: 1px solid #22d3ee;
        background: #22d3ee;
        padding: .6rem 1rem;
        color: #041018;
      }
      .primary-button:hover:not(:disabled) { filter: brightness(1.1); }
      .secondary-button {
        min-height: 2.5rem;
        border: 1px solid #334155;
        background: #0f172a;
        padding: .55rem .85rem;
        color: #cbd5e1;
      }
      .secondary-button:hover:not(:disabled), .icon-button:hover:not(:disabled) {
        border-color: rgba(34, 211, 238, .55);
        background: #111d30;
        color: #67e8f9;
      }
      .icon-button {
        min-height: 2.25rem;
        min-width: 2.25rem;
        border: 1px solid #334155;
        background: #0f172a;
        padding: .4rem;
        color: #cbd5e1;
      }
      button:disabled { cursor: not-allowed; opacity: .55; }
      @media (max-width: 640px) {
        .admin-panel { padding: 1rem; }
      }
    `}</style>
  );
}
