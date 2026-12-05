import { GoogleOAuthProvider } from '@react-oauth/google';
import { useState, useEffect, useMemo, useCallback, useRef, memo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import AuthModal from './AuthModal';
import AdminDashboard from './components/AdminDashboard';
import ProductDetailsModal from './components/ProductDetailsModal';
import CheckoutModal from './components/CheckoutModal';
import {
  ShoppingCart,
  Search,
  User,
  LogOut,
  Plus,
  Minus,
  Check,
  PackageOpen,
  Heart,
  Zap,
  Star,
  Home,
  Watch,
  Headphones,
  Cpu,
  Cable,
  ChevronRight,
  ChevronLeft,
  Tag,
  Copy,
  X,
  Trash2,
  ShieldCheck,
  Truck,
  ArrowRight,
  ArrowUp,
  Sparkles,
  LayoutDashboard,
  ArrowLeft,
  SlidersHorizontal,
  Package,
  MapPin,
  HelpCircle,
  MessageCircle,
  Phone,
  Bookmark,
  Clock,
  RotateCcw,
  XCircle,
  CheckCircle2,
  Info
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || 'https://lorn-m6c2.onrender.com';

const DEFAULT_PRODUCTS = [
  {
    _id: 'lornex-1',
    name: 'ChronoX Pro AMOLED Smart Watch',
    brand: 'Lornex',
    category: 'Smart Watches',
    price: 4999,
    originalPrice: 6999,
    rating: 4.8,
    description: '1.96" Always-On AMOLED display, Bluetooth calling, 100+ sports modes, and 10-day battery life.',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-2',
    name: 'SonicPulse Studio ANC Headphones',
    brand: 'SonicPulse',
    category: 'Audio',
    price: 6999,
    originalPrice: 9999,
    rating: 4.9,
    description: 'Hybrid Active Noise Cancellation up to 45dB, Hi-Res spatial audio, and 60-hour playtime.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-3',
    name: 'AeroVision 4K Horizon Drone',
    brand: 'AeroVision',
    category: 'Gadgets',
    price: 18499,
    originalPrice: 24999,
    rating: 4.7,
    description: '3-axis stabilized 4K UHD camera, 32-minute flight time, and intelligent obstacle avoidance.',
    image: 'https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-4',
    name: 'MechaKey RGB Wireless Keyboard',
    brand: 'MechaKey',
    category: 'Accessories',
    price: 3799,
    originalPrice: 4999,
    rating: 4.8,
    description: 'Hot-swappable tactile switches, per-key customizable RGB, and tri-mode wireless connectivity.',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-5',
    name: 'Apex Titanium GPS Watch',
    brand: 'Lornex',
    category: 'Smart Watches',
    price: 7499,
    originalPrice: 9999,
    rating: 4.9,
    description: 'Aerospace-grade titanium bezel, dual-band GPS tracking, sapphire glass, and 5ATM waterproof.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-6',
    name: 'BassCore Pro Wireless Earbuds',
    brand: 'BassCore',
    category: 'Audio',
    price: 2499,
    originalPrice: 3499,
    rating: 4.6,
    description: '11mm titanium drivers, ultra-low 40ms gaming latency, quad-mic ENC, and wireless charging case.',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-7',
    name: 'Lornex Smart Ring Gen-2',
    brand: 'Lornex',
    category: 'Gadgets',
    price: 5999,
    originalPrice: 7999,
    rating: 4.8,
    description: '24/7 sleep, HRV, and SpO2 health tracking inside an ultra-lightweight sleek titanium shell.',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-8',
    name: 'VoltCharge 100W GaN Fast Hub',
    brand: 'VoltCharge',
    category: 'Accessories',
    price: 2199,
    originalPrice: 2999,
    rating: 4.7,
    description: '4-port GaN III desktop fast charger for laptops, tablets, and smartphones with smart thermal control.',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=95',
  },
];

const CATEGORY_VISUALS = [
  {
    name: 'All',
    label: 'All Tech',
    subtitle: 'Full Catalog',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=90',
    icon: Home,
  },
  {
    name: 'Smart Watches',
    label: 'Smart Watches',
    subtitle: 'AMOLED & GPS',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=90',
    icon: Watch,
  },
  {
    name: 'Audio',
    label: 'Audio Gear',
    subtitle: 'ANC & Bass',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=90',
    icon: Headphones,
  },
  {
    name: 'Gadgets',
    label: 'Pro Gadgets',
    subtitle: 'Drones & Cams',
    image: 'https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=600&q=90',
    icon: Cpu,
  },
  {
    name: 'Accessories',
    label: 'Accessories',
    subtitle: 'Power & Gaming',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=90',
    icon: Cable,
  },
];

const DEFAULT_COUPONS = [
  { code: 'SAVE10', title: '10% OFF', desc: 'Min. Order ₹1,999', discount: 0.1 },
  { code: 'FREESHIP', title: 'Free Express', desc: 'On Orders ₹999+', discount: 0 },
  { code: 'TECH20', title: '20% OFF', desc: 'VIP Tech Bundles', discount: 0.2 },
];

const resolveImageUrl = (imgPath) => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return imgPath;
  const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
  return `${API_BASE}${cleanPath}`;
};

const DealCountdown = memo(({ primaryColor }) => {
  const [secondsLeft, setSecondsLeft] = useState(8 * 3600 + 24 * 60 + 51);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 8 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex items-center gap-1.5 sm:gap-3">
      <span className="text-xs sm:text-lg font-extrabold mr-1" style={{ color: primaryColor }}>
        Ends In:
      </span>
      {[
        { val: hrs, unit: 'Hrs' },
        { val: mins, unit: 'Min' },
        { val: secs, unit: 'Sec' },
      ].map((t) => (
        <div
          key={t.unit}
          className="px-2 sm:px-4 py-1 sm:py-2.5 text-center min-w-[44px] sm:min-w-[68px] rounded-xl bg-[#050914] border-2 shadow-lg"
          style={{ borderColor: primaryColor }}
        >
          <div className="text-sm sm:text-2xl font-black text-white leading-tight tabular-nums">{t.val}</div>
          <div className="text-[9px] sm:text-sm font-extrabold uppercase" style={{ color: primaryColor }}>
            {t.unit}
          </div>
        </div>
      ))}
    </div>
  );
});

const ProductCard = memo(
  ({ product, isAdded, isWished, onAddToCart, onToggleWishlist, onSelectProduct, primaryColor }) => {
    const ratingVal = product.rating ? Number(product.rating).toFixed(1) : '4.8';
    const discountPct =
      product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : 0;

    return (
      <motion.article
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 350, damping: 24 }}
        onClick={() => onSelectProduct(product)}
        className="group cursor-pointer rounded-2xl bg-[#080d1a]/95 border-2 border-slate-800 hover:border-cyan-400 shadow-[0_10px_25px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col transform-gpu"
      >
        <div className="relative h-36 sm:h-56 overflow-hidden bg-[#04070f] border-b border-slate-800">
          <img
            src={resolveImageUrl(product.image || product.mainImage)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
          />
          <span
            className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 py-0.5 sm:px-3 sm:py-1 rounded-md sm:rounded-lg bg-[#04070f]/90 border text-[10px] sm:text-xs font-extrabold uppercase tracking-wide"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            {product.category}
          </span>

          {discountPct > 0 && (
            <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] sm:text-xs font-black uppercase shadow">
              {discountPct}% OFF
            </span>
          )}

          {product.countInStock === 0 && (
            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-red-600/90 text-white text-[10px] font-black uppercase">
              Out of Stock
            </span>
          )}

          <button
            type="button"
            aria-label="Toggle wishlist"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product._id);
            }}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#04070f]/90 border border-slate-700 hover:border-pink-400 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
          >
            <Heart
              className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
                isWished ? 'text-pink-400 fill-pink-400' : 'text-white hover:text-pink-300'
              }`}
            />
          </button>
        </div>

        <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1 sm:mb-2">
              <div className="flex items-center gap-0.5 sm:gap-1">
                <Star className="w-3 h-3 sm:w-4 sm:h-4 fill-cyan-400 text-cyan-400" />
                <span className="text-[11px] sm:text-sm font-bold text-slate-200 ml-0.5">{ratingVal}</span>
              </div>
              {product.brand && (
                <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-400 truncate max-w-[70px] sm:max-w-none">
                  {product.brand}
                </span>
              )}
            </div>

            <h3 className="line-clamp-1 text-sm sm:text-xl font-black text-white group-hover:text-cyan-300 transition-colors">
              {product.name}
            </h3>
            <p className="mt-1 sm:mt-2 line-clamp-2 text-[11px] sm:text-base text-slate-300 leading-snug sm:leading-relaxed font-medium">
              {product.description}
            </p>
          </div>

          <div className="mt-2.5 sm:mt-5 pt-2 sm:pt-4 border-t border-slate-800 flex items-center justify-between gap-1.5 sm:gap-2">
            <div>
              <span className="text-base sm:text-3xl font-black tracking-tight block" style={{ color: primaryColor }}>
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-[10px] sm:text-sm line-through text-slate-400 font-bold">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={product.countInStock === 0}
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              className={`flex items-center gap-1 sm:gap-2 px-2.5 py-1.5 sm:px-5 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-base font-black cursor-pointer active:scale-95 transition-all duration-150 disabled:opacity-40 ${
                isAdded
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.6)]'
                  : 'text-slate-950 shadow-lg'
              }`}
              style={
                !isAdded
                  ? { background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }
                  : undefined
              }
            >
              {isAdded ? (
                <>
                  <Check className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[3]" /> Added
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 sm:w-5 sm:h-5 stroke-[3]" /> Add
                </>
              )}
            </button>
          </div>
        </div>
      </motion.article>
    );
  }
);

function App() {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [banners, setBanners] = useState([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [storeConfig, setStoreConfig] = useState(null);
  const [themeSettings, setThemeSettings] = useState({
    primaryColor: '#22d3ee',
    secondaryColor: '#a855f7',
    bgColor: '#02040a',
  });

  // Filters & Sorting
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [maxPriceFilter, setMaxPriceFilter] = useState(50000);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // Cart, Save For Later, Wishlist, Recently Viewed
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('lornexCart')) || []);
  const [savedForLater, setSavedForLater] = useState(() => JSON.parse(localStorage.getItem('lornexSaved')) || []);
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('lornexWishlist')) || []);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => JSON.parse(localStorage.getItem('lornexRecent')) || []);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('userInfo')) || null);

  // Toast & Scroll-to-top
  const [toastMsg, setToastMsg] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Drawers & Modals
  const [showAdmin, setShowAdmin] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [cmsModalData, setCmsModalData] = useState(null);

  // User Orders & Profile Management
  const [userOrders, setUserOrders] = useState([]);
  const [profileTab, setProfileTab] = useState('orders');
  const [editProfileData, setEditProfileData] = useState({ name: '', mobile: '' });
  const [newAddress, setNewAddress] = useState({ fullName: '', phone: '', houseStreet: '', city: '', state: 'Kerala', pincode: '' });
  const [supportForm, setSupportForm] = useState({ name: '', email: '', mobile: '', category: 'Order Issue', subject: '', message: '' });
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  // Coupons
  const [copiedCode, setCopiedCode] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const mainScrollRef = useRef(null);
  const catalogRef = useRef(null);

  const triggerToast = useCallback((msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  }, []);

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '420787093514-nia5gokml7gmd1gk3e47sf9hgebbvq0o.apps.googleusercontent.com';

  // Persist Cart & Wishlist locally
  useEffect(() => {
    localStorage.setItem('lornexCart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('lornexSaved', JSON.stringify(savedForLater));
  }, [savedForLater]);

  useEffect(() => {
    localStorage.setItem('lornexWishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('lornexRecent', JSON.stringify(recentlyViewedIds));
  }, [recentlyViewedIds]);

  // Fetch Products, Home Banners & Store Config from Backend
  const fetchStoreData = useCallback(async () => {
    try {
      const [prodRes, homeRes, configRes] = await Promise.allSettled([
        axios.get(`${API_BASE}/api/products`, { timeout: 5000 }),
        axios.get(`${API_BASE}/api/store/home-data`, { timeout: 5000 }),
        axios.get(`${API_BASE}/api/store/config`, { timeout: 5000 }),
      ]);

      if (prodRes.status === 'fulfilled') {
        const data = prodRes.value.data;
        const items = Array.isArray(data) ? data : data.products || [];
        if (items.length > 0) setProducts(items);
      }

      if (homeRes.status === 'fulfilled' && homeRes.value.data) {
        const bList = homeRes.value.data.banners || [];
        setBanners(bList);
      }

      if (configRes.status === 'fulfilled' && configRes.value.data) {
        setStoreConfig(configRes.value.data);
        const tData = configRes.value.data.theme;
        if (tData) {
          setThemeSettings((prev) => ({
            primaryColor: tData.primaryColor || prev.primaryColor,
            secondaryColor: tData.secondaryColor || prev.secondaryColor,
            bgColor: tData.backgroundColor || tData.bgColor || prev.bgColor,
          }));
        }
      }
    } catch {
      // Keep defaults if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStoreData();
  }, [showAdmin, fetchStoreData]);

  // Fetch User Orders when Profile opens
  const fetchUserOrders = useCallback(async () => {
    if (!user?._id) return;
    try {
      const res = await axios.get(`${API_BASE}/api/orders/user/${user._id}`);
      setUserOrders(res.data || []);
    } catch {
      try {
        const allRes = await axios.get(`${API_BASE}/api/orders`);
        const matched = (allRes.data || []).filter(
          (o) => o.user === user._id || o.phone === user.mobile
        );
        setUserOrders(matched);
      } catch {
        setUserOrders([]);
      }
    }
  }, [user]);

  useEffect(() => {
    if (profileOpen && user) {
      setEditProfileData({ name: user.name || '', mobile: user.mobile || '' });
      fetchUserOrders();
    }
  }, [profileOpen, user, fetchUserOrders]);

  // Auto-rotate uploaded banners every 5 seconds
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  // Available Brands list
  const availableBrands = useMemo(() => {
    const bSet = new Set(products.map((p) => p.brand).filter(Boolean));
    return ['All', ...Array.from(bSet)];
  }, [products]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedBrand !== 'All' ||
    maxPriceFilter < 50000 ||
    searchQuery.trim() !== '';

  const resetAllFilters = useCallback(() => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPriceFilter(50000);
    setSearchQuery('');
    setSortBy('newest');
    triggerToast('Filters cleared');
  }, [triggerToast]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (selectedCategory !== 'All') {
      result = result.filter((item) => item.category === selectedCategory);
    }
    if (selectedBrand !== 'All') {
      result = result.filter((item) => item.brand === selectedBrand);
    }
    result = result.filter((item) => item.price <= maxPriceFilter);

    const query = searchQuery.trim().toLowerCase();
    if (query !== '') {
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          (item.brand && item.brand.toLowerCase().includes(query))
      );
    }

    if (sortBy === 'price_asc') result.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') result.sort((a, b) => b.price - a.price);
    else if (sortBy === 'popularity') result.sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5));

    return result;
  }, [selectedCategory, selectedBrand, maxPriceFilter, searchQuery, sortBy, products]);

  const dailyDeals = useMemo(() => products.slice(0, 4), [products]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p._id === id))
      .filter(Boolean)
      .slice(0, 4);
  }, [recentlyViewedIds, products]);

  const wishlistedProducts = useMemo(() => {
    return products.filter((p) => wishlist.includes(p._id));
  }, [products, wishlist]);

  const handleSelectProduct = useCallback(
    (product) => {
      setSelectedProduct(product);
      if (product?._id) {
        setRecentlyViewedIds((prev) => [product._id, ...prev.filter((id) => id !== product._id)].slice(0, 8));
        if (user?._id && !product._id.startsWith('lornex-')) {
          axios.post(`${API_BASE}/api/users/${user._id}/recently-viewed`, { productId: product._id }).catch(() => {});
        }
      }
    },
    [user]
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem('userInfo');
    setUser(null);
    setProfileOpen(false);
    triggerToast('Logged out successfully');
  }, [triggerToast]);

  const handleAddToCart = useCallback(
    (product, selectedVariant = {}) => {
      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item._id === product._id &&
            item.selectedColour === selectedVariant.selectedColour &&
            item.selectedSize === selectedVariant.selectedSize
        );
        if (existing) {
          return prev.map((item) =>
            item._id === product._id &&
            item.selectedColour === selectedVariant.selectedColour &&
            item.selectedSize === selectedVariant.selectedSize
              ? { ...item, qty: item.qty + 1 }
              : item
          );
        }
        return [...prev, { ...product, ...selectedVariant, qty: 1 }];
      });
      setAddedId(product._id);
      triggerToast(`Added ${product.name} to cart`);
      setTimeout(() => setAddedId(null), 700);
    },
    [triggerToast]
  );

  const handleBuyNow = useCallback((product, qty = 1, selectedVariant = {}) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + qty, ...selectedVariant } : item
        );
      }
      return [...prev, { ...product, ...selectedVariant, qty }];
    });
    setSelectedProduct(null);
    setCartOpen(false);
    setCheckoutOpen(true);
  }, []);

  const updateCartQty = useCallback((id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item._id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleSaveForLater = useCallback(
    (item) => {
      setCart((prev) => prev.filter((c) => c._id !== item._id));
      setSavedForLater((prev) => (prev.some((s) => s._id === item._id) ? prev : [...prev, item]));
      triggerToast('Saved for later');
    },
    [triggerToast]
  );

  const handleMoveToCart = useCallback(
    (item) => {
      setSavedForLater((prev) => prev.filter((s) => s._id !== item._id));
      setCart((prev) => [...prev, { ...item, qty: item.qty || 1 }]);
      triggerToast('Moved to cart');
    },
    [triggerToast]
  );

  const toggleWishlist = useCallback(
    (id) => {
      setWishlist((prev) => {
        const exists = prev.includes(id);
        triggerToast(exists ? 'Removed from Wishlist' : 'Added to Wishlist');
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      });
      if (user?._id && !id.startsWith('lornex-')) {
        axios.post(`${API_BASE}/api/users/${user._id}/wishlist`, { productId: id }).catch(() => {});
      }
    },
    [user, triggerToast]
  );

  // Coupon Apply
  const handleApplyCouponCode = useCallback(
    async (codeStr) => {
      const cleanCode = codeStr.trim().toUpperCase();
      if (!cleanCode) return;
      setCouponError('');
      const subTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

      try {
        const res = await axios.post(`${API_BASE}/api/admin/coupons/validate`, {
          code: cleanCode,
          orderAmount: subTotal,
        });
        if (res.data?.valid) {
          setAppliedCoupon({
            code: cleanCode,
            fixedDiscount: res.data.discount,
          });
          setCopiedCode(cleanCode);
          triggerToast(`Coupon ${cleanCode} applied!`);
          setTimeout(() => setCopiedCode(''), 1800);
          return;
        }
      } catch (err) {
        const fallback = DEFAULT_COUPONS.find((c) => c.code === cleanCode);
        if (fallback) {
          setAppliedCoupon(fallback);
          setCopiedCode(cleanCode);
          triggerToast(`Coupon ${cleanCode} applied!`);
          setTimeout(() => setCopiedCode(''), 1800);
          return;
        }
        setCouponError(err.response?.data?.message || 'Invalid coupon code');
      }
    },
    [cart, triggerToast]
  );

  const handleCopyCoupon = useCallback(
    (coupon) => {
      navigator.clipboard?.writeText(coupon.code);
      setCouponInput(coupon.code);
      handleApplyCouponCode(coupon.code);
    },
    [handleApplyCouponCode]
  );

  const { totalItems, subTotal, discountAmount, finalTotal } = useMemo(() => {
    const itemsCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const sub = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    let disc = 0;
    if (appliedCoupon) {
      disc =
        appliedCoupon.fixedDiscount !== undefined
          ? appliedCoupon.fixedDiscount
          : Math.round(sub * (appliedCoupon.discount || 0));
    }
    return {
      totalItems: itemsCount,
      subTotal: sub,
      discountAmount: disc,
      finalTotal: Math.max(0, sub - disc),
    };
  }, [cart, appliedCoupon]);

  const handleSelectCategory = useCallback((catName, shouldScroll = true) => {
    setSelectedCategory(catName);
    if (shouldScroll && catalogRef.current && mainScrollRef.current) {
      const containerTop = mainScrollRef.current.getBoundingClientRect().top;
      const targetTop = catalogRef.current.getBoundingClientRect().top;
      const offset = targetTop - containerTop + mainScrollRef.current.scrollTop - 16;
      mainScrollRef.current.scrollTo({ top: offset, behavior: 'smooth' });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    setSelectedCategory('All');
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleMainScroll = useCallback((e) => {
    setShowScrollTop(e.currentTarget.scrollTop > 400);
  }, []);

  // Cancel / Return Order Actions
  const handleCancelOrder = async (orderId) => {
    const reason = window.prompt('Enter reason for cancellation:');
    if (!reason) return;
    try {
      await axios.put(`${API_BASE}/api/orders/${orderId}/cancel`, { reason });
      fetchUserOrders();
      triggerToast('Order cancelled');
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to cancel order');
    }
  };

  const handleReturnOrder = async (orderId) => {
    const reason = window.prompt('Enter reason for return/refund:');
    if (!reason) return;
    try {
      await axios.put(`${API_BASE}/api/orders/${orderId}/return`, { reason });
      fetchUserOrders();
      triggerToast('Return requested');
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to request return');
    }
  };

  // Save Profile Update
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!user?._id) return;
    try {
      const res = await axios.put(`${API_BASE}/api/users/profile/${user._id}`, editProfileData);
      const updated = { ...user, ...res.data };
      localStorage.setItem('userInfo', JSON.stringify(updated));
      setUser(updated);
      triggerToast('Profile updated!');
    } catch {
      alert('Failed to update profile');
    }
  };

  // Add Delivery Address
  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!user?._id) return;
    try {
      const res = await axios.post(`${API_BASE}/api/users/${user._id}/addresses`, newAddress);
      const updated = { ...user, addresses: res.data };
      localStorage.setItem('userInfo', JSON.stringify(updated));
      setUser(updated);
      setNewAddress({ fullName: '', phone: '', houseStreet: '', city: '', state: 'Kerala', pincode: '' });
      triggerToast('Address saved!');
    } catch {
      alert('Failed to save address');
    }
  };

  // Submit Support Ticket
  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE}/api/store/support`, {
        ...supportForm,
        user: user?._id,
      });
      setSupportSubmitted(true);
      setSupportForm({ name: '', email: '', mobile: '', category: 'Order Issue', subject: '', message: '' });
    } catch {
      alert('Failed to submit ticket');
    }
  };

  const { primaryColor, secondaryColor, bgColor } = themeSettings;
  const activeBanner = banners[activeBannerIdx] || null;
  const whatsappNumber = storeConfig?.supportContact?.whatsappNumber || '+919876543210';
  const callNumber = storeConfig?.supportContact?.callNumber || '+919876543210';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {showAdmin ? (
        <div className="min-h-screen" style={{ backgroundColor: bgColor }}>
          <div className="bg-[#060b16] border-b border-cyan-500/30 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-3 text-white font-bold text-xl sm:text-2xl">
              <span
                className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-950"
                style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
              >
                <Zap className="w-6 h-6 fill-current" />
              </span>
              <span className="font-black tracking-wider text-white">LORNEX ADMIN</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAdmin(false)}
              className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border text-sm sm:text-lg font-extrabold cursor-pointer active:scale-95 transition-all"
              style={{ color: primaryColor, borderColor: primaryColor }}
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Store</span>
            </button>
          </div>
          <AdminDashboard />
        </div>
      ) : (
        <div
          id="top"
          style={{
            backgroundColor: bgColor,
            '--theme-primary': primaryColor,
            '--theme-secondary': secondaryColor,
          }}
          className="h-[100dvh] overflow-hidden flex flex-col text-white relative antialiased selection:bg-cyan-400 selection:text-slate-950"
        >
          {/* FLIPKART-STYLE FLOATING TOAST NOTIFICATION */}
          <AnimatePresence>
            {toastMsg && (
              <motion.div
                initial={{ opacity: 0, y: -30, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.92 }}
                className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] px-5 py-2.5 rounded-full bg-[#0b1326]/95 backdrop-blur-md border-2 shadow-[0_10px_30px_rgba(0,0,0,0.9)] flex items-center gap-2 text-sm font-black text-white whitespace-nowrap"
                style={{ borderColor: primaryColor }}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{toastMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ANIMATED ROTATING BACKGROUND LINES & COLOR SHIFT */}
          <style>{`
            @keyframes spinSlowLines {
              0% { transform: translate(-50%, -50%) rotate(0deg) scale(1.1); }
              50% { transform: translate(-50%, -50%) rotate(180deg) scale(1.25); }
              100% { transform: translate(-50%, -50%) rotate(360deg) scale(1.1); }
            }
            @keyframes hueShiftBg {
              0% { filter: hue-rotate(0deg); }
              50% { filter: hue-rotate(45deg); }
              100% { filter: hue-rotate(0deg); }
            }
            .rotating-bg-lines {
              position: fixed;
              top: 50%;
              left: 50%;
              width: 180vmax;
              height: 180vmax;
              pointer-events: none;
              z-index: 0;
              opacity: 0.22;
              background-image:
                repeating-linear-gradient(0deg, transparent, transparent 48px, var(--theme-primary) 49px, transparent 50px),
                repeating-linear-gradient(90deg, transparent, transparent 48px, var(--theme-secondary) 49px, transparent 50px),
                radial-gradient(circle at 30% 30%, var(--theme-primary) 0%, transparent 45%),
                radial-gradient(circle at 70% 70%, var(--theme-secondary) 0%, transparent 45%);
              animation: spinSlowLines 45s linear infinite, hueShiftBg 18s ease-in-out infinite;
            }
          `}</style>
          <div className="rotating-bg-lines" aria-hidden="true" />

          {/* Top Utility Bar */}
          <div className="relative z-30 shrink-0 py-1.5 sm:py-2 px-3 sm:px-4 bg-[#040812]/95 border-b border-slate-800 text-[11px] sm:text-base font-extrabold tracking-wide">
            <div className="max-w-[1440px] mx-auto flex items-center justify-between" style={{ color: primaryColor }}>
              <span className="flex items-center gap-1.5 sm:gap-2 truncate">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                FREE EXPRESS SHIPPING ABOVE ₹{storeConfig?.shipping?.freeShippingThreshold || 999}
              </span>
              <div className="hidden md:flex items-center gap-5 text-slate-100 text-sm">
                <button
                  type="button"
                  onClick={() => setSupportOpen(true)}
                  className="hover:text-cyan-300 cursor-pointer flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" style={{ color: primaryColor }} />
                  24/7 HELP & SUPPORT
                </button>
                <span style={{ color: primaryColor }}>·</span>
                <span>1-YEAR OFFICIAL WARRANTY</span>
              </div>
            </div>
          </div>

          {/* Main Fixed Header */}
          <header className="relative z-30 shrink-0 bg-[#060b16]/95 border-b border-slate-800 shadow-[0_8px_30px_rgba(0,0,0,0.85)]">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4">
              <button
                type="button"
                onClick={scrollToTop}
                className="flex items-center gap-2 sm:gap-3 cursor-pointer active:scale-95 transition-transform shrink-0"
              >
                <span
                  className="w-8 h-8 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-slate-950 shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                >
                  <Zap className="w-5 h-5 sm:w-7 sm:h-7 fill-current" />
                </span>
                <span className="text-xl sm:text-4xl font-black tracking-widest text-white">
                  LORNEX
                </span>
              </button>

              {/* Desktop Search Bar */}
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex-1 max-w-xl hidden sm:flex items-center"
                role="search"
              >
                <input
                  type="text"
                  aria-label="Search electronics"
                  placeholder="Search watches, ANC headphones, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-12 px-4 rounded-l-xl bg-[#0b1224] text-white placeholder-slate-400 border-2 border-slate-700 border-r-0 focus:border-cyan-400 focus:outline-none text-lg font-semibold transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="h-12 px-6 rounded-r-xl text-slate-950 font-black flex items-center justify-center cursor-pointer active:scale-95 transition-all"
                  style={{ background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }}
                >
                  <Search className="w-6 h-6 stroke-[2.5]" />
                </button>
              </form>

              <div className="flex items-center gap-1.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdmin(true)}
                  aria-label="Open Admin Dashboard"
                  className="flex items-center gap-2 p-2 sm:px-3.5 sm:py-3 rounded-xl bg-[#0b1326] hover:bg-slate-800 border text-sm sm:text-base font-black cursor-pointer active:scale-95 transition-all"
                  style={{ color: primaryColor, borderColor: primaryColor }}
                >
                  <LayoutDashboard className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden md:inline">Admin</span>
                </button>

                <button
                  type="button"
                  aria-label="Open Wishlist"
                  onClick={() => setWishlistOpen(true)}
                  className="relative hidden sm:flex items-center gap-2 px-3.5 py-3 rounded-xl bg-[#0b1326] hover:bg-slate-800 border border-slate-700 text-white text-base font-extrabold cursor-pointer active:scale-95 transition-all"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      wishlist.length > 0 ? 'text-pink-400 fill-pink-400' : 'text-slate-200'
                    }`}
                  />
                  <span className="hidden md:inline">{wishlist.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label={`Open cart with ${totalItems} items`}
                  className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 sm:px-3.5 sm:py-3 rounded-xl bg-[#0b1326] hover:bg-slate-800 border border-slate-700 text-white text-sm sm:text-base font-black cursor-pointer active:scale-95 transition-all"
                >
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: primaryColor }} />
                  <span className="text-sm sm:text-lg tabular-nums" style={{ color: primaryColor }}>
                    {totalItems}
                  </span>
                </button>

                {user ? (
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => setProfileOpen(true)}
                      className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 sm:px-3.5 sm:py-3 rounded-xl bg-[#0f1933] hover:bg-slate-800 border text-white text-xs sm:text-base font-extrabold cursor-pointer transition-all"
                      style={{ borderColor: primaryColor }}
                    >
                      <User className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: primaryColor }} />
                      <span className="max-w-[60px] sm:max-w-[110px] truncate">{user.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      title="Logout"
                      aria-label="Logout"
                      className="flex items-center justify-center p-2 sm:p-3 rounded-xl bg-[#0b1326] hover:bg-red-500/20 border border-slate-700 text-red-400 cursor-pointer active:scale-95 transition-colors"
                    >
                      <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-3 rounded-xl hover:brightness-110 text-white text-xs sm:text-base font-black cursor-pointer active:scale-95 transition-all shadow-lg"
                    style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                  >
                    <User className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Search Bar */}
            <div className="sm:hidden px-3 pb-2.5">
              <form onSubmit={(e) => e.preventDefault()} className="flex items-center" role="search">
                <input
                  type="text"
                  aria-label="Search electronics"
                  placeholder="Search watches, headphones, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-l-xl bg-[#0b1224] text-white placeholder-slate-400 border border-slate-700 border-r-0 focus:border-cyan-400 focus:outline-none text-sm font-semibold"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="h-10 px-4 rounded-r-xl text-slate-950 font-black flex items-center justify-center cursor-pointer active:scale-95"
                  style={{ background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }}
                >
                  <Search className="w-5 h-5 stroke-[2.5]" />
                </button>
              </form>
            </div>
          </header>

          {/* Body Wrapper */}
          <div className="flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-2.5 sm:px-6 py-3 sm:py-5 flex gap-6 relative z-10">
            {/* FIXED ANIMATED LEFT SIDEBAR (Desktop) */}
            <motion.aside
              aria-label="Category Sidebar Navigation"
              initial={false}
              animate={{ width: sidebarExpanded ? 255 : 78 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onMouseEnter={() => setSidebarExpanded(true)}
              onMouseLeave={() => setSidebarExpanded(false)}
              className="hidden lg:flex flex-col justify-between h-full shrink-0 py-4 px-3 z-30 select-none overflow-hidden rounded-3xl bg-[#070c18]/95 border-2 border-slate-800 shadow-[0_0_30px_rgba(0,0,0,0.9)] transform-gpu"
            >
              <div>
                <div className="flex items-center justify-between px-2 pb-4 mb-3 border-b border-slate-800">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <motion.span
                      whileHover={{ rotate: 180 }}
                      transition={{ duration: 0.4 }}
                      className="w-10 h-10 shrink-0 flex items-center justify-center rounded-xl text-slate-950"
                      style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                    >
                      <Zap className="w-6 h-6 fill-current" />
                    </motion.span>
                    <AnimatePresence>
                      {sidebarExpanded && (
                        <motion.span
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.2 }}
                          className="font-black tracking-wider text-lg text-white whitespace-nowrap"
                        >
                          LORNEX TECH
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
                    onClick={() => setSidebarExpanded((prev) => !prev)}
                    className="p-1 text-slate-200 hover:text-cyan-300 cursor-pointer"
                  >
                    {sidebarExpanded ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
                  </motion.button>
                </div>

                <nav className="flex flex-col gap-2">
                  {CATEGORY_VISUALS.map((item) => {
                    const Icon = item.icon;
                    const isActive = selectedCategory === item.name;
                    return (
                      <motion.button
                        key={item.name}
                        type="button"
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        onClick={() => handleSelectCategory(item.name, true)}
                        className={`relative flex items-center gap-3.5 px-3.5 py-3 rounded-2xl cursor-pointer text-left transition-colors duration-150 ${
                          isActive ? 'text-white' : 'text-slate-200 hover:text-white hover:bg-slate-900'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeSidebarPill"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute inset-0 rounded-2xl bg-[#0e1933] border -z-10"
                            style={{ borderColor: primaryColor }}
                          />
                        )}
                        <div className="shrink-0">
                          <Icon
                            className="w-6 h-6 transition-colors"
                            style={{ color: isActive ? primaryColor : '#e2e8f0' }}
                          />
                        </div>
                        <AnimatePresence>
                          {sidebarExpanded && (
                            <motion.span
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -8 }}
                              transition={{ duration: 0.18 }}
                              className={`text-lg whitespace-nowrap ${
                                isActive ? 'font-black' : 'font-bold'
                              }`}
                              style={{ color: isActive ? primaryColor : '#ffffff' }}
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </nav>
              </div>

              <div className="flex flex-col gap-1.5 pt-3 border-t border-slate-800">
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileTab('orders');
                      setProfileOpen(true);
                    }}
                    className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                  >
                    <Package className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                    {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">My Orders</span>}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setWishlistOpen(true)}
                  className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <Heart className="w-6 h-6 shrink-0 text-pink-400" />
                  {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">Wishlist ({wishlist.length})</span>}
                </button>

                <button
                  type="button"
                  onClick={() => setSupportOpen(true)}
                  className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <HelpCircle className="w-6 h-6 shrink-0" style={{ color: secondaryColor }} />
                  {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">Help & Support</span>}
                </button>

                <button
                  type="button"
                  onClick={() => setShowAdmin(true)}
                  className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <LayoutDashboard className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                  {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">Admin Panel</span>}
                </button>
              </div>
            </motion.aside>

            {/* INDEPENDENT SCROLLABLE CONTENT AREA */}
            <main
              ref={mainScrollRef}
              onScroll={handleMainScroll}
              className="flex-1 min-w-0 h-full overflow-y-auto pr-0.5 sm:pr-1 pb-24 lg:pb-6 flex flex-col gap-6 sm:gap-9 scroll-smooth"
            >
              {/* 1. DYNAMIC UPLOADED BANNERS OR DEFAULT HERO SECTION */}
              {activeBanner ? (
                <section
                  className="relative overflow-hidden rounded-3xl border-2 shadow-2xl shrink-0 min-h-[260px] sm:min-h-[400px] flex items-end p-5 sm:p-10 bg-[#081024]"
                  style={{ borderColor: primaryColor }}
                >
                  <img
                    src={resolveImageUrl(activeBanner.image || activeBanner.imageUrl)}
                    alt={activeBanner.title || 'Featured Banner'}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#02040a] via-[#02040a]/65 to-transparent" />

                  <div className="relative z-10 max-w-3xl">
                    <h1 className="text-2xl sm:text-6xl font-black text-white leading-tight">
                      {activeBanner.title || 'Next-Gen Electronics'}
                    </h1>
                    {(activeBanner.description || activeBanner.subtitle) && (
                      <p className="mt-2 sm:mt-3 text-sm sm:text-xl text-slate-100 font-semibold">
                        {activeBanner.description || activeBanner.subtitle}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('All', true)}
                      className="mt-4 sm:mt-6 inline-flex items-center gap-2 sm:gap-3 px-5 sm:px-8 py-2.5 sm:py-4 rounded-xl text-slate-950 font-black text-sm sm:text-lg uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
                      style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                    >
                      <span>{activeBanner.buttonText || 'Shop Now'}</span>
                      <ArrowRight className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5]" />
                    </button>
                  </div>

                  {banners.length > 1 && (
                    <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2">
                      {banners.map((b, idx) => (
                        <button
                          key={b._id || idx}
                          type="button"
                          onClick={() => setActiveBannerIdx(idx)}
                          aria-label={`Banner ${idx + 1}`}
                          className={`h-2.5 sm:h-3 rounded-full transition-all cursor-pointer ${
                            idx === activeBannerIdx ? 'w-7 sm:w-10' : 'w-2.5 sm:w-3 bg-white/40'
                          }`}
                          style={idx === activeBannerIdx ? { backgroundColor: primaryColor } : undefined}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ) : (
                <motion.section
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="relative overflow-hidden p-4 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center rounded-3xl bg-gradient-to-br from-[#081024]/95 via-[#0c142c]/95 to-[#140e2e]/95 border-2 shadow-2xl shrink-0 transform-gpu"
                  style={{ borderColor: primaryColor }}
                >
                  <div className="lg:col-span-7 flex flex-col items-start relative z-10">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                      <span
                        className="px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-white/10 border text-[11px] sm:text-base font-black tracking-wider uppercase"
                        style={{ color: primaryColor, borderColor: primaryColor }}
                      >
                        UP TO 45% OFF TECH
                      </span>
                      <span
                        className="px-2.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-white/10 border text-[11px] sm:text-base font-black tracking-wider uppercase"
                        style={{ color: secondaryColor, borderColor: secondaryColor }}
                      >
                        LIMITED TIME DROP
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-6xl font-black tracking-tight text-white leading-[1.12]">
                      Great Tech Finds.
                      <span className="block mt-1 sm:mt-2" style={{ color: primaryColor }}>
                        Unbeatable Prices.
                      </span>
                    </h1>

                    <p className="mt-2.5 sm:mt-5 max-w-xl text-xs sm:text-xl text-slate-200 leading-relaxed font-semibold">
                      Shop smarter with flagship AMOLED smart watches, studio ANC headphones, 4K drones, and high-speed GaN accessories.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('daily-deals');
                        if (el && mainScrollRef.current) {
                          mainScrollRef.current.scrollTo({ top: el.offsetTop - 20, behavior: 'smooth' });
                        }
                      }}
                      className="mt-4 sm:mt-8 inline-flex items-center gap-2 sm:gap-3 px-5 sm:px-8 py-2.5 sm:py-4 rounded-xl hover:brightness-110 active:scale-95 text-slate-950 font-black text-xs sm:text-lg uppercase tracking-wider shadow-xl cursor-pointer transform-gpu transition-all duration-150"
                      style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                    >
                      <span>Explore Today&apos;s Deals</span>
                      <ArrowRight className="w-4 h-4 sm:w-6 sm:h-6 stroke-[2.5]" />
                    </button>
                  </div>

                  <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4 relative z-10">
                    <div
                      onClick={() => handleSelectProduct(DEFAULT_PRODUCTS[1])}
                      className="p-2.5 sm:p-4 rounded-2xl bg-[#060b16] border-2 shadow-xl flex flex-col justify-between cursor-pointer transform-gpu transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.03]"
                      style={{ borderColor: primaryColor }}
                    >
                      <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                        <span
                          className="px-2 py-0.5 sm:px-3 sm:py-1 rounded-md text-slate-950 text-[10px] sm:text-sm font-black"
                          style={{ backgroundColor: primaryColor }}
                        >
                          -30%
                        </span>
                        <span className="text-[9px] sm:text-sm font-black" style={{ color: primaryColor }}>
                          TOP RATED
                        </span>
                      </div>
                      <img
                        src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=90"
                        alt="SonicPulse Headphones"
                        className="w-full h-24 sm:h-36 object-cover rounded-xl"
                      />
                      <p className="mt-2 sm:mt-3 font-black truncate text-white text-xs sm:text-lg">SonicPulse ANC</p>
                      <span className="font-black text-sm sm:text-xl" style={{ color: primaryColor }}>
                        ₹6,999
                      </span>
                    </div>

                    <div
                      onClick={() => handleSelectProduct(DEFAULT_PRODUCTS[0])}
                      className="p-2.5 sm:p-4 rounded-2xl bg-[#060b16] border-2 shadow-xl flex flex-col justify-between mt-3 sm:mt-5 cursor-pointer transform-gpu transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.03]"
                      style={{ borderColor: secondaryColor }}
                    >
                      <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                        <span
                          className="px-2 py-0.5 sm:px-3 sm:py-1 rounded-md text-white text-[10px] sm:text-sm font-black"
                          style={{ backgroundColor: secondaryColor }}
                        >
                          NEW
                        </span>
                        <span className="text-[9px] sm:text-sm font-black" style={{ color: secondaryColor }}>
                          AMOLED
                        </span>
                      </div>
                      <img
                        src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=90"
                        alt="ChronoX Pro Watch"
                        className="w-full h-24 sm:h-36 object-cover rounded-xl"
                      />
                      <p className="mt-2 sm:mt-3 font-black truncate text-white text-xs sm:text-lg">ChronoX Pro Watch</p>
                      <span className="font-black text-sm sm:text-xl" style={{ color: secondaryColor }}>
                        ₹4,999
                      </span>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* 2. SHOP BY CATEGORY */}
              <section aria-labelledby="category-heading" className="shrink-0">
                <div className="flex items-center justify-between mb-3.5 sm:mb-5">
                  <h2 id="category-heading" className="text-xl sm:text-4xl font-black text-white tracking-tight">
                    Shop By <span style={{ color: primaryColor }}>Category</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('All', false)}
                    className="cursor-pointer flex items-center gap-1 text-xs sm:text-lg font-black transition-colors"
                    style={{ color: primaryColor }}
                  >
                    <span>View All</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-4">
                  {CATEGORY_VISUALS.map((cat) => {
                    const isSelected = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => handleSelectCategory(cat.name, true)}
                        className={`group p-2.5 sm:p-4 text-left cursor-pointer flex flex-col rounded-2xl transform-gpu transition-all duration-150 hover:-translate-y-1 active:scale-95 ${
                          isSelected
                            ? 'bg-[#0e1933] border-2 shadow-xl'
                            : 'bg-[#080d1a]/95 border-2 border-slate-800 hover:border-cyan-400/60'
                        }`}
                        style={isSelected ? { borderColor: primaryColor } : undefined}
                      >
                        <div className="h-20 sm:h-32 w-full overflow-hidden mb-2 sm:mb-3.5 rounded-xl bg-slate-900">
                          <img
                            src={cat.image}
                            alt={cat.label}
                            loading="lazy"
                            className="w-full h-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <span
                          className="text-sm sm:text-xl font-black"
                          style={{ color: isSelected ? primaryColor : '#ffffff' }}
                        >
                          {cat.label}
                        </span>
                        <span className="text-[11px] sm:text-base font-bold text-slate-300 mt-0.5 sm:mt-1">{cat.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. DAILY DEALS SECTION */}
              {dailyDeals.length > 0 && (
                <section
                  id="daily-deals"
                  className="p-3.5 sm:p-8 rounded-3xl bg-gradient-to-r from-[#070d1f]/95 via-[#0c142d]/95 to-[#130d29]/95 border-2 shadow-xl shrink-0"
                  style={{ borderColor: secondaryColor }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
                    <div className="flex items-center gap-2.5 sm:gap-4">
                      <span
                        className="w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl text-slate-950 shadow-lg shrink-0"
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                      >
                        <Zap className="w-5 h-5 sm:w-7 sm:h-7 fill-current" />
                      </span>
                      <div>
                        <h2 className="text-xl sm:text-4xl font-black text-white">Daily Flash Deals</h2>
                        <p className="text-xs sm:text-lg font-semibold text-slate-200">Fresh electronics drops every 24 hours</p>
                      </div>
                    </div>

                    <DealCountdown primaryColor={primaryColor} />
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
                    {dailyDeals.map((deal) => {
                      const oldPrice = deal.originalPrice || Math.round(deal.price * 1.35);
                      const isAdded = addedId === deal._id;
                      return (
                        <div
                          key={deal._id}
                          onClick={() => handleSelectProduct(deal)}
                          className="group cursor-pointer p-2.5 sm:p-4 rounded-2xl bg-[#080d1a] border-2 border-slate-800 hover:border-cyan-400 flex flex-col justify-between shadow-lg transform-gpu transition-all duration-200 hover:-translate-y-1.5"
                        >
                          <div>
                            <div className="relative h-32 sm:h-48 overflow-hidden mb-2.5 sm:mb-3.5 rounded-xl bg-slate-900">
                              <img
                                src={resolveImageUrl(deal.image || deal.mainImage)}
                                alt={deal.name}
                                loading="lazy"
                                className="w-full h-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
                              />
                              <span
                                className="absolute top-2 left-2 px-2 py-0.5 sm:px-3 sm:py-1 rounded-md text-slate-950 text-[10px] sm:text-sm font-black shadow"
                                style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                              >
                                -26% OFF
                              </span>
                            </div>

                            <h3 className="line-clamp-1 text-sm sm:text-xl font-black text-white">{deal.name}</h3>

                            <div className="flex items-center gap-1 mt-1 sm:mt-2">
                              <Star className="w-3.5 h-3.5 sm:w-5 sm:h-5 fill-cyan-400 text-cyan-400" />
                              <span className="text-xs sm:text-base font-bold text-slate-200 ml-0.5">(4.9)</span>
                            </div>

                            <div className="flex items-baseline gap-2 mt-2 sm:mt-3">
                              <span className="text-base sm:text-3xl font-black" style={{ color: primaryColor }}>
                                ₹{deal.price.toLocaleString('en-IN')}
                              </span>
                              <span className="line-through text-[11px] sm:text-lg font-bold text-slate-400">
                                ₹{oldPrice.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddToCart(deal);
                            }}
                            className={`w-full mt-2.5 sm:mt-4 py-2 sm:py-3.5 rounded-xl flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-base font-black cursor-pointer active:scale-95 transition-all duration-150 ${
                              isAdded ? 'bg-emerald-500 text-slate-950' : 'text-slate-950'
                            }`}
                            style={
                              !isAdded
                                ? { background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }
                                : undefined
                            }
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-4 h-4 sm:w-5 sm:h-5 stroke-[3]" /> Added
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" /> Add
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 4. FULL POPULAR ELECTRONICS CATALOG WITH SORT & FILTERS */}
              <section ref={catalogRef} id="catalog" className="shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-5 pb-3 sm:pb-4 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl sm:text-4xl font-black text-white">
                      Popular <span style={{ color: primaryColor }}>Electronics</span>
                    </h2>
                    <p className="text-xs sm:text-lg font-semibold text-slate-200 mt-0.5 sm:mt-1">
                      Showing <strong className="font-black" style={{ color: primaryColor }}>{filteredProducts.length}</strong> verified items
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/60 text-red-300 text-xs sm:text-sm font-black cursor-pointer active:scale-95"
                      >
                        Clear Filters
                      </button>
                    )}

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      aria-label="Sort products"
                      className="px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#080d1a] border border-slate-700 text-white font-bold text-xs sm:text-base focus:outline-none focus:border-cyan-400 cursor-pointer"
                    >
                      <option value="newest">Sort: Newest</option>
                      <option value="popularity">Sort: Popularity</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setShowFilters((prev) => !prev)}
                      className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#080d1a] hover:bg-slate-800 border text-xs sm:text-base font-black cursor-pointer"
                      style={{ color: primaryColor, borderColor: primaryColor }}
                    >
                      <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>Filters</span>
                    </button>
                  </div>
                </div>

                {showFilters && (
                  <div className="mb-5 p-4 sm:p-5 rounded-2xl bg-[#080d1a] border border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs sm:text-sm font-black uppercase text-slate-300 mb-2">
                        Filter by Brand
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {availableBrands.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setSelectedBrand(b)}
                            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-black cursor-pointer ${
                              selectedBrand === b
                                ? 'text-slate-950'
                                : 'bg-slate-900 text-slate-200 border border-slate-700'
                            }`}
                            style={selectedBrand === b ? { backgroundColor: primaryColor } : undefined}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs sm:text-sm font-black uppercase text-slate-300 mb-2">
                        <span>Max Price</span>
                        <span style={{ color: primaryColor }}>₹{maxPriceFilter.toLocaleString('en-IN')}</span>
                      </div>
                      <input
                        type="range"
                        min="1000"
                        max="50000"
                        step="500"
                        value={maxPriceFilter}
                        onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                {/* Category Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 sm:mb-5" role="tablist">
                  {CATEGORY_VISUALS.map((cat) => {
                    const isActive = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.name}
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectCategory(cat.name, false)}
                        className={`px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-xl text-xs sm:text-base cursor-pointer whitespace-nowrap active:scale-95 transition-all duration-150 ${
                          isActive
                            ? 'text-slate-950 font-black shadow-lg'
                            : 'bg-[#080d1a] text-slate-100 hover:bg-slate-800 border border-slate-700 font-bold'
                        }`}
                        style={
                          isActive
                            ? { background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }
                            : undefined
                        }
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>

                {loading ? (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="p-3 sm:p-4 rounded-2xl bg-[#080d1a] border border-slate-800 animate-pulse"
                      >
                        <div className="h-36 sm:h-48 mb-3 rounded-xl bg-slate-800" />
                        <div className="h-5 w-3/4 mb-2 rounded bg-slate-800" />
                        <div className="h-8 w-full mt-3 rounded bg-slate-800" />
                      </div>
                    ))}
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="p-8 sm:p-12 rounded-3xl bg-[#080d1a] border border-slate-800 text-center flex flex-col items-center justify-center min-h-[240px]">
                    <PackageOpen className="w-12 h-12 sm:w-16 sm:h-16 mb-3" style={{ color: primaryColor }} />
                    <p className="text-lg sm:text-2xl font-black text-white">No matching electronics found</p>
                    <p className="mt-1.5 text-xs sm:text-lg text-slate-300">
                      Try clearing your search filter or resetting price/brand filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="mt-4 px-5 py-2.5 rounded-xl text-slate-950 font-black text-sm cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5 min-h-[300px]">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        isAdded={addedId === product._id}
                        isWished={wishlist.includes(product._id)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={toggleWishlist}
                        onSelectProduct={handleSelectProduct}
                        primaryColor={primaryColor}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* 5. RECENTLY VIEWED PRODUCTS */}
              {recentlyViewedProducts.length > 0 && (
                <section className="shrink-0">
                  <div className="flex items-center gap-2.5 sm:gap-3 mb-3.5 sm:mb-5">
                    <Clock className="w-5 h-5 sm:w-7 sm:h-7" style={{ color: secondaryColor }} />
                    <h2 className="text-xl sm:text-3xl font-black text-white">Recently Viewed</h2>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
                    {recentlyViewedProducts.map((product) => (
                      <ProductCard
                        key={`recent-${product._id}`}
                        product={product}
                        isAdded={addedId === product._id}
                        isWished={wishlist.includes(product._id)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={toggleWishlist}
                        onSelectProduct={handleSelectProduct}
                        primaryColor={primaryColor}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* 6. GRAB YOUR COUPONS SECTION */}
              {storeConfig?.showCoupons !== false && (
                <section className="p-4 sm:p-8 rounded-3xl bg-[#080d1a]/95 border-2 border-slate-800 shadow-xl shrink-0">
                  <div className="flex items-center gap-2.5 sm:gap-3 mb-4 sm:mb-6">
                    <Tag className="w-5 h-5 sm:w-7 sm:h-7" style={{ color: primaryColor }} />
                    <h2 className="text-xl sm:text-3xl font-black text-white">Grab Your Coupons</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
                    {DEFAULT_COUPONS.map((c) => {
                      const isCopied = copiedCode === c.code;
                      return (
                        <div
                          key={c.code}
                          className="p-3.5 sm:p-5 rounded-2xl bg-[#04070f] border-2 border-dashed flex items-center justify-between gap-3 transform-gpu transition-transform duration-150 hover:-translate-y-1"
                          style={{ borderColor: primaryColor }}
                        >
                          <div>
                            <span
                              className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-md bg-white/10 text-xs sm:text-base font-black inline-block mb-1 sm:mb-2"
                              style={{ color: primaryColor }}
                            >
                              {c.code}
                            </span>
                            <div className="text-lg sm:text-2xl font-black text-white">{c.title}</div>
                            <div className="text-xs sm:text-base font-bold text-slate-300 mt-0.5">{c.desc}</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyCoupon(c)}
                            className="px-3.5 sm:px-5 py-2 sm:py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border text-xs sm:text-base font-black flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0 active:scale-95 transition-all"
                            style={{ color: primaryColor, borderColor: primaryColor }}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" /> Applied
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4 sm:w-5 sm:h-5" /> Apply
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 7. FOOTER WITH CMS POLICY LINKS & SUPPORT */}
              <footer className="mt-2 py-5 sm:py-8 px-4 sm:px-6 rounded-3xl bg-[#050914]/95 border border-slate-800 text-slate-200 shrink-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 border-b border-slate-800">
                  <div>
                    <span className="text-xl sm:text-3xl font-black tracking-wider block" style={{ color: primaryColor }}>
                      LORNEX.
                    </span>
                    <p className="mt-2 text-xs sm:text-base text-slate-300 font-medium">
                      Flagship Electronics, Smart Watches & Next-Gen Tech Accessories with 1-Year Official Warranty.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm sm:text-lg font-black text-white mb-2.5 sm:mb-3">Policies & Info</h4>
                    <div className="flex flex-wrap gap-2 sm:gap-3 text-xs sm:text-sm font-bold">
                      {[
                        { label: 'About Us', key: 'aboutUs' },
                        { label: 'Privacy Policy', key: 'privacyPolicy' },
                        { label: 'Terms & Conditions', key: 'termsConditions' },
                        { label: 'Return & Refund', key: 'returnPolicy' },
                        { label: 'Shipping Policy', key: 'shippingPolicy' },
                      ].map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() =>
                            setCmsModalData({
                              title: item.label,
                              content:
                                storeConfig?.cmsPages?.[item.key] ||
                                'LORNEX Official Policy — 100% Genuine Products & Fast Support.',
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm sm:text-lg font-black text-white mb-2.5 sm:mb-3">Customer Support</h4>
                    <div className="flex flex-wrap gap-2 sm:gap-3">
                      <a
                        href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500 text-emerald-300 font-bold text-xs sm:text-sm"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                      <a
                        href={`tel:${callNumber}`}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600/20 border border-cyan-500 text-cyan-300 font-bold text-xs sm:text-sm"
                      >
                        <Phone className="w-4 h-4" /> Call
                      </a>
                      <button
                        type="button"
                        onClick={() => setSupportOpen(true)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600/20 border border-purple-500 text-purple-300 font-bold text-xs sm:text-sm cursor-pointer"
                      >
                        <HelpCircle className="w-4 h-4" /> Raise Ticket
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 sm:pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-base font-extrabold">
                  <span className="text-slate-400">© {new Date().getFullYear()} LORNEX Technologies. All rights reserved.</span>
                  <div className="flex items-center gap-4 sm:gap-6">
                    <span className="flex items-center gap-1.5 text-white">
                      <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: primaryColor }} /> Secure Checkout
                    </span>
                    <span className="flex items-center gap-1.5 text-white">
                      <Truck className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: secondaryColor }} /> Express Delivery
                    </span>
                  </div>
                </div>
              </footer>
            </main>
          </div>

          {/* FLOATING BACK TO TOP BUTTON */}
          <AnimatePresence>
            {showScrollTop && (
              <motion.button
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="fixed bottom-20 lg:bottom-8 right-4 sm:right-8 z-30 w-11 h-11 rounded-full bg-[#0b1326]/95 border-2 shadow-xl flex items-center justify-center cursor-pointer active:scale-90"
                style={{ borderColor: primaryColor, color: primaryColor }}
              >
                <ArrowUp className="w-5 h-5 stroke-[2.5]" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* MOBILE BOTTOM NAVIGATION BAR */}
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#060b16]/95 backdrop-blur-md border-t border-slate-800 px-2 py-2 flex items-center justify-around shadow-[0_-8px_25px_rgba(0,0,0,0.8)]"
          >
            <button
              type="button"
              onClick={scrollToTop}
              className="flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-bold text-slate-200 active:scale-90 transition-transform"
              style={{ color: selectedCategory === 'All' ? primaryColor : undefined }}
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCategory('All', true)}
              className="flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-bold text-slate-200 active:scale-90 transition-transform"
            >
              <Cpu className="w-5 h-5" />
              <span>Catalog</span>
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="relative flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-bold text-slate-200 active:scale-90 transition-transform"
            >
              <Heart className={`w-5 h-5 ${wishlist.length > 0 ? 'text-pink-400 fill-pink-400' : ''}`} />
              <span>Wishlist</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-bold text-slate-200 active:scale-90 transition-transform"
            >
              <ShoppingCart className="w-5 h-5" style={{ color: primaryColor }} />
              <span>Cart ({totalItems})</span>
            </button>

            <button
              type="button"
              onClick={() => (user ? setProfileOpen(true) : setShowAuth(true))}
              className="flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-bold text-slate-200 active:scale-90 transition-transform"
            >
              <User className="w-5 h-5" />
              <span>{user ? 'Account' : 'Sign In'}</span>
            </button>
          </nav>

          {/* SLIDE-OVER SHOPPING CART DRAWER */}
          <AnimatePresence>
            {cartOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setCartOpen(false)}
                  className="fixed inset-0 z-50 bg-black/80"
                />
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  aria-label="Shopping Cart Drawer"
                  className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 flex flex-col bg-[#080d1a] border-l-2 shadow-2xl text-white transform-gpu"
                  style={{ borderColor: primaryColor }}
                >
                  <div className="p-5 flex items-center justify-between border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <ShoppingCart className="w-7 h-7" style={{ color: primaryColor }} />
                      <h2 className="text-2xl font-black text-white">Your Cart ({totalItems})</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCartOpen(false)}
                      className="p-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
                    {cart.length === 0 ? (
                      <div className="my-auto text-center p-6">
                        <PackageOpen className="w-16 h-16 mx-auto mb-3" style={{ color: primaryColor }} />
                        <p className="text-2xl font-black text-white">Your cart is empty</p>
                      </div>
                    ) : (
                      cart.map((item) => (
                        <div
                          key={`${item._id}-${item.selectedColour}-${item.selectedSize}`}
                          className="p-4 rounded-2xl bg-[#04070f] border border-slate-800 flex items-center gap-4"
                        >
                          <img
                            src={resolveImageUrl(item.image || item.mainImage)}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-xl shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="truncate text-lg font-black text-white">{item.name}</h4>
                            {(item.selectedColour || item.selectedSize) && (
                              <p className="text-xs font-bold text-slate-400">
                                {item.selectedColour} {item.selectedSize && `• ${item.selectedSize}`}
                              </p>
                            )}
                            <div className="text-xl font-black mt-1" style={{ color: primaryColor }}>
                              ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </div>
                            <div className="flex items-center justify-between mt-2.5">
                              <div className="flex items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item._id, -1)}
                                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="text-lg font-black">{item.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item._id, 1)}
                                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleSaveForLater(item)}
                                className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                <Bookmark className="w-3.5 h-3.5" /> Save for later
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item._id, -item.qty)}
                            className="p-2 text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      ))
                    )}

                    {savedForLater.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-800">
                        <h3 className="text-base font-black text-slate-300 mb-3">
                          Saved for Later ({savedForLater.length})
                        </h3>
                        <div className="flex flex-col gap-3">
                          {savedForLater.map((item) => (
                            <div
                              key={`saved-${item._id}`}
                              className="p-3 rounded-xl bg-[#04070f] border border-slate-800 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-bold text-white text-sm">{item.name}</p>
                                <span className="text-sm font-black" style={{ color: primaryColor }}>
                                  ₹{item.price.toLocaleString('en-IN')}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleMoveToCart(item)}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-black text-cyan-300 cursor-pointer shrink-0"
                              >
                                Move to Cart
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="p-5 border-t border-slate-800 bg-[#04070f]">
                      <div className="flex gap-2 mb-3">
                        <input
                          type="text"
                          placeholder="Enter Coupon (e.g. SAVE10)"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0b1224] border border-slate-700 text-white text-sm font-bold uppercase focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyCouponCode(couponInput)}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-black cursor-pointer"
                          style={{ color: primaryColor }}
                        >
                          Apply
                        </button>
                      </div>
                      {couponError && <p className="text-xs text-red-400 font-bold mb-2">{couponError}</p>}

                      {appliedCoupon && (
                        <div
                          className="flex items-center justify-between mb-3 px-4 py-2 rounded-xl bg-white/10 border text-sm"
                          style={{ borderColor: primaryColor }}
                        >
                          <span className="font-black" style={{ color: primaryColor }}>
                            Coupon: {appliedCoupon.code}
                          </span>
                          <span className="text-emerald-400 font-black">
                            -₹{discountAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xl font-black text-slate-100">Total Payable</span>
                        <span className="text-3xl font-black" style={{ color: primaryColor }}>
                          ₹{finalTotal.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          setCheckoutOpen(true);
                        }}
                        className="w-full py-4 rounded-xl hover:brightness-110 active:scale-95 text-slate-950 font-black text-lg uppercase tracking-wider cursor-pointer transition-all"
                        style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  )}
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* WISHLIST DRAWER */}
          <AnimatePresence>
            {wishlistOpen && (
              <>
                <div onClick={() => setWishlistOpen(false)} className="fixed inset-0 z-50 bg-black/80" />
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 flex flex-col bg-[#080d1a] border-l-2 border-pink-500 shadow-2xl text-white transform-gpu"
                >
                  <div className="p-5 flex items-center justify-between border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <Heart className="w-7 h-7 text-pink-400 fill-pink-400" />
                      <h2 className="text-2xl font-black">My Wishlist ({wishlistedProducts.length})</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWishlistOpen(false)}
                      className="p-2 rounded-full bg-slate-900 text-white cursor-pointer"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
                    {wishlistedProducts.length === 0 ? (
                      <p className="text-center text-slate-400 my-auto text-lg font-bold">No items in your wishlist yet.</p>
                    ) : (
                      wishlistedProducts.map((item) => (
                        <div key={item._id} className="p-4 rounded-2xl bg-[#04070f] border border-slate-800 flex items-center gap-4">
                          <img src={resolveImageUrl(item.image)} alt={item.name} className="w-20 h-20 object-cover rounded-xl" />
                          <div className="flex-1 min-w-0">
                            <h4 className="truncate font-black text-white">{item.name}</h4>
                            <p className="text-lg font-black mt-1" style={{ color: primaryColor }}>
                              ₹{item.price.toLocaleString('en-IN')}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                handleAddToCart(item);
                                setWishlistOpen(false);
                                setCartOpen(true);
                              }}
                              className="mt-2 px-4 py-1.5 rounded-lg text-slate-950 font-black text-xs cursor-pointer"
                              style={{ backgroundColor: primaryColor }}
                            >
                              Move to Cart
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(item._id)}
                            className="p-2 text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* USER PROFILE, ADDRESSES & MY ORDERS MODAL */}
          {profileOpen && user && (
            <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
              <div className="bg-[#080d1a] border-2 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-white" style={{ borderColor: primaryColor }}>
                <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-[#050914]">
                  <div className="flex items-center gap-3">
                    <User className="w-7 h-7" style={{ color: primaryColor }} />
                    <div>
                      <h2 className="text-2xl font-black">{user.name}</h2>
                      <p className="text-sm text-slate-400">{user.email || user.mobile} • Reward Points: <strong style={{ color: primaryColor }}>{user.rewardPoints || 0}</strong></p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setProfileOpen(false)} className="p-2 rounded-full bg-slate-900 cursor-pointer">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex border-b border-slate-800 bg-[#060b16] px-5 gap-4 overflow-x-auto">
                  {[
                    { id: 'orders', label: 'My Orders & Tracking', icon: Package },
                    { id: 'addresses', label: 'Delivery Addresses', icon: MapPin },
                    { id: 'settings', label: 'Edit Profile', icon: User },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setProfileTab(tab.id)}
                        className={`flex items-center gap-2 py-3.5 px-3 border-b-2 font-black text-sm sm:text-base whitespace-nowrap cursor-pointer ${
                          profileTab === tab.id ? 'text-white' : 'border-transparent text-slate-400'
                        }`}
                        style={profileTab === tab.id ? { borderColor: primaryColor, color: primaryColor } : undefined}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                  {profileTab === 'orders' && (
                    <div className="flex flex-col gap-4">
                      {userOrders.length === 0 ? (
                        <p className="text-center text-slate-400 py-10 text-lg font-bold">No orders placed yet.</p>
                      ) : (
                        userOrders.map((ord) => (
                          <div key={ord._id} className="p-5 rounded-2xl bg-[#04070f] border border-slate-800">
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                              <div>
                                <span className="text-xs font-black uppercase text-slate-400">
                                  Invoice: {ord.invoiceNumber || ord._id.slice(-8).toUpperCase()}
                                </span>
                                <p className="text-lg font-black text-white mt-0.5">
                                  ₹{ord.totalAmount?.toLocaleString('en-IN')} • <span className="text-sm font-bold text-slate-300">{ord.paymentMethod || 'COD'} ({ord.paymentStatus || 'Pending'})</span>
                                </p>
                              </div>
                              <span
                                className="px-4 py-1.5 rounded-full text-sm font-black uppercase"
                                style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                              >
                                {ord.status}
                              </span>
                            </div>

                            <div className="py-3 space-y-1">
                              {ord.items?.map((it, i) => (
                                <div key={i} className="text-sm text-slate-200 flex justify-between">
                                  <span>{it.name} × {it.quantity}</span>
                                  <span className="font-bold">₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-2 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  {ord.trackingHistory?.[ord.trackingHistory.length - 1]?.message || `Current Status: ${ord.status}`}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                {['Pending', 'Processing'].includes(ord.status) && (
                                  <button
                                    type="button"
                                    onClick={() => handleCancelOrder(ord._id)}
                                    className="px-3.5 py-1.5 rounded-lg bg-red-500/20 border border-red-500 text-red-300 text-xs font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <XCircle className="w-4 h-4" /> Cancel Order
                                  </button>
                                )}
                                {ord.status === 'Delivered' && (
                                  <button
                                    type="button"
                                    onClick={() => handleReturnOrder(ord._id)}
                                    className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500 text-amber-300 text-xs font-black flex items-center gap-1 cursor-pointer"
                                  >
                                    <RotateCcw className="w-4 h-4" /> Return / Refund
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {profileTab === 'addresses' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <form onSubmit={handleAddAddress} className="p-5 rounded-2xl bg-[#04070f] border border-slate-800 space-y-3">
                        <h3 className="text-lg font-black text-white">Add New Address</h3>
                        <input required placeholder="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                        <input required placeholder="Phone Number" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                        <input required placeholder="House / Street / Landmark" value={newAddress.houseStreet} onChange={(e) => setNewAddress({ ...newAddress, houseStreet: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                        <div className="grid grid-cols-2 gap-2">
                          <input required placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                          <input required placeholder="Pincode" value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                        </div>
                        <button type="submit" className="w-full py-3 rounded-xl text-slate-950 font-black cursor-pointer" style={{ backgroundColor: primaryColor }}>
                          Save Address
                        </button>
                      </form>

                      <div className="space-y-3">
                        <h3 className="text-lg font-black text-white">Saved Addresses</h3>
                        {(user.addresses || []).length === 0 ? (
                          <p className="text-slate-400 text-sm">No saved addresses yet.</p>
                        ) : (
                          user.addresses.map((addr, idx) => (
                            <div key={addr._id || idx} className="p-4 rounded-2xl bg-[#04070f] border border-slate-800">
                              <p className="font-black text-white">{addr.fullName} ({addr.phone})</p>
                              <p className="text-sm text-slate-300 mt-1">{addr.houseStreet}, {addr.city} - {addr.pincode}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {profileTab === 'settings' && (
                    <form onSubmit={handleUpdateProfile} className="max-w-md space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-300 mb-1">Full Name</label>
                        <input value={editProfileData.name} onChange={(e) => setEditProfileData({ ...editProfileData, name: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-300 mb-1">Mobile Number</label>
                        <input value={editProfileData.mobile} onChange={(e) => setEditProfileData({ ...editProfileData, mobile: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                      </div>
                      <button type="submit" className="px-6 py-3 rounded-xl text-slate-950 font-black cursor-pointer" style={{ backgroundColor: primaryColor }}>
                        Update Profile
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMER SUPPORT & HELP CENTER MODAL */}
          {supportOpen && (
            <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
              <div className="bg-[#080d1a] border-2 rounded-3xl w-full max-w-lg p-6 text-white" style={{ borderColor: primaryColor }}>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <HelpCircle className="w-7 h-7" style={{ color: primaryColor }} />
                    <h2 className="text-2xl font-black">Help Center & Support</h2>
                  </div>
                  <button type="button" onClick={() => { setSupportOpen(false); setSupportSubmitted(false); }} className="p-2 rounded-full bg-slate-900 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {supportSubmitted ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-16 h-16 mx-auto text-emerald-400" />
                    <h3 className="text-2xl font-black">Support Ticket Submitted!</h3>
                    <p className="text-slate-300">Our LORNEX support team will contact you shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSupportSubmit} className="mt-4 space-y-3">
                    <input required placeholder="Your Name" value={supportForm.name} onChange={(e) => setSupportForm({ ...supportForm, name: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required type="email" placeholder="Email" value={supportForm.email} onChange={(e) => setSupportForm({ ...supportForm, email: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                      <input placeholder="Mobile Number" value={supportForm.mobile} onChange={(e) => setSupportForm({ ...supportForm, mobile: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                    </div>
                    <select value={supportForm.category} onChange={(e) => setSupportForm({ ...supportForm, category: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white">
                      <option value="Order Issue">Order Issue</option>
                      <option value="Return & Refund">Return & Refund</option>
                      <option value="Payment">Payment Issue</option>
                      <option value="Product Query">Product Query</option>
                      <option value="Complaint">Complaint</option>
                    </select>
                    <input required placeholder="Subject" value={supportForm.subject} onChange={(e) => setSupportForm({ ...supportForm, subject: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                    <textarea required rows="3" placeholder="Describe your issue..." value={supportForm.message} onChange={(e) => setSupportForm({ ...supportForm, message: e.target.value })} className="w-full p-3 rounded-xl bg-[#0b1224] border border-slate-700 text-white" />
                    <button type="submit" className="w-full py-3.5 rounded-xl text-slate-950 font-black uppercase cursor-pointer" style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}>
                      Submit Support Ticket
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* CMS POLICY PAGE MODAL */}
          {cmsModalData && (
            <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
              <div className="bg-[#080d1a] border-2 rounded-3xl w-full max-w-lg p-6 text-white" style={{ borderColor: primaryColor }}>
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Info className="w-6 h-6" style={{ color: primaryColor }} />
                    <h3 className="text-2xl font-black">{cmsModalData.title}</h3>
                  </div>
                  <button type="button" onClick={() => setCmsModalData(null)} className="p-2 rounded-full bg-slate-900 cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="mt-4 text-lg text-slate-200 leading-relaxed whitespace-pre-line">
                  {cmsModalData.content}
                </p>
              </div>
            </div>
          )}

          {/* PRODUCT DETAILS MODAL */}
          <ProductDetailsModal
            product={selectedProduct}
            isOpen={Boolean(selectedProduct)}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            isWished={selectedProduct ? wishlist.includes(selectedProduct._id) : false}
            onToggleWishlist={toggleWishlist}
            user={user}
          />

          {/* CHECKOUT & PAYMENT MODAL */}
          <CheckoutModal
            isOpen={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            cart={cart}
            subTotal={subTotal}
            totalAmount={finalTotal}
            discountAmount={discountAmount}
            appliedCoupon={appliedCoupon}
            user={user}
            storeConfig={storeConfig}
            onOrderComplete={() => {
              setCart([]);
              setAppliedCoupon(null);
            }}
          />

          {/* LOGIN & REGISTER MODAL */}
          <AuthModal
            isOpen={showAuth}
            onClose={() => setShowAuth(false)}
            onLoginSuccess={(data) => setUser(data)}
          />
        </div>
      )}
    </GoogleOAuthProvider>
  );
}

export default App;