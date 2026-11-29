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
  Gift,
  Crown,
  Tag,
  Copy,
  X,
  Trash2,
  ShieldCheck,
  Truck,
  ArrowRight,
  Sparkles,
  LayoutDashboard,
  ArrowLeft,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000';

const DEFAULT_PRODUCTS = [
  {
    _id: 'lornex-1',
    name: 'ChronoX Pro AMOLED Smart Watch',
    category: 'Smart Watches',
    price: 4999,
    description: '1.96" Always-On AMOLED display, Bluetooth calling, 100+ sports modes, and 10-day battery life.',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-2',
    name: 'SonicPulse Studio ANC Headphones',
    category: 'Audio',
    price: 6999,
    description: 'Hybrid Active Noise Cancellation up to 45dB, Hi-Res spatial audio, and 60-hour playtime.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-3',
    name: 'AeroVision 4K Horizon Drone',
    category: 'Gadgets',
    price: 18499,
    description: '3-axis stabilized 4K UHD camera, 32-minute flight time, and intelligent obstacle avoidance.',
    image: 'https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-4',
    name: 'MechaKey RGB Wireless Keyboard',
    category: 'Accessories',
    price: 3799,
    description: 'Hot-swappable tactile switches, per-key customizable RGB, and tri-mode wireless connectivity.',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-5',
    name: 'Apex Titanium GPS Watch',
    category: 'Smart Watches',
    price: 7499,
    description: 'Aerospace-grade titanium bezel, dual-band GPS tracking, sapphire glass, and 5ATM waterproof.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-6',
    name: 'BassCore Pro Wireless Earbuds',
    category: 'Audio',
    price: 2499,
    description: '11mm titanium drivers, ultra-low 40ms gaming latency, quad-mic ENC, and wireless charging case.',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-7',
    name: 'Lornex Smart Ring Gen-2',
    category: 'Gadgets',
    price: 5999,
    description: '24/7 sleep, HRV, and SpO2 health tracking inside an ultra-lightweight sleek titanium shell.',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&q=95',
  },
  {
    _id: 'lornex-8',
    name: 'VoltCharge 100W GaN Fast Hub',
    category: 'Accessories',
    price: 2199,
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

const COUPONS = [
  { code: 'SAVE10', title: '10% OFF', desc: 'Min. Order ₹1,999', discount: 0.1 },
  { code: 'FREESHIP', title: 'Free Express', desc: 'On Orders ₹999+', discount: 0 },
  { code: 'TECH20', title: '20% OFF', desc: 'VIP Tech Bundles', discount: 0.2 },
];

// Helper to resolve uploaded image paths from backend/uploads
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
    <div className="flex items-center gap-3">
      <span className="text-lg font-extrabold mr-1" style={{ color: primaryColor }}>
        Ends In:
      </span>
      {[
        { val: hrs, unit: 'Hrs' },
        { val: mins, unit: 'Min' },
        { val: secs, unit: 'Sec' },
      ].map((t) => (
        <div
          key={t.unit}
          className="px-4 py-2.5 text-center min-w-[68px] rounded-xl bg-[#050914] border-2 shadow-lg"
          style={{ borderColor: primaryColor }}
        >
          <div className="text-2xl font-black text-white leading-tight tabular-nums">{t.val}</div>
          <div className="text-sm font-extrabold uppercase" style={{ color: primaryColor }}>
            {t.unit}
          </div>
        </div>
      ))}
    </div>
  );
});

const ProductCard = memo(
  ({ product, isAdded, isWished, onAddToCart, onToggleWishlist, onSelectProduct, primaryColor }) => {
    return (
      <article
        onClick={() => onSelectProduct(product)}
        className="group cursor-pointer rounded-2xl bg-[#080d1a]/95 border-2 border-slate-800 hover:border-cyan-400 shadow-[0_10px_25px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col transform-gpu transition-all duration-200 hover:-translate-y-1.5"
      >
        <div className="relative h-56 overflow-hidden bg-[#04070f] border-b border-slate-800">
          <img
            src={resolveImageUrl(product.image)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
          />
          <span
            className="absolute top-3 left-3 px-3.5 py-1.5 rounded-lg bg-[#04070f] border text-sm font-extrabold uppercase tracking-wide"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            {product.category}
          </span>

          <button
            type="button"
            aria-label="Toggle wishlist"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product._id);
            }}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#04070f] border border-slate-700 hover:border-pink-400 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
          >
            <Heart
              className={`w-5 h-5 transition-colors ${
                isWished ? 'text-pink-400 fill-pink-400' : 'text-white hover:text-pink-300'
              }`}
            />
          </button>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-2.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-5 h-5 fill-cyan-400 text-cyan-400" />
              ))}
              <span className="text-base font-bold text-slate-200 ml-1">(4.8)</span>
            </div>

            <h3 className="line-clamp-1 text-xl font-black text-white group-hover:text-cyan-300 transition-colors">
              {product.name}
            </h3>
            <p className="mt-2 line-clamp-2 text-base text-slate-200 leading-relaxed font-medium">
              {product.description}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
            <span className="text-3xl font-black tracking-tight" style={{ color: primaryColor }}>
              ₹{product.price.toLocaleString('en-IN')}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl text-base font-black cursor-pointer active:scale-95 transition-all duration-150 ${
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
                  <Check className="w-5 h-5 stroke-[3]" /> Added
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 stroke-[3]" /> Add
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    );
  }
);

function App() {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [banners, setBanners] = useState([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [themeSettings, setThemeSettings] = useState({
    primaryColor: '#22d3ee',
    secondaryColor: '#a855f7',
    bgColor: '#02040a',
  });

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [addedId, setAddedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('userInfo')) || null);

  const [showAdmin, setShowAdmin] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const mainScrollRef = useRef(null);
  const catalogRef = useRef(null);

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '1065874219023-lornexfallbackclientid.apps.googleusercontent.com';

  // Fetch Products, Banners, and Live Theme from Backend
  const fetchStoreData = useCallback(async () => {
    try {
      const [prodRes, bannerRes, themeRes] = await Promise.allSettled([
        axios.get(`${API_BASE}/api/products`, { timeout: 3000 }),
        axios.get(`${API_BASE}/api/banners`, { timeout: 3000 }),
        axios.get(`${API_BASE}/api/theme`, { timeout: 3000 }),
      ]);

      if (prodRes.status === 'fulfilled') {
        const data = prodRes.value.data;
        const items = Array.isArray(data) ? data : data.products || [];
        if (items.length > 0) setProducts(items);
      }

      if (bannerRes.status === 'fulfilled') {
        const bData = bannerRes.value.data;
        const bList = Array.isArray(bData) ? bData : bData.banners || [];
        setBanners(bList);
      }

      if (themeRes.status === 'fulfilled' && themeRes.value.data) {
        const tData = themeRes.value.data.theme || themeRes.value.data;
        setThemeSettings((prev) => ({
          primaryColor: tData.primaryColor || prev.primaryColor,
          secondaryColor: tData.secondaryColor || prev.secondaryColor,
          bgColor: tData.bgColor || tData.backgroundColor || prev.bgColor,
        }));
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

  // Auto-rotate uploaded banners every 5 seconds
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (selectedCategory !== 'All') {
      result = result.filter((item) => item.category === selectedCategory);
    }
    const query = searchQuery.trim().toLowerCase();
    if (query !== '') {
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
      );
    }
    return result;
  }, [selectedCategory, searchQuery, products]);

  const dailyDeals = useMemo(() => products.slice(0, 4), [products]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('userInfo');
    setUser(null);
  }, []);

  const handleAddToCart = useCallback((product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setAddedId(product._id);
    setTimeout(() => setAddedId(null), 700);
  }, []);

  const handleBuyNow = useCallback((product, qty) => {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [...prev, { ...product, qty }];
    });
    setSelectedProduct(null);
    setCartOpen(true);
  }, []);

  const updateCartQty = useCallback((id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item._id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const toggleWishlist = useCallback((id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleCopyCoupon = useCallback((coupon) => {
    navigator.clipboard?.writeText(coupon.code);
    setCopiedCode(coupon.code);
    setAppliedCoupon(coupon);
    setTimeout(() => setCopiedCode(''), 1800);
  }, []);

  const { totalItems, discountAmount, finalTotal } = useMemo(() => {
    const itemsCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const sub = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const disc = appliedCoupon ? Math.round(sub * appliedCoupon.discount) : 0;
    return {
      totalItems: itemsCount,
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

  const { primaryColor, secondaryColor, bgColor } = themeSettings;
  const activeBanner = banners[activeBannerIdx] || null;

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {showAdmin ? (
        <div className="min-h-screen" style={{ backgroundColor: bgColor }}>
          <div className="bg-[#060b16] border-b border-cyan-500/30 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-3 text-white font-bold text-2xl">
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
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border text-lg font-extrabold cursor-pointer active:scale-95 transition-all"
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
          className="h-screen overflow-hidden flex flex-col text-white relative antialiased selection:bg-cyan-400 selection:text-slate-950"
        >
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
              opacity: 0.24;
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
          <div className="relative z-30 shrink-0 py-3 px-4 bg-[#040812]/95 border-b border-slate-800 text-base font-extrabold tracking-wide">
            <div className="max-w-[1440px] mx-auto flex items-center justify-between" style={{ color: primaryColor }}>
              <span className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5" />
                FREE EXPRESS SHIPPING ON ELECTRONICS ORDERS ABOVE ₹999
              </span>
              <div className="hidden md:flex items-center gap-5 text-slate-100 text-base">
                <span>24/7 TECH SUPPORT</span>
                <span style={{ color: primaryColor }}>·</span>
                <span>1-YEAR OFFICIAL WARRANTY</span>
              </div>
            </div>
          </div>

          {/* Main Fixed Header */}
          <header className="relative z-30 shrink-0 bg-[#060b16]/95 border-b border-slate-800 shadow-[0_8px_30px_rgba(0,0,0,0.85)]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={scrollToTop}
                className="flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
              >
                <span
                  className="w-11 h-11 flex items-center justify-center rounded-xl text-slate-950 shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                >
                  <Zap className="w-7 h-7 fill-current" />
                </span>
                <span className="text-3xl sm:text-4xl font-black tracking-widest text-white">
                  LORNEX
                </span>
              </button>

              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex-1 max-w-xl hidden sm:flex items-center"
                role="search"
              >
                <input
                  type="text"
                  aria-label="Search electronics"
                  placeholder="Search smart watches, ANC headphones, drones..."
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

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdmin(true)}
                  aria-label="Open Admin Dashboard"
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0b1326] hover:bg-slate-800 border text-base font-black cursor-pointer active:scale-95 transition-all"
                  style={{ color: primaryColor, borderColor: primaryColor }}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="hidden md:inline">Admin</span>
                </button>

                <button
                  type="button"
                  aria-label="Wishlist items"
                  onClick={() => handleSelectCategory('All', true)}
                  className="relative flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0b1326] hover:bg-slate-800 border border-slate-700 text-white text-base font-extrabold cursor-pointer active:scale-95 transition-all"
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
                  className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0b1326] hover:bg-slate-800 border border-slate-700 text-white text-base font-black cursor-pointer active:scale-95 transition-all"
                >
                  <ShoppingCart className="w-5 h-5" style={{ color: primaryColor }} />
                  <span className="text-lg tabular-nums" style={{ color: primaryColor }}>
                    {totalItems}
                  </span>
                </button>

                {user ? (
                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0f1933] border text-white text-base font-extrabold"
                      style={{ borderColor: primaryColor }}
                    >
                      <User className="w-5 h-5" style={{ color: primaryColor }} />
                      <span className="max-w-[120px] truncate">{user.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      title="Logout"
                      aria-label="Logout"
                      className="flex items-center justify-center p-3 rounded-xl bg-[#0b1326] hover:bg-red-500/20 border border-slate-700 text-red-400 cursor-pointer active:scale-95 transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl hover:brightness-110 text-white text-base font-black cursor-pointer active:scale-95 transition-all shadow-lg"
                    style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                  >
                    <User className="w-5 h-5" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Body Wrapper */}
          <div className="flex-1 min-h-0 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex gap-6 relative z-10">
            {/* FIXED ANIMATED LEFT SIDEBAR */}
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

                <nav className="flex flex-col gap-2.5">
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
                        className={`relative flex items-center gap-3.5 px-3.5 py-3.5 rounded-2xl cursor-pointer text-left transition-colors duration-150 ${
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

                        {isActive && (
                          <motion.span
                            layoutId="activeSidebarBar"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute left-0 top-2.5 bottom-2.5 w-1.5 rounded-r-full"
                            style={{ backgroundColor: primaryColor }}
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

              <div className="flex flex-col gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdmin(true)}
                  className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <LayoutDashboard className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                  {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">Admin Panel</span>}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('daily-deals');
                    if (el && mainScrollRef.current) {
                      mainScrollRef.current.scrollTo({ top: el.offsetTop - 20, behavior: 'smooth' });
                    }
                  }}
                  className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <Zap className="w-6 h-6 shrink-0" style={{ color: secondaryColor }} />
                  {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">Flash Deals</span>}
                </button>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="flex items-center justify-between px-3.5 py-3 rounded-2xl text-slate-100 hover:bg-slate-900 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <ShoppingCart className="w-6 h-6 shrink-0" style={{ color: primaryColor }} />
                    {sidebarExpanded && <span className="text-lg font-bold whitespace-nowrap">My Cart</span>}
                  </div>
                  {sidebarExpanded && totalItems > 0 && (
                    <span
                      className="px-3 py-0.5 rounded-full text-slate-950 text-sm font-black"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {totalItems}
                    </span>
                  )}
                </button>
              </div>
            </motion.aside>

            {/* INDEPENDENT SCROLLABLE CONTENT AREA */}
            <main
              ref={mainScrollRef}
              className="flex-1 min-w-0 h-full overflow-y-auto pr-1 flex flex-col gap-9 scroll-smooth"
            >
              {/* 1. DYNAMIC UPLOADED BANNERS OR DEFAULT HERO SECTION */}
              {activeBanner ? (
                <section
                  className="relative overflow-hidden rounded-3xl border-2 shadow-2xl shrink-0 min-h-[340px] sm:min-h-[400px] flex items-end p-6 sm:p-10 bg-[#081024]"
                  style={{ borderColor: primaryColor }}
                >
                  <img
                    src={resolveImageUrl(activeBanner.image || activeBanner.imageUrl)}
                    alt={activeBanner.title || 'Featured Banner'}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#02040a] via-[#02040a]/65 to-transparent" />

                  <div className="relative z-10 max-w-3xl">
                    {activeBanner.badge && (
                      <span
                        className="inline-block px-4 py-1.5 rounded-full text-slate-950 text-sm font-black uppercase tracking-wider mb-3"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {activeBanner.badge}
                      </span>
                    )}
                    <h1 className="text-4xl sm:text-6xl font-black text-white leading-tight">
                      {activeBanner.title || 'Next-Gen Electronics'}
                    </h1>
                    {activeBanner.subtitle && (
                      <p className="mt-3 text-lg sm:text-xl text-slate-100 font-semibold">
                        {activeBanner.subtitle}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('All', true)}
                      className="mt-6 inline-flex items-center gap-3 px-8 py-4 rounded-xl text-slate-950 font-black text-lg uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
                      style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                    >
                      <span>Shop Now</span>
                      <ArrowRight className="w-6 h-6 stroke-[2.5]" />
                    </button>
                  </div>

                  {banners.length > 1 && (
                    <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2.5">
                      {banners.map((b, idx) => (
                        <button
                          key={b._id || idx}
                          type="button"
                          onClick={() => setActiveBannerIdx(idx)}
                          aria-label={`Banner ${idx + 1}`}
                          className={`h-3.5 rounded-full transition-all cursor-pointer ${
                            idx === activeBannerIdx ? 'w-10' : 'w-3.5 bg-white/40'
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
                  className="relative overflow-hidden p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-gradient-to-br from-[#081024]/95 via-[#0c142c]/95 to-[#140e2e]/95 border-2 shadow-2xl shrink-0 transform-gpu"
                  style={{ borderColor: primaryColor }}
                >
                  <div className="lg:col-span-7 flex flex-col items-start relative z-10">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span
                        className="px-4 py-1.5 rounded-full bg-white/10 border text-sm sm:text-base font-black tracking-wider uppercase"
                        style={{ color: primaryColor, borderColor: primaryColor }}
                      >
                        UP TO 45% OFF TECH
                      </span>
                      <span
                        className="px-4 py-1.5 rounded-full bg-white/10 border text-sm sm:text-base font-black tracking-wider uppercase"
                        style={{ color: secondaryColor, borderColor: secondaryColor }}
                      >
                        LIMITED TIME DROP
                      </span>
                    </div>

                    <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.12]">
                      Great Tech Finds.
                      <span className="block mt-2" style={{ color: primaryColor }}>
                        Unbeatable Prices.
                      </span>
                    </h1>

                    <p className="mt-5 max-w-xl text-lg sm:text-xl text-slate-100 leading-relaxed font-semibold">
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
                      className="mt-8 inline-flex items-center gap-3 px-8 py-4 rounded-xl hover:brightness-110 active:scale-95 text-slate-950 font-black text-lg uppercase tracking-wider shadow-xl cursor-pointer transform-gpu transition-all duration-150"
                      style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                    >
                      <span>Explore Today&apos;s Deals</span>
                      <ArrowRight className="w-6 h-6 stroke-[2.5]" />
                    </button>
                  </div>

                  <div className="lg:col-span-5 grid grid-cols-2 gap-4 relative z-10">
                    <div
                      onClick={() => setSelectedProduct(DEFAULT_PRODUCTS[1])}
                      className="p-4 rounded-2xl bg-[#060b16] border-2 shadow-xl flex flex-col justify-between cursor-pointer transform-gpu transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.03]"
                      style={{ borderColor: primaryColor }}
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span
                          className="px-3 py-1 rounded-md text-slate-950 text-sm font-black"
                          style={{ backgroundColor: primaryColor }}
                        >
                          -30%
                        </span>
                        <span className="text-sm font-black" style={{ color: primaryColor }}>
                          TOP RATED
                        </span>
                      </div>
                      <img
                        src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=90"
                        alt="SonicPulse Headphones"
                        className="w-full h-36 object-cover rounded-xl"
                      />
                      <p className="mt-3 font-black truncate text-white text-lg">SonicPulse ANC</p>
                      <span className="font-black text-xl" style={{ color: primaryColor }}>
                        ₹6,999
                      </span>
                    </div>

                    <div
                      onClick={() => setSelectedProduct(DEFAULT_PRODUCTS[0])}
                      className="p-4 rounded-2xl bg-[#060b16] border-2 shadow-xl flex flex-col justify-between mt-5 cursor-pointer transform-gpu transition-transform duration-200 hover:-translate-y-1.5 hover:scale-[1.03]"
                      style={{ borderColor: secondaryColor }}
                    >
                      <div className="flex items-center justify-between mb-2.5">
                        <span
                          className="px-3 py-1 rounded-md text-white text-sm font-black"
                          style={{ backgroundColor: secondaryColor }}
                        >
                          NEW
                        </span>
                        <span className="text-sm font-black" style={{ color: secondaryColor }}>
                          AMOLED
                        </span>
                      </div>
                      <img
                        src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=90"
                        alt="ChronoX Pro Watch"
                        className="w-full h-36 object-cover rounded-xl"
                      />
                      <p className="mt-3 font-black truncate text-white text-lg">ChronoX Pro Watch</p>
                      <span className="font-black text-xl" style={{ color: secondaryColor }}>
                        ₹4,999
                      </span>
                    </div>
                  </div>
                </motion.section>
              )}

              {/* 2. SHOP BY CATEGORY */}
              <section aria-labelledby="category-heading" className="shrink-0">
                <div className="flex items-center justify-between mb-5">
                  <h2 id="category-heading" className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                    Shop By <span style={{ color: primaryColor }}>Category</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory('All', false)}
                    className="cursor-pointer flex items-center gap-2 text-lg font-black transition-colors"
                    style={{ color: primaryColor }}
                  >
                    <span>View All</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  {CATEGORY_VISUALS.map((cat) => {
                    const isSelected = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => handleSelectCategory(cat.name, true)}
                        className={`group p-4 text-left cursor-pointer flex flex-col rounded-2xl transform-gpu transition-all duration-150 hover:-translate-y-1 active:scale-95 ${
                          isSelected
                            ? 'bg-[#0e1933] border-2 shadow-xl'
                            : 'bg-[#080d1a]/95 border-2 border-slate-800 hover:border-cyan-400/60'
                        }`}
                        style={isSelected ? { borderColor: primaryColor } : undefined}
                      >
                        <div className="h-32 w-full overflow-hidden mb-3.5 rounded-xl bg-slate-900">
                          <img
                            src={cat.image}
                            alt={cat.label}
                            loading="lazy"
                            className="w-full h-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <span
                          className="text-xl font-black"
                          style={{ color: isSelected ? primaryColor : '#ffffff' }}
                        >
                          {cat.label}
                        </span>
                        <span className="text-base font-bold text-slate-200 mt-1">{cat.subtitle}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. DAILY DEALS SECTION */}
              {dailyDeals.length > 0 && (
                <section
                  id="daily-deals"
                  className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#070d1f]/95 via-[#0c142d]/95 to-[#130d29]/95 border-2 shadow-xl shrink-0"
                  style={{ borderColor: secondaryColor }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                      <span
                        className="w-14 h-14 flex items-center justify-center rounded-xl text-slate-950 shadow-lg"
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                      >
                        <Zap className="w-7 h-7 fill-current" />
                      </span>
                      <div>
                        <h2 className="text-3xl sm:text-4xl font-black text-white">Daily Flash Deals</h2>
                        <p className="text-lg font-semibold text-slate-200">Fresh electronics drops every 24 hours</p>
                      </div>
                    </div>

                    <DealCountdown primaryColor={primaryColor} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {dailyDeals.map((deal) => {
                      const oldPrice = Math.round(deal.price * 1.35);
                      const isAdded = addedId === deal._id;
                      return (
                        <div
                          key={deal._id}
                          onClick={() => setSelectedProduct(deal)}
                          className="group cursor-pointer p-4 rounded-2xl bg-[#080d1a] border-2 border-slate-800 hover:border-cyan-400 flex flex-col justify-between shadow-lg transform-gpu transition-all duration-200 hover:-translate-y-1.5"
                        >
                          <div>
                            <div className="relative h-48 overflow-hidden mb-3.5 rounded-xl bg-slate-900">
                              <img
                                src={resolveImageUrl(deal.image)}
                                alt={deal.name}
                                loading="lazy"
                                className="w-full h-full object-cover transform-gpu transition-transform duration-300 group-hover:scale-105"
                              />
                              <span
                                className="absolute top-2.5 left-2.5 px-3.5 py-1 rounded-md text-slate-950 text-sm font-black shadow"
                                style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                              >
                                -26% OFF
                              </span>
                            </div>

                            <h3 className="line-clamp-1 text-xl font-black text-white">{deal.name}</h3>

                            <div className="flex items-center gap-1.5 mt-2">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className="w-5 h-5 fill-cyan-400 text-cyan-400" />
                              ))}
                              <span className="text-base font-bold text-slate-200 ml-1">(4.9)</span>
                            </div>

                            <div className="flex items-baseline gap-3 mt-3">
                              <span className="text-3xl font-black" style={{ color: primaryColor }}>
                                ₹{deal.price.toLocaleString('en-IN')}
                              </span>
                              <span className="line-through text-lg font-bold text-slate-400">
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
                            className={`w-full mt-4 py-3.5 rounded-xl flex items-center justify-center gap-2 text-base font-black cursor-pointer active:scale-95 transition-all duration-150 ${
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
                                <Check className="w-5 h-5 stroke-[3]" /> Added to Cart
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-5 h-5 stroke-[2.5]" /> Add to Cart
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 4. DUAL PROMO BANNERS */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-5 shrink-0">
                <div
                  className="p-6 sm:p-8 rounded-3xl bg-[#080d1a]/95 border-2 flex items-center justify-between gap-4 transform-gpu transition-transform duration-200 hover:-translate-y-1"
                  style={{ borderColor: primaryColor }}
                >
                  <div>
                    <span
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/10 text-sm font-black mb-3"
                      style={{ color: primaryColor }}
                    >
                      <Gift className="w-5 h-5" /> COMBO PACKS
                    </span>
                    <h3 className="text-3xl font-black text-white">Desk & Audio Bundles</h3>
                    <p className="mt-2.5 text-lg text-slate-100 font-medium">
                      Pair any mechanical keyboard with a wireless mouse and save extra.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('Accessories', true)}
                      className="mt-5 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border text-base font-black inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
                      style={{ color: primaryColor, borderColor: primaryColor }}
                    >
                      <span>Explore Bundles</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                  <img
                    src="https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=400&q=90"
                    alt="Desk Bundle"
                    loading="lazy"
                    className="w-36 h-36 object-cover rounded-2xl border border-slate-700 hidden sm:block shrink-0"
                  />
                </div>

                <div
                  className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#130d2b]/95 to-[#080d1a]/95 border-2 flex items-center justify-between gap-4 transform-gpu transition-transform duration-200 hover:-translate-y-1"
                  style={{ borderColor: secondaryColor }}
                >
                  <div>
                    <span
                      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/10 text-sm font-black mb-3"
                      style={{ color: secondaryColor }}
                    >
                      <Crown className="w-5 h-5" /> LORNEX PRO
                    </span>
                    <h3 className="text-3xl font-black text-white">Member Exclusive Perks</h3>
                    <ul className="mt-2.5 space-y-2 text-lg font-bold text-slate-100">
                      <li style={{ color: primaryColor }}>✓ Extra 10% Instant Tech Discount</li>
                      <li style={{ color: secondaryColor }}>✓ Priority Same-Day Dispatch</li>
                    </ul>
                    <button
                      type="button"
                      onClick={() => handleCopyCoupon(COUPONS[2])}
                      className="mt-5 px-6 py-3 rounded-xl hover:brightness-110 text-white text-base font-black inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all shadow-lg"
                      style={{ background: `linear-gradient(to right, ${secondaryColor}, #db2777)` }}
                    >
                      <Sparkles className="w-5 h-5" />
                      <span>Unlock TECH20</span>
                    </button>
                  </div>
                  <img
                    src="https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=400&q=90"
                    alt="VIP Gadgets"
                    loading="lazy"
                    className="w-36 h-36 object-cover rounded-2xl border border-slate-700 hidden sm:block shrink-0"
                  />
                </div>
              </section>

              {/* 5. FULL POPULAR ELECTRONICS CATALOG */}
              <section ref={catalogRef} id="catalog" className="shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
                  <div>
                    <h2 className="text-3xl sm:text-4xl font-black text-white">
                      Popular <span style={{ color: primaryColor }}>Electronics</span>
                    </h2>
                    <p className="text-lg font-semibold text-slate-200 mt-1.5">
                      Showing <strong className="font-black" style={{ color: primaryColor }}>{filteredProducts.length}</strong> verified items
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 overflow-x-auto" role="tablist">
                    {CATEGORY_VISUALS.map((cat) => {
                      const isActive = selectedCategory === cat.name;
                      return (
                        <button
                          key={cat.name}
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => handleSelectCategory(cat.name, false)}
                          className={`px-5 py-3 rounded-xl text-base sm:text-lg cursor-pointer whitespace-nowrap active:scale-95 transition-all duration-150 ${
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
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="p-4 rounded-2xl bg-[#080d1a] border border-slate-800 animate-pulse"
                      >
                        <div className="h-48 mb-4 rounded-xl bg-slate-800" />
                        <div className="h-6 w-3/4 mb-2 rounded bg-slate-800" />
                        <div className="h-10 w-full mt-4 rounded bg-slate-800" />
                      </div>
                    ))}
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="p-12 rounded-3xl bg-[#080d1a] border border-slate-800 text-center flex flex-col items-center justify-center min-h-[280px]">
                    <PackageOpen className="w-16 h-16 mb-3" style={{ color: primaryColor }} />
                    <p className="text-2xl font-black text-white">No matching electronics found</p>
                    <p className="mt-2 text-lg text-slate-200">
                      Try clearing your search filter or switching categories.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 min-h-[320px]">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        isAdded={addedId === product._id}
                        isWished={wishlist.includes(product._id)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={toggleWishlist}
                        onSelectProduct={setSelectedProduct}
                        primaryColor={primaryColor}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* 6. GRAB YOUR COUPONS SECTION */}
              <section className="p-6 sm:p-8 rounded-3xl bg-[#080d1a]/95 border-2 border-slate-800 shadow-xl shrink-0">
                <div className="flex items-center gap-3 mb-6">
                  <Tag className="w-7 h-7" style={{ color: primaryColor }} />
                  <h2 className="text-3xl font-black text-white">Grab Your Coupons</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {COUPONS.map((c) => {
                    const isCopied = copiedCode === c.code;
                    return (
                      <div
                        key={c.code}
                        className="p-5 rounded-2xl bg-[#04070f] border-2 border-dashed flex items-center justify-between gap-3 transform-gpu transition-transform duration-150 hover:-translate-y-1"
                        style={{ borderColor: primaryColor }}
                      >
                        <div>
                          <span
                            className="px-3.5 py-1 rounded-md bg-white/10 text-base font-black inline-block mb-2"
                            style={{ color: primaryColor }}
                          >
                            {c.code}
                          </span>
                          <div className="text-2xl font-black text-white">{c.title}</div>
                          <div className="text-base font-bold text-slate-200 mt-0.5">{c.desc}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyCoupon(c)}
                          className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border text-base font-black flex items-center gap-2 cursor-pointer shrink-0 active:scale-95 transition-all"
                          style={{ color: primaryColor, borderColor: primaryColor }}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-5 h-5 text-emerald-400" /> Applied
                            </>
                          ) : (
                            <>
                              <Copy className="w-5 h-5" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Footer */}
              <footer className="mt-2 py-7 px-6 rounded-3xl bg-[#050914]/95 border border-slate-800 text-slate-200 text-lg shrink-0">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-black tracking-wider" style={{ color: primaryColor }}>
                      LORNEX.
                    </span>
                    <span className="font-bold">— Flagship Electronics & Gadgets</span>
                  </div>
                  <div className="flex items-center gap-6 font-extrabold">
                    <span className="flex items-center gap-2 text-white">
                      <ShieldCheck className="w-6 h-6" style={{ color: primaryColor }} /> Secure Checkout
                    </span>
                    <span className="flex items-center gap-2 text-white">
                      <Truck className="w-6 h-6" style={{ color: secondaryColor }} /> Fast Delivery
                    </span>
                  </div>
                </div>
              </footer>
            </main>
          </div>

          {/* SLIDE-OVER SHOPPING CART DRAWER */}
          <AnimatePresence>
            {cartOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setCartOpen(false)}
                  className="fixed inset-0 z-50 bg-black/80"
                />
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  aria-label="Shopping Cart Drawer"
                  className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 flex flex-col bg-[#080d1a] border-l-2 shadow-2xl text-white transform-gpu"
                  style={{ borderColor: primaryColor }}
                >
                  <div className="p-5 flex items-center justify-between border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <ShoppingCart className="w-7 h-7" style={{ color: primaryColor }} />
                      <h2 className="text-2xl font-black text-white">
                        Your Cart ({totalItems})
                      </h2>
                    </div>
                    <button
                      type="button"
                      aria-label="Close cart"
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
                        <p className="mt-2 text-lg text-slate-200">
                          Add smart watches, headphones, or gadgets to get started.
                        </p>
                      </div>
                    ) : (
                      cart.map((item) => (
                        <div
                          key={item._id}
                          className="p-4 rounded-2xl bg-[#04070f] border border-slate-800 flex items-center gap-4"
                        >
                          <img
                            src={resolveImageUrl(item.image)}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-xl shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="truncate text-lg font-black text-white">{item.name}</h4>
                            <div className="text-xl font-black mt-1" style={{ color: primaryColor }}>
                              ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </div>
                            <div className="flex items-center gap-3 mt-2.5">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => updateCartQty(item._id, -1)}
                                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer text-white"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="text-lg font-black text-white">{item.qty}</span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => updateCartQty(item._id, 1)}
                                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer text-white"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            aria-label="Remove item"
                            onClick={() => updateCartQty(item._id, -item.qty)}
                            className="p-2 text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-6 h-6" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {cart.length > 0 && (
                    <div className="p-5 border-t border-slate-800 bg-[#04070f]">
                      {appliedCoupon && (
                        <div
                          className="flex items-center justify-between mb-3 px-4 py-2.5 rounded-xl bg-white/10 border text-lg"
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

          {/* PRODUCT DETAILS MODAL */}
          <ProductDetailsModal
            product={selectedProduct}
            isOpen={Boolean(selectedProduct)}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            isWished={selectedProduct ? wishlist.includes(selectedProduct._id) : false}
            onToggleWishlist={toggleWishlist}
          />

          {/* CHECKOUT & PAYMENT MODAL */}
          <CheckoutModal
            isOpen={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            cart={cart}
            totalAmount={finalTotal}
            discountAmount={discountAmount}
            appliedCoupon={appliedCoupon}
            user={user}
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