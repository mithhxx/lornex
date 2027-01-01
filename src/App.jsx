import { Link, useMatch, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { lazy, Suspense, useState, useEffect, useMemo, useCallback, useRef, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from './api';
import { applyStoreTheme, DEFAULT_CONFIG, DEFAULT_THEME } from './themeConfig';
import StoreImage from './components/StoreImage';
import { playUiSound, setSoundPreferences, unlockUiAudio } from './utils/sound';

const adminEmails = new Set(
  (import.meta.env.VITE_ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
);

const AuthModal = lazy(() => import('./AuthModal'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const ProductDetailsModal = lazy(() => import('./components/ProductDetailsModal'));
const CheckoutModal = lazy(() => import('./components/CheckoutModal'));

import {
  ShoppingCart,
  Search,
  User,
  LogOut,
  Edit3,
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
  Info,
  Volume2,
  VolumeX,
} from 'lucide-react';

// ಬೆಂಬಲ ಸಂಖ್ಯೆಗಳು (ಫೋನ್ & ವಾಟ್ಸಪ್)
const SUPPORT_PHONE = '+917306328352';
const SUPPORT_WHATSAPP = '917306328352'; // wa.me ಗಾಗಿ '+' ಇಲ್ಲದೆ
const SUPPORT_PHONE_DISPLAY = '+91 73063 28352';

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

// LocalStorage ಅನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಓದುವ ಸಹಾಯಕ
const readStorage = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

function getResponseList(payload, keys) {
  if (Array.isArray(payload)) return payload.filter((item) => item && typeof item === 'object');
  if (!payload || typeof payload !== 'object') return [];
  if (Array.isArray(payload.data)) return getResponseList(payload.data, keys);
  for (const key of keys) {
    if (Array.isArray(payload[key])) return getResponseList(payload[key], keys);
  }
  if (payload.data && typeof payload.data === 'object') return getResponseList(payload.data, keys);
  return [];
}

function unwrapResponse(payload, key) {
  let value = payload;
  for (let depth = 0; depth < 3 && value && typeof value === 'object'; depth += 1) {
    if (key && value[key] && typeof value[key] === 'object') return value[key];
    if (!value.data || typeof value.data !== 'object' || Array.isArray(value.data)) break;
    value = value.data;
  }
  return value;
}

const removeStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    return false;
  }
  return true;
};

const getCartItemKey = (item) =>
  JSON.stringify([
    item._id,
    item.selectedColour || '',
    item.selectedSize || '',
    item.selectedStorage || '',
  ]);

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
          <StoreImage
            src={product.image || product.mainImage}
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
                ₹{Number(product.price).toLocaleString('en-IN')}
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
              style={!isAdded ? { background: `linear-gradient(to right, ${primaryColor}, #2563eb)` } : undefined}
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
  const [categories, setCategories] = useState([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [banners, setBanners] = useState([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [storeConfig, setStoreConfig] = useState(() => {
    const savedConfig = readStorage('lornex_store_config', {});
    const localConfig = savedConfig && typeof savedConfig === 'object' && !Array.isArray(savedConfig)
      ? savedConfig
      : {};
    return {
      ...DEFAULT_CONFIG,
      ...localConfig,
      showPromoCards: localConfig.showPromoCards === true || String(localConfig.showPromoCards).toLowerCase() === 'true',
      showFlashDrop: localConfig.showFlashDrop === true || String(localConfig.showFlashDrop).toLowerCase() === 'true',
      enableSoundEffects: localConfig.enableSoundEffects !== false &&
        String(localConfig.enableSoundEffects).toLowerCase() !== 'false',
    };
  });
  const [cmsPages, setCmsPages] = useState([]);
  const [storeLoadError, setStoreLoadError] = useState('');
  const [userSoundEnabled, setUserSoundEnabled] = useState(() => readStorage('lornex_sound_enabled', true) !== false);
  const [themeSettings, setThemeSettings] = useState(() => {
    const storedTheme = readStorage('lornex_site_theme', DEFAULT_THEME);
    const savedTheme = storedTheme && typeof storedTheme === 'object' && !Array.isArray(storedTheme)
      ? storedTheme
      : DEFAULT_THEME;
    return {
      ...DEFAULT_THEME,
      ...savedTheme,
      bgColor: savedTheme.backgroundColor || savedTheme.bgColor || DEFAULT_THEME.backgroundColor,
    };
  });

  // Filters & Sorting
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [maxPriceFilter, setMaxPriceFilter] = useState(50000);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  // Cart, Save For Later, Wishlist, Recently Viewed
  const [cart, setCart] = useState(() => {
    const storedCart = readStorage('lornexCart', []);
    return Array.isArray(storedCart)
      ? storedCart.filter((item) => item && typeof item === 'object')
      : [];
  });
  const [savedForLater, setSavedForLater] = useState(() => {
    const storedItems = readStorage('lornexSaved', []);
    return Array.isArray(storedItems)
      ? storedItems.filter((item) => item && typeof item === 'object')
      : [];
  });
  const [wishlist, setWishlist] = useState(() => {
    const storedItems = readStorage('lornexWishlist', []);
    return Array.isArray(storedItems) ? storedItems : [];
  });
  const [wishlistQuantities, setWishlistQuantities] = useState({});
  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => {
    const storedIds = readStorage('lornexRecent', []);
    return Array.isArray(storedIds) ? storedIds : [];
  });

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState(() => {
    const storedUser = readStorage('userInfo', null);
    return storedUser && typeof storedUser === 'object' && !Array.isArray(storedUser)
      ? storedUser
      : null;
  });
  const isAdminUser = Boolean(
    user?.isAdmin ||
      (typeof user?.email === 'string' && adminEmails.has(user.email.trim().toLowerCase()))
  );

  // Toast & Scroll-to-top
  const [toastMsg, setToastMsg] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Drawers & Modals
  const adminRoute = useMatch('/admin');
  const navigate = useNavigate();
  const showAdmin = Boolean(adminRoute && isAdminUser);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [cmsModalData, setCmsModalData] = useState(null);

  // User Orders & Profile Management
  const [userOrders, setUserOrders] = useState([]);
  const [profileTab, setProfileTab] = useState('orders');
  const [editProfileData, setEditProfileData] = useState({ name: '', mobile: '', email: '' });
  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phone: '',
    houseStreet: '',
    city: '',
    state: 'Kerala',
    pincode: '',
  });
  const [supportForm, setSupportForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    category: 'Order Issue',
    subject: '',
    message: '',
  });
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  // Coupons
  const [copiedCode, setCopiedCode] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const mainScrollRef = useRef(null);
  const catalogRef = useRef(null);
  const toastTimerRef = useRef(null);
  const copiedTimerRef = useRef(null);
  const addedTimerRef = useRef(null);
  const storageWarningRef = useRef(false);
  const previousOverlayState = useRef(null);

  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '420787093514-nia5gokml7gmd1gk3e47sf9hgebbvq0o.apps.googleusercontent.com';

  const { primaryColor, secondaryColor, bgColor } = themeSettings;

  const triggerToast = useCallback((msg, withSound = true) => {
    clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    if (withSound) playUiSound('notification');
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2200);
  }, []);

  const openSupport = useCallback(() => {
    setSupportForm((previous) => ({
      ...previous,
      name: previous.name || user?.name || '',
      email: previous.email || user?.email || '',
      mobile: previous.mobile || user?.mobile || '',
    }));
    setSupportSubmitted(false);
    setSupportOpen(true);
  }, [user]);

  const persistStorage = useCallback((key, value) => {
    const saved = writeStorage(key, value);
    if (!saved && !storageWarningRef.current) {
      storageWarningRef.current = true;
      triggerToast('Browser storage is unavailable. Changes may not survive a reload.');
    } else if (saved) {
      storageWarningRef.current = false;
    }
    return saved;
  }, [triggerToast]);

  useEffect(() => {
    return () => {
      clearTimeout(toastTimerRef.current);
      clearTimeout(copiedTimerRef.current);
      clearTimeout(addedTimerRef.current);
    };
  }, []);

  // Persist Cart, Saved, Wishlist, Recent locally
  useEffect(() => {
    persistStorage('lornexCart', cart);
  }, [cart, persistStorage]);

  useEffect(() => {
    persistStorage('lornexSaved', savedForLater);
  }, [savedForLater, persistStorage]);

  useEffect(() => {
    persistStorage('lornexWishlist', wishlist);
  }, [wishlist, persistStorage]);

  useEffect(() => {
    persistStorage('lornexRecent', recentlyViewedIds);
  }, [recentlyViewedIds, persistStorage]);

  useEffect(() => {
    applyStoreTheme({ ...themeSettings, backgroundColor: bgColor });
  }, [themeSettings, bgColor]);

  useEffect(() => {
    setSoundPreferences(userSoundEnabled, storeConfig.enableSoundEffects !== false);
  }, [storeConfig.enableSoundEffects, userSoundEnabled]);

  useEffect(() => {
    const current = [cartOpen, wishlistOpen, profileOpen, supportOpen, checkoutOpen, Boolean(cmsModalData)];
    if (previousOverlayState.current) {
      const opened = current.some((isOpen, index) => isOpen && !previousOverlayState.current[index]);
      const closed = current.some((isOpen, index) => !isOpen && previousOverlayState.current[index]);
      if (opened) playUiSound('open');
      else if (closed) playUiSound('close');
    }
    previousOverlayState.current = current;
  }, [cartOpen, wishlistOpen, profileOpen, supportOpen, checkoutOpen, cmsModalData]);

  useEffect(() => {
    const unlock = () => unlockUiAudio();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    window.addEventListener('click', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('click', unlock);
    };
  }, []);

  useEffect(() => {
    persistStorage('lornex_sound_enabled', userSoundEnabled);
  }, [persistStorage, userSoundEnabled]);

  // Fetch Products, Home Banners & Store Config from Backend
  const fetchStoreData = useCallback(async () => {
    try {
      const [prodRes, homeRes, configRes, categoryRes, pagesRes] = await Promise.allSettled([
        api.get('/api/products'),
        api.get('/api/store/home-data'),
        api.get('/api/store/config'),
        api.get('/api/categories'),
        api.get('/api/store/pages').catch((error) => {
          if (error.response?.status !== 404 && error.response?.status !== 405) throw error;
          return api.get('/api/pages');
        }),
      ]);

      if (prodRes.status === 'fulfilled') {
        const items = getResponseList(prodRes.value.data, ['products', 'items', 'results']);
        setProducts(items);
        setStoreLoadError('');
      } else {
        setProducts([]);
        setStoreLoadError('The product catalog could not be reached. Please try again shortly.');
      }

      if (homeRes.status === 'fulfilled' && homeRes.value.data) {
        setBanners(getResponseList(homeRes.value.data, ['banners', 'slides', 'items', 'results']));
      }

      if (categoryRes.status === 'fulfilled') {
        setCategories(getResponseList(categoryRes.value.data, ['categories', 'items', 'results']));
        setCategoriesLoaded(true);
      } else {
        setCategoriesLoaded(true);
      }

      if (configRes.status === 'fulfilled' && configRes.value.data) {
        const savedStoreConfig = readStorage('lornex_store_config', {});
        const responseConfig = {
          ...(savedStoreConfig && typeof savedStoreConfig === 'object' && !Array.isArray(savedStoreConfig)
            ? savedStoreConfig
            : {}),
          ...(unwrapResponse(configRes.value.data, 'config') || {}),
        };
        const configData = responseConfig && typeof responseConfig === 'object' && !Array.isArray(responseConfig)
          ? responseConfig
          : {};
        setStoreConfig({
          ...DEFAULT_CONFIG,
          ...configData,
          showPromoCards: configData.showPromoCards === true || String(configData.showPromoCards).toLowerCase() === 'true',
          showFlashDrop: configData.showFlashDrop === true || String(configData.showFlashDrop).toLowerCase() === 'true',
          enableSoundEffects: configData.enableSoundEffects !== false &&
            String(configData.enableSoundEffects).toLowerCase() !== 'false',
          homepageSections: configData.homepageSections ?? DEFAULT_CONFIG.homepageSections,
          shipping: { ...DEFAULT_CONFIG.shipping, ...(configData.shipping || {}) },
          theme: { ...DEFAULT_THEME, ...(configData.theme || {}) },
        });
        const tData = configData.theme;
        if (tData) {
          applyStoreTheme({ ...DEFAULT_THEME, ...tData });
          setThemeSettings((prev) => ({
            ...prev,
            ...tData,
            primaryColor: tData.primaryColor || prev.primaryColor,
            secondaryColor: tData.secondaryColor || prev.secondaryColor,
            bgColor: tData.backgroundColor || tData.bgColor || prev.bgColor,
          }));
        }
      }
      if (pagesRes.status === 'fulfilled') {
        setCmsPages(getResponseList(pagesRes.value.data, ['pages', 'cmsPages', 'items', 'results']));
      }
    } catch (error) {
      setProducts([]);
      setStoreLoadError(error.message || 'Store data could not be loaded. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void fetchStoreData();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showAdmin, fetchStoreData]);

  const activeBanners = useMemo(
    () => banners.filter((banner) =>
      banner.isActive !== false &&
      String(banner.isActive).toLowerCase() !== 'false' &&
      String(banner.status || '').toLowerCase() !== 'inactive'
    ),
    [banners]
  );

  // Fetch User Orders when Profile opens
  const fetchUserOrders = useCallback(async () => {
    if (!user?._id) return;
    try {
      const res = await api.get(`/api/orders/user/${encodeURIComponent(user._id)}`);
      setUserOrders(getResponseList(res.data, ['orders', 'items', 'results']));
    } catch {
      try {
        const allRes = await api.get('/api/orders');
        const matched = getResponseList(allRes.data, ['orders', 'items', 'results']).filter(
          (order) => (order.user?._id || order.user) === user._id || order.phone === user.mobile
        );
        setUserOrders(matched);
      } catch {
        setUserOrders([]);
      }
    }
  }, [user]);

  useEffect(() => {
    if (profileOpen && user) {
      const frame = window.requestAnimationFrame(() => {
        setEditProfileData({ name: user.name || '', mobile: user.mobile || '', email: user.email || '' });
        void fetchUserOrders();
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [profileOpen, user, fetchUserOrders]);

  // Auto-rotate banners every 5 seconds
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % activeBanners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeBanners.length]);

  const availableBrands = useMemo(() => {
    const bSet = new Set();
    products.forEach((p) => {
      if (p.brand && typeof p.brand === 'string') bSet.add(p.brand.trim());
    });
    return ['All', ...Array.from(bSet)];
  }, [products]);

  const storefrontCategories = useMemo(() => {
    const hasCategoryRecords = categories.some((category) => category?.name);
    const source = categoriesLoaded
      ? hasCategoryRecords
        ? categories.filter((category) =>
            category?.name &&
            String(category.status || '').toLowerCase() !== 'inactive' &&
            category.isActive !== false
          )
        : [...new Set(products.map((product) => product.category).filter(Boolean))]
          .map((name) => ({ name }))
      : CATEGORY_VISUALS.slice(1);
    const visuals = source.map((category) => {
      const preset = CATEGORY_VISUALS.find((item) => item.name === category.name);
      return {
        name: category.name,
        label: category.label || category.name,
        subtitle: category.subtitle || category.description || preset?.subtitle || 'Explore collection',
        image: category.image || category.imageUrl || preset?.image || '',
        icon: preset?.icon || Package,
      };
    });
    return [{ ...CATEGORY_VISUALS[0] }, ...visuals];
  }, [categories, categoriesLoaded, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (Number(p.price || 0) > maxPriceFilter) return false;
      if (q) {
        const hay = `${p.name || ''} ${p.brand || ''} ${p.category || ''} ${p.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-low') {
      return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortBy === 'price-high') {
      return [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }
    return list;
  }, [products, selectedCategory, selectedBrand, maxPriceFilter, searchQuery, sortBy]);

  const activeCoupons = useMemo(() => {
    return storeConfig?.coupons?.length ? storeConfig.coupons : DEFAULT_COUPONS;
  }, [storeConfig]);

  const wishlistProducts = useMemo(() => {
    return products.filter((p) => wishlist.includes(p._id));
  }, [products, wishlist]);

  const recentlyViewedProducts = useMemo(() => {
    return recentlyViewedIds
      .map((id) => products.find((p) => p._id === id))
      .filter(Boolean);
  }, [recentlyViewedIds, products]);

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + Number(item.qty || item.quantity || 1), 0);
  }, [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || item.quantity || 1),
      0
    );
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || cartSubtotal <= 0) return 0;
    const raw = Number(appliedCoupon.discount || 0);
    if (raw <= 0) return 0;
    if (raw <= 1) return Math.round(cartSubtotal * raw);
    if (appliedCoupon.discountType === 'percent' || appliedCoupon.type === 'percent') {
      return Math.round(cartSubtotal * (raw / 100));
    }
    return Math.min(cartSubtotal, Math.round(raw));
  }, [appliedCoupon, cartSubtotal]);

  const shippingFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    if (appliedCoupon?.code === 'FREESHIP') return 0;
    const shipping = storeConfig?.shipping || DEFAULT_CONFIG.shipping;
    return cartSubtotal >= (shipping.freeShippingThreshold ?? 1999)
      ? 0
      : Number(shipping.standardCharge ?? 99);
  }, [cartSubtotal, appliedCoupon, storeConfig]);

  const cartTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - discountAmount + shippingFee);
  }, [cartSubtotal, discountAmount, shippingFee]);

  const handleScroll = useCallback((e) => {
    setShowScrollTop(e.currentTarget.scrollTop > 400);
  }, []);

  const scrollToCatalog = useCallback(() => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectProduct = useCallback((product) => {
    setSelectedProduct(product);
    if (product?._id) {
      setRecentlyViewedIds((prev) => [product._id, ...prev.filter((id) => id !== product._id)].slice(0, 10));
    }
  }, []);

  const handleAddToCart = useCallback(
    (product, qtyToAdd = 1, variants = {}) => {
      if (!product?._id) return;
      const itemToAdd = {
        _id: product._id,
        name: product.name,
        brand: product.brand,
        price: Number(product.price || 0),
        originalPrice: Number(product.originalPrice || product.price || 0),
        image: product.image || product.mainImage || '',
        category: product.category || '',
        selectedColour: variants.selectedColour || product.selectedColour || '',
        selectedSize: variants.selectedSize || product.selectedSize || '',
        selectedStorage: variants.selectedStorage || product.selectedStorage || '',
      };
      const quantityToAdd = Math.max(1, Number(qtyToAdd) || 1);
      setCart((prev) => {
        const key = getCartItemKey(itemToAdd);
        const exists = prev.find((item) => getCartItemKey(item) === key);
        if (exists) {
          return prev.map((i) =>
            getCartItemKey(i) === key
              ? { ...i, qty: Number(i.qty || i.quantity || 1) + quantityToAdd }
              : i
          );
        }
        return [...prev, { ...itemToAdd, qty: quantityToAdd }];
      });
      setAddedId(product._id);
      playUiSound('addToCart');
      clearTimeout(addedTimerRef.current);
      addedTimerRef.current = setTimeout(() => setAddedId(null), 1200);
      triggerToast(`Added ${product.name} to cart`, false);
    },
    [triggerToast]
  );

  const updateCartQty = useCallback((id, newQty) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => getCartItemKey(item) !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (getCartItemKey(item) === id ? { ...item, qty: newQty } : item))
    );
  }, []);

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => prev.filter((item) => getCartItemKey(item) !== id));
      playUiSound('removeFromCart');
      triggerToast('Removed from cart', false);
    },
    [triggerToast]
  );

  const handleSaveForLater = useCallback(
    (item) => {
      const key = getCartItemKey(item);
      setCart((prev) => prev.filter((savedItem) => getCartItemKey(savedItem) !== key));
      setSavedForLater((prev) =>
        prev.some((savedItem) => getCartItemKey(savedItem) === key) ? prev : [item, ...prev]
      );
      triggerToast('Saved for later');
    },
    [triggerToast]
  );

  const handleMoveToCart = useCallback(
    (item) => {
      const key = getCartItemKey(item);
      setSavedForLater((prev) => prev.filter((savedItem) => getCartItemKey(savedItem) !== key));
      handleAddToCart(item, Number(item.qty || item.quantity || 1), item);
    },
    [handleAddToCart]
  );

  const removeFromSaved = useCallback((key) => {
    setSavedForLater((prev) => prev.filter((s) => getCartItemKey(s) !== key));
  }, []);

  const handleToggleWishlist = useCallback(
    (id) => {
      setWishlist((prev) => {
        const exists = prev.includes(id);
        playUiSound('wishlist');
        triggerToast(exists ? 'Removed from wishlist' : 'Added to wishlist', false);
        return exists ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [triggerToast]
  );

  const handleCopyCoupon = useCallback(
    async (code) => {
      playUiSound('tap');
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        // Ignore clipboard permission errors
      }
      setCopiedCode(code);
      setCouponInput(code);
      clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopiedCode(''), 2000);
      triggerToast(`Copied coupon ${code}`, false);
    },
    [triggerToast]
  );

  const handleApplyCoupon = useCallback(() => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code');
      playUiSound('error');
      return;
    }
    const found = activeCoupons.find((c) => String(c.code || '').toUpperCase() === code);
    if (!found) {
      setCouponError('Invalid or expired coupon code');
      playUiSound('error');
      setAppliedCoupon(null);
      return;
    }
    if (code === 'SAVE10' && cartSubtotal < 1999) {
      setCouponError('Minimum order ₹1,999 required for SAVE10');
      playUiSound('error');
      setAppliedCoupon(null);
      return;
    }
    if (code === 'FREESHIP' && cartSubtotal < 999) {
      setCouponError('Minimum order ₹999 required for FREESHIP');
      playUiSound('error');
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(found);
    setCouponError('');
    playUiSound('success');
    triggerToast(`Coupon ${code} applied!`, false);
  }, [couponInput, activeCoupons, cartSubtotal, triggerToast]);

  const handleRemoveCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponError('');
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPriceFilter(50000);
    setSearchQuery('');
    setSortBy('newest');
    playUiSound('filter');
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    const cleared = removeStorage('userInfo');
    setProfileOpen(false);
    setUserOrders([]);
    if (adminRoute) {
      navigate('/');
    }
    triggerToast(cleared
      ? 'Logged out successfully.'
      : 'Logged out for this session, but browser storage could not be cleared.');
  }, [adminRoute, navigate, triggerToast]);

  const handleUpdateProfile = useCallback(
    async (e) => {
      e.preventDefault();
      if (!user) return;
      const updatedUser = {
        ...user,
        name: editProfileData.name.trim() || user.name,
        mobile: editProfileData.mobile.trim(),
        email: editProfileData.email.trim() || user.email,
      };
      if (user._id) {
        try {
          await api.put(`/api/users/${encodeURIComponent(user._id)}`, {
            name: updatedUser.name,
            mobile: updatedUser.mobile,
            email: editProfileData.email.trim() || user.email,
          });
        } catch (error) {
          playUiSound('error');
          triggerToast(error.response?.data?.message || 'Could not save your profile. Please try again.', false);
          return;
        }
      }
      setUser(updatedUser);
      const saved = persistStorage('userInfo', updatedUser);
      triggerToast(user._id
        ? saved ? 'Profile updated.' : 'Profile updated for this session; browser storage is unavailable.'
        : 'Profile updated for this session only; no account is linked.');
    },
    [user, editProfileData, persistStorage, triggerToast]
  );

  const handleAddAddress = useCallback(
    async (e) => {
      e.preventDefault();
      if (!user) {
        setShowAuth(true);
        return;
      }
      if (!newAddress.fullName || !newAddress.phone || !newAddress.houseStreet || !newAddress.pincode) {
        triggerToast('Please fill required address fields');
        return;
      }
      const addr = { ...newAddress, id: editingAddressIndex === null ? Date.now() : (user.addresses || [])[editingAddressIndex]?.id || Date.now() };
      const addresses = [...(user.addresses || [])];
      if (editingAddressIndex === null) addresses.push(addr);
      else addresses[editingAddressIndex] = addr;
      const updatedUser = { ...user, addresses };
      if (user._id) {
        try {
          await api.put(`/api/users/${encodeURIComponent(user._id)}`, { addresses });
        } catch (error) {
          playUiSound('error');
          triggerToast(error.response?.data?.message || 'Could not save your address. Please try again.', false);
          return;
        }
      }
      setUser(updatedUser);
      const saved = persistStorage('userInfo', updatedUser);
      setNewAddress({
        fullName: '',
        phone: '',
        houseStreet: '',
        city: '',
        state: 'Kerala',
        pincode: '',
      });
      setEditingAddressIndex(null);
      triggerToast(saved ? 'Address saved.' : 'Address saved for this session; browser storage is unavailable.');
    },
    [user, newAddress, editingAddressIndex, persistStorage, triggerToast]
  );

  const handleDeleteAddress = useCallback(
    async (idx) => {
      if (!user) return;
      const next = (user.addresses || []).filter((_, i) => i !== idx);
      if (user._id) {
        try {
          await api.put(`/api/users/${encodeURIComponent(user._id)}`, { addresses: next });
        } catch (error) {
          playUiSound('error');
          triggerToast(error.response?.data?.message || 'Could not remove your address. Please try again.', false);
          return;
        }
      }
      const updatedUser = { ...user, addresses: next };
      setUser(updatedUser);
      const saved = persistStorage('userInfo', updatedUser);
      if (editingAddressIndex === idx) setEditingAddressIndex(null);
      triggerToast(saved ? 'Address removed.' : 'Address removed for this session; browser storage is unavailable.');
    },
    [user, editingAddressIndex, persistStorage, triggerToast]
  );

  const handleSubmitSupport = useCallback(
    async (e) => {
      e.preventDefault();
      try {
        const response = await api.post('/api/support', supportForm);
        if (response.data?.success === false) {
          throw new Error(response.data.message || 'Support request was not accepted.');
        }
      } catch (error) {
        playUiSound('error');
        triggerToast(error.response?.data?.message || error.message || 'Could not send your support request.', false);
        return;
      }
      setSupportSubmitted(true);
      triggerToast('Support request sent');
    },
    [supportForm, triggerToast]
  );

  const openCmsModal = useCallback((title, content) => {
    setCmsModalData({ title, content });
  }, []);

  const currentBanner = activeBanners.length > 0
    ? activeBanners[activeBannerIdx % activeBanners.length]
    : null;
  const homepageSections = storeConfig?.homepageSections || DEFAULT_CONFIG.homepageSections;
  const homepageSectionStyle = (id) => {
    const index = homepageSections.findIndex((section) => section.id === id);
    const section = homepageSections[index];
    return {
      display: section?.enabled === false ? 'none' : undefined,
      order: index < 0 ? 99 : index,
    };
  };
  const handleBannerAction = () => {
    const link = currentBanner?.buttonLink?.trim();
    if (!link || link === '#products' || link === '/#products') {
      scrollToCatalog();
    } else if (/^https?:\/\//i.test(link)) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else if (link === '/admin') {
      navigate(link);
    } else {
      scrollToCatalog();
    }
  };

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      {showAdmin ? (
        <div className="min-h-screen w-full text-white flex flex-col" style={{ backgroundColor: bgColor }}>
          <div className="px-4 py-2.5 bg-[#050914] border-b border-slate-800 flex items-center justify-between shrink-0">
            <Link to="/" className="text-sm font-bold" style={{ color: primaryColor }}>
              Back to store
            </Link>
          </div>
          <Suspense fallback={<div className="p-6 text-sm text-slate-400">Loading dashboard...</div>}>
            <AdminDashboard />
          </Suspense>
        </div>
      ) : (
        <div className="h-screen w-full overflow-hidden flex text-white relative" style={{ backgroundColor: bgColor }}>
          {/* Desktop Sidebar */}
          <aside
            className={`hidden md:flex flex-col shrink-0 bg-[#050914] border-r border-slate-800/90 transition-all duration-200 z-30 ${
              sidebarExpanded ? 'w-56' : 'w-16'
            }`}
          >
            <div className="h-16 px-3 flex items-center justify-between border-b border-slate-800">
              <button
                type="button"
                onClick={() => setSidebarExpanded((prev) => !prev)}
                className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center cursor-pointer hover:border-cyan-400"
                title="Toggle sidebar"
              >
                {sidebarExpanded ? (
                  <ChevronLeft className="w-5 h-5" style={{ color: primaryColor }} />
                ) : (
                  <Zap className="w-5 h-5" style={{ color: primaryColor }} />
                )}
              </button>
              {sidebarExpanded && (
                <span className="font-black text-lg tracking-wider" style={{ color: primaryColor }}>
                  LORNEX
                </span>
              )}
            </div>

            <div className="flex-1 py-4 px-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer"
              >
                <Home className="w-5 h-5 shrink-0" style={{ color: primaryColor }} />
                {sidebarExpanded && <span className="text-sm font-bold">Home</span>}
              </button>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer"
              >
                <Package className="w-5 h-5 shrink-0 text-purple-400" />
                {sidebarExpanded && <span className="text-sm font-bold">Catalog</span>}
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer relative"
              >
                <Heart className="w-5 h-5 shrink-0 text-pink-400" />
                {sidebarExpanded && <span className="text-sm font-bold">Wishlist</span>}
                {wishlist.length > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 text-[10px] font-black rounded-full bg-pink-500 text-slate-950">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer relative"
              >
                <ShoppingCart className="w-5 h-5 shrink-0" style={{ color: primaryColor }} />
                {sidebarExpanded && <span className="text-sm font-bold">Cart</span>}
                {cartCount > 0 && (
                  <span
                    className="ml-auto px-1.5 py-0.5 text-[10px] font-black rounded-full text-slate-950"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => (user ? setProfileOpen(true) : setShowAuth(true))}
                className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer"
              >
                <User className="w-5 h-5 shrink-0 text-emerald-400" />
                {sidebarExpanded && <span className="text-sm font-bold truncate">{user ? user.name || 'Profile' : 'Login'}</span>}
              </button>

              {isAdminUser && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer"
                >
                  <LayoutDashboard className="w-5 h-5 shrink-0 text-amber-400" />
                  {sidebarExpanded && <span className="text-sm font-bold">Admin</span>}
                </button>
              )}

              <button
                type="button"
                onClick={openSupport}
                className="flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-slate-800/80 text-slate-200 cursor-pointer"
              >
                <HelpCircle className="w-5 h-5 shrink-0 text-sky-400" />
                {sidebarExpanded && <span className="text-sm font-bold">Support</span>}
              </button>
            </div>

            {user && (
              <div className="p-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl hover:bg-red-500/20 text-red-400 cursor-pointer"
                >
                  <LogOut className="w-5 h-5 shrink-0" />
                  {sidebarExpanded && <span className="text-sm font-bold">Logout</span>}
                </button>
              </div>
            )}
          </aside>

          {/* Main Scroll Container */}
          <div
            ref={mainScrollRef}
            onScroll={handleScroll}
            className="flex-1 h-full overflow-y-auto overflow-x-hidden pb-20 md:pb-8"
          >
            {/* Sticky Header */}
            <header className="sticky top-0 z-20 bg-[#050914]/90 backdrop-blur-md border-b border-slate-800/90">
              <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={() => mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="flex items-center gap-2 shrink-0 cursor-pointer"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-950 font-black shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` }}
                  >
                    <Zap className="w-5 h-5" />
                  </div>
                  <span className="font-black text-sm sm:text-xl tracking-wider">LORNEX</span>
                </button>

                {/* Search Bar */}
                <div className="flex-1 max-w-xl relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search watches, audio, gadgets..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-900/90 border border-slate-700 focus:border-cyan-400 focus:outline-none text-xs sm:text-sm text-white placeholder-slate-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Header Right Actions */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {isAdminUser && (
                    <Link
                      to="/admin"
                      aria-label="Open Admin Dashboard"
                      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-extrabold"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span className="hidden sm:inline">Admin</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    aria-label="Wishlist"
                    onClick={() => setWishlistOpen(true)}
                    className="hidden sm:flex relative w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 hover:border-pink-400 items-center justify-center cursor-pointer"
                  >
                    <Heart className="w-4 h-4 text-pink-400" />
                    {wishlist.length > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-slate-950 text-[10px] font-black flex items-center justify-center">
                        {wishlist.length}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label="Cart"
                    onClick={() => setCartOpen(true)}
                    className="relative flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-900 border hover:border-cyan-400 cursor-pointer"
                    style={{ borderColor: primaryColor }}
                  >
                    <ShoppingCart className="w-4 h-4" style={{ color: primaryColor }} />
                    <span className="text-xs font-black hidden sm:inline">Cart</span>
                    {cartCount > 0 && (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-black text-slate-950"
                        style={{ backgroundColor: primaryColor }}
                      >
                        {cartCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => (user ? setProfileOpen(true) : setShowAuth(true))}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-slate-950 text-xs font-black cursor-pointer"
                    style={{ background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }}
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden sm:inline">{user ? (user.name || 'Account').split(' ')[0] : 'Login'}</span>
                  </button>
                </div>
              </div>
            </header>

            <main className="max-w-7xl mx-auto flex flex-col gap-6 px-3 py-4 sm:gap-10 sm:px-6 sm:py-6">
              {/* Hero Banner */}
              <section style={homepageSectionStyle('hero')} className="relative rounded-3xl overflow-hidden border-2 border-slate-800 shadow-[0_15px_40px_rgba(0,0,0,0.75)] min-h-[220px] sm:min-h-[340px] flex items-end">
                <StoreImage
                  src={
                    currentBanner
                      ? currentBanner.image || currentBanner.imageUrl
                      : 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=90'
                  }
                  alt={currentBanner?.title || 'Lornex Flagship Tech'}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#02040a]/95 via-[#02040a]/75 to-transparent" />

                <div className="relative z-10 p-5 sm:p-10 max-w-2xl">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#050914]/90 border text-[10px] sm:text-xs font-black uppercase tracking-widest mb-3"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Next-Gen Electronics
                  </span>
                  <h1 className="text-2xl sm:text-5xl font-black tracking-tight leading-tight">
                    {currentBanner?.title || 'Upgrade Your Everyday Tech With Lornex'}
                  </h1>
                  <p className="mt-2 sm:mt-4 text-xs sm:text-base text-slate-300 font-medium max-w-lg">
                    {currentBanner?.subtitle ||
                      currentBanner?.description ||
                      'Flagship AMOLED smartwatches, studio ANC audio, drones, and high-power accessories at direct pricing.'}
                  </p>
                  <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleBannerAction}
                      className="px-5 py-2.5 sm:px-7 sm:py-3 rounded-xl font-black text-xs sm:text-base text-slate-950 flex items-center gap-2 cursor-pointer active:scale-95 transition-transform shadow-lg"
                      style={{ background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }}
                    >
                      {currentBanner?.buttonText || currentBanner?.ctaText || 'Shop Catalog'} <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={openSupport}
                      className="px-4 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-xs sm:text-base bg-white/10 hover:bg-white/15 border border-white/20 cursor-pointer"
                    >
                      Need Help?
                    </button>
                  </div>
                </div>

                {activeBanners.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous banner"
                      onClick={() => setActiveBannerIdx((prev) => (prev - 1 + activeBanners.length) % activeBanners.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/60 border border-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next banner"
                      onClick={() => setActiveBannerIdx((prev) => (prev + 1) % activeBanners.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/60 border border-white/20 flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-3 right-4 z-10 flex items-center gap-1.5">
                      {activeBanners.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Slide ${idx + 1}`}
                          onClick={() => setActiveBannerIdx(idx)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === activeBannerIdx % activeBanners.length ? 'w-6' : 'w-2 bg-white/40'
                          }`}
                          style={idx === activeBannerIdx % activeBanners.length ? { backgroundColor: primaryColor } : undefined}
                        />
                      ))}
                    </div>
                  </>
                )}
              </section>

              {/* Deal Countdown Strip */}
              {storeConfig.showFlashDrop && <section style={homepageSectionStyle('deals')} className="rounded-2xl bg-[#080d1a]/95 border border-slate-800 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                  >
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-xl font-black text-white">Flash Tech Drop</h2>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium">
                      Use code <strong style={{ color: primaryColor }}>SAVE10</strong> or <strong style={{ color: primaryColor }}>TECH20</strong> at checkout.
                    </p>
                  </div>
                </div>
                <DealCountdown primaryColor={primaryColor} />
              </section>}

              {/* Category Visuals */}
              <section style={homepageSectionStyle('categories')}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="shrink-0 text-sm sm:text-xl font-black">Shop by Category</h2>
                  <div className="flex min-w-0 items-center justify-end gap-1.5">
                    <select
                      aria-label="Sort products"
                      value={sortBy}
                      onChange={(event) => {
                        setSortBy(event.target.value);
                        playUiSound('filter');
                      }}
                      className="min-w-0 max-w-[145px] rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-[10px] sm:max-w-none sm:px-3 sm:text-xs font-bold text-white"
                    >
                      <option value="newest">Featured</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Top Rated</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setShowFilters((previous) => !previous);
                        playUiSound('filter');
                      }}
                      className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-[10px] sm:px-3 sm:text-xs font-bold cursor-pointer"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: primaryColor }} />
                      Filters
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {storefrontCategories.map((cat) => {
                    const Icon = cat.icon;
                    const active = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.name);
                          playUiSound('category');
                        }}
                        className={`flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3 text-left cursor-pointer transition-colors ${
                          active ? 'border-cyan-400 bg-cyan-400/10' : 'border-slate-800 bg-[#080d1a] hover:border-slate-600'
                        }`}
                        style={active ? { borderColor: primaryColor } : undefined}
                      >
                        <Icon className="h-4 w-4 shrink-0" style={{ color: primaryColor }} />
                        <span className="whitespace-nowrap text-xs font-bold">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Coupon Cards */}
              {storeConfig?.showPromoCards && storeConfig?.showCoupons !== false && (
              <section style={homepageSectionStyle('coupons')}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  {activeCoupons.map((c) => {
                    const isCopied = copiedCode === c.code;
                    return (
                      <div
                        key={c.code || c._id || c.title}
                        className="rounded-2xl bg-[#080d1a]/95 border border-dashed border-slate-700 p-4 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                          >
                            <Tag className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-black text-sm sm:text-base text-white truncate">{c.title || c.code}</div>
                            <div className="text-[11px] sm:text-xs text-slate-400 font-medium truncate">
                              {c.desc || 'Limited period offer'}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyCoupon(c.code)}
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-black flex items-center gap-1.5 cursor-pointer"
                          style={{ color: isCopied ? '#34d399' : primaryColor }}
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {c.code}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
              )}

              {/* Product Catalog */}
              <section ref={catalogRef} style={homepageSectionStyle('products')} className="scroll-mt-20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-lg sm:text-2xl font-black">
                      {selectedCategory === 'All' ? 'All Products' : selectedCategory}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium">
                      Showing {filteredProducts.length} items
                    </p>
                  </div>

                </div>

                <AnimatePresence>
                  {showFilters && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mb-5"
                    >
                      <div className="rounded-2xl bg-[#080d1a]/95 border border-slate-800 p-4 sm:p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-2">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                              Brand
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {availableBrands.map((brand) => {
                                const active = selectedBrand === brand;
                                return (
                                  <button
                                    key={brand}
                                    type="button"
                                    onClick={() => setSelectedBrand(brand)}
                                    className={`px-3 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
                                      active
                                        ? 'text-slate-950 border-transparent'
                                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                                    }`}
                                    style={active ? { backgroundColor: primaryColor } : undefined}
                                  >
                                    {brand}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="w-full sm:w-64 space-y-2">
                            <div className="flex items-center justify-between text-xs font-extrabold">
                              <span className="uppercase tracking-wider text-slate-400">Max Price</span>
                              <span style={{ color: primaryColor }}>
                                ₹{Number(maxPriceFilter).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={1000}
                              max={50000}
                              step={500}
                              value={maxPriceFilter}
                              onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                              className="w-full accent-cyan-400 cursor-pointer"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={handleResetFilters}
                            className="flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {loading ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-72 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse" />
                    ))}
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="rounded-2xl bg-[#080d1a]/95 border border-slate-800 p-10 text-center flex flex-col items-center">
                    <PackageOpen className="w-12 h-12 text-slate-500 mb-3" />
                    <h3 className="text-lg font-black text-white">{storeLoadError ? 'Catalog temporarily unavailable' : 'No products match your filter'}</h3>
                    <p className="text-sm text-slate-400 mt-1">{storeLoadError || 'Try adjusting your search query or price limit.'}</p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 px-5 py-2.5 rounded-xl font-black text-slate-950 text-sm cursor-pointer"
                      style={{ backgroundColor: primaryColor }}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {filteredProducts.map((product, index) => (
                      <ProductCard
                        key={product._id || product.sku || index}
                        product={product}
                        isAdded={addedId === product._id}
                        isWished={wishlist.includes(product._id)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleToggleWishlist}
                        onSelectProduct={handleSelectProduct}
                        primaryColor={primaryColor}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Recently Viewed */}
              {recentlyViewedProducts.length > 0 && (
                <section style={{ order: homepageSections.length + 1 }}>
                  <h2 className="text-lg sm:text-2xl font-black mb-3 sm:mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5" style={{ color: primaryColor }} /> Recently Viewed
                  </h2>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {recentlyViewedProducts.map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => handleSelectProduct(item)}
                        className="shrink-0 w-44 rounded-2xl bg-[#080d1a]/95 border border-slate-800 hover:border-cyan-400 overflow-hidden text-left cursor-pointer"
                      >
                        <StoreImage
                          src={item.image || item.mainImage}
                          alt={item.name}
                          className="w-full h-24 object-cover"
                        />
                        <div className="p-2.5">
                          <div className="text-xs font-black text-white line-clamp-1">{item.name}</div>
                          <div className="text-sm font-black mt-0.5" style={{ color: primaryColor }}>
                            ₹{Number(item.price).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

            </main>

            {/* Footer */}
            <footer className="mt-10 border-t border-slate-800 bg-[#050914] px-4 sm:px-8 py-8">
              <div className="max-w-7xl mx-auto mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { icon: Truck, title: 'Free Delivery', desc: 'Orders above ₹999' },
                  { icon: ShieldCheck, title: '1 Year Warranty', desc: 'Verified tech quality' },
                  { icon: RotateCcw, title: 'Easy Returns', desc: '7-day replacement window' },
                  { icon: Phone, title: 'Direct Support', desc: SUPPORT_PHONE_DISPLAY },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#080d1a] p-3">
                    <Icon className="h-5 w-5 shrink-0" style={{ color: primaryColor }} />
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white">{title}</div>
                      <div className="truncate text-[10px] text-slate-400">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 font-black text-lg tracking-wider" style={{ color: primaryColor }}>
                    <Zap className="w-5 h-5" /> LORNEX
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    © {new Date().getFullYear()} Lornex Store. All rights reserved.
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-300">
                  {(cmsPages.length ? cmsPages.filter((page) => page.isActive !== false && String(page.status || '').toLowerCase() !== 'inactive') : [
                    { title: 'About', content: 'Lornex delivers curated electronics and support across India.' },
                    { title: 'Privacy Policy', content: 'Your account and order details are used to process deliveries and support inquiries.' },
                    { title: 'Returns', content: 'Review the product return policy with our support team.' },
                    { title: 'Terms', content: 'All prices are listed in INR. Coupon eligibility is validated at checkout.' },
                  ]).map((page) => (
                    <button
                      key={page._id || page.slug || page.title}
                      type="button"
                      onClick={() => openCmsModal(page.title || page.name, String(page.content || page.body || page.description || ''))}
                      className="hover:text-white cursor-pointer"
                    >{page.title || page.name}</button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${SUPPORT_PHONE}`}
                    className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" style={{ color: primaryColor }} /> Call
                  </a>
                  <a
                    href={`https://wa.me/${SUPPORT_WHATSAPP}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-bold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                </div>
              </div>
            </footer>
          </div>

          {/* Mobile Bottom Navigation */}
          <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#050914]/95 backdrop-blur-md border-t border-slate-800 flex items-center justify-around px-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex flex-col items-center gap-0.5 text-slate-300 cursor-pointer"
            >
              <Home className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="text-[10px] font-bold">Home</span>
            </button>
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="relative flex flex-col items-center gap-0.5 text-slate-300 cursor-pointer"
            >
              <Heart className="w-5 h-5 text-pink-400" />
              <span className="text-[10px] font-bold">Saved</span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 right-0 min-w-[16px] h-4 px-1 rounded-full bg-pink-500 text-slate-950 text-[9px] font-black flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex flex-col items-center gap-0.5 text-slate-300 cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="text-[10px] font-bold">Cart</span>
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 right-0 min-w-[16px] h-4 px-1 rounded-full text-slate-950 text-[9px] font-black flex items-center justify-center"
                  style={{ backgroundColor: primaryColor }}
                >
                  {cartCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={openSupport}
              className="flex flex-col items-center gap-0.5 text-slate-300 cursor-pointer"
            >
              <HelpCircle className="w-5 h-5 text-sky-400" />
              <span className="text-[10px] font-bold">Help</span>
            </button>
            <button
              type="button"
              onClick={() => (user ? setProfileOpen(true) : setShowAuth(true))}
              className="flex flex-col items-center gap-0.5 text-slate-300 cursor-pointer"
            >
              <User className="w-5 h-5 text-emerald-400" />
              <span className="text-[10px] font-bold">{user ? 'Profile' : 'Login'}</span>
            </button>
          </nav>

          {/* Cart Drawer */}
          <AnimatePresence>
            {cartOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setCartOpen(false)}
                  className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
                />
                <motion.aside
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="fixed inset-x-0 bottom-0 top-auto z-50 flex max-h-[86dvh] w-full flex-col rounded-t-2xl border border-slate-800 bg-[#050914] shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:bottom-0 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:border-l"
                >
                  <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5" style={{ color: primaryColor }} />
                      <h2 className="text-lg font-black">Your Cart ({cartCount})</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCartOpen(false)}
                      className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center cursor-pointer hover:border-slate-500"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cart.length === 0 ? (
                      <div className="py-12 text-center flex flex-col items-center">
                        <ShoppingCart className="w-12 h-12 text-slate-600 mb-3" />
                        <p className="text-base font-black text-white">Your cart is empty</p>
                        <p className="text-xs text-slate-400 mt-1">Explore the catalog and add your favorites.</p>
                      </div>
                    ) : (
                      cart.map((item) => {
                        const qty = Number(item.qty || item.quantity || 1);
                        const itemKey = getCartItemKey(item);
                        return (
                          <div
                            key={itemKey}
                            className="rounded-2xl bg-[#080d1a] border border-slate-800 p-3 flex gap-3"
                          >
                            <StoreImage
                              src={item.image || item.mainImage}
                              alt={item.name}
                              className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-950"
                            />
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-black text-white line-clamp-1">{item.name}</h3>
                                <button
                                  type="button"
                                  aria-label="Remove item"
                                  onClick={() => removeFromCart(itemKey)}
                                  className="text-slate-500 hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="text-base font-black" style={{ color: primaryColor }}>
                                ₹{(Number(item.price || 0) * qty).toLocaleString('en-IN')}
                              </div>

                              <div className="flex items-center justify-between gap-2 mt-1">
                                <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg px-1.5 py-0.5">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(itemKey, qty - 1)}
                                    className="p-1 hover:text-cyan-400 cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="text-xs font-black min-w-[16px] text-center">{qty}</span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(itemKey, qty + 1)}
                                    className="p-1 hover:text-cyan-400 cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleSaveForLater(item)}
                                  className="text-[11px] font-bold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                                >
                                  <Bookmark className="w-3.5 h-3.5" /> Save for later
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* Saved For Later */}
                    {savedForLater.length > 0 && (
                      <div className="pt-4 border-t border-slate-800 space-y-3">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                          Saved for Later ({savedForLater.length})
                        </h3>
                        {savedForLater.map((item) => {
                          const itemKey = getCartItemKey(item);
                          return (
                            <div
                              key={itemKey}
                              className="rounded-xl bg-[#080d1a]/80 border border-slate-800 p-2.5 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <StoreImage
                                  src={item.image || item.mainImage}
                                  alt={item.name}
                                  className="w-11 h-11 rounded-lg object-cover shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">{item.name}</div>
                                  <div className="text-xs font-black" style={{ color: primaryColor }}>
                                    ₹{Number(item.price || 0).toLocaleString('en-IN')}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleMoveToCart(item)}
                                  className="px-2.5 py-1 rounded-lg text-[11px] font-black text-slate-950 cursor-pointer"
                                  style={{ backgroundColor: primaryColor }}
                                >
                                  Move
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeFromSaved(itemKey)}
                                  className="p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Cart Footer */}
                  {cart.length > 0 && (
                    <div className="p-4 border-t border-slate-800 bg-[#080d1a] shrink-0">
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Enter Coupon (e.g. SAVE10)"
                          className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 uppercase"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-black text-white cursor-pointer"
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
                          <span className="font-black flex items-center gap-1.5" style={{ color: primaryColor }}>
                            Coupon: {appliedCoupon.code}
                            <button
                              type="button"
                              aria-label="Remove coupon"
                              onClick={handleRemoveCoupon}
                              className="text-slate-300 hover:text-red-400 cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </span>
                          <span className="text-emerald-400 font-black">
                            -₹{discountAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}

                      <div className="space-y-1.5 text-xs font-bold text-slate-300 mb-3">
                        <div className="flex items-center justify-between">
                          <span>Subtotal</span>
                          <span>₹{cartSubtotal.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Shipping</span>
                          <span className={shippingFee === 0 ? 'text-emerald-400' : ''}>
                            {shippingFee === 0 ? 'FREE' : `₹${shippingFee.toLocaleString('en-IN')}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-4 pt-2 border-t border-slate-800">
                        <span className="text-sm font-bold text-slate-200">Total Amount</span>
                        <span className="text-2xl font-black tracking-tight" style={{ color: primaryColor }}>
                          ₹{Number(cartTotal).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          setCheckoutOpen(true);
                        }}
                        className="w-full py-3.5 rounded-xl font-black text-slate-950 flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform shadow-lg"
                        style={{ background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }}
                      >
                        Proceed to Checkout <ArrowRight className="w-5 h-5" />
                      </button>

                      <p className="mt-2.5 text-center text-[11px] font-semibold text-slate-400 flex items-center justify-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        Secure Checkout • Fast Dispatch
                      </p>
                    </div>
                  )}
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Wishlist Drawer */}
          <AnimatePresence>
            {wishlistOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setWishlistOpen(false)}
                  className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
                />
                <motion.aside
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="fixed inset-x-0 bottom-0 top-auto z-50 flex max-h-[86dvh] w-full flex-col rounded-t-2xl border border-slate-800 bg-[#050914] shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:bottom-0 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:border-l"
                >
                  <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                    <h2 className="text-lg font-black flex items-center gap-2">
                      <Heart className="w-5 h-5 text-pink-400 fill-pink-400" /> Wishlist ({wishlistProducts.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setWishlistOpen(false)}
                      className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {wishlistProducts.length === 0 ? (
                      <div className="py-14 text-center text-slate-400">
                        <Heart className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                        <p className="text-sm font-bold">No items saved yet.</p>
                      </div>
                    ) : (
                      wishlistProducts.map((item) => (
                        <div
                          key={item._id}
                          className="rounded-2xl bg-[#080d1a] border border-slate-800 p-3 flex items-center gap-3"
                        >
                          <StoreImage
                            src={item.image || item.mainImage}
                            alt={item.name}
                            className="w-16 h-16 rounded-xl object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-black text-white truncate">{item.name}</h3>
                            <p className="text-sm font-black" style={{ color: primaryColor }}>
                              ₹{Number(item.price).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="flex flex-col gap-1.5 shrink-0">
                            <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-1 py-1">
                              <button type="button" aria-label="Decrease quantity" onClick={() => setWishlistQuantities((prev) => ({ ...prev, [item._id]: Math.max(1, (prev[item._id] || 1) - 1) }))} className="text-slate-300">−</button>
                              <span className="min-w-3 text-center text-xs">{wishlistQuantities[item._id] || 1}</span>
                              <button type="button" aria-label="Increase quantity" onClick={() => setWishlistQuantities((prev) => ({ ...prev, [item._id]: Math.min(99, (prev[item._id] || 1) + 1) }))} className="text-slate-300">+</button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                handleAddToCart(item, wishlistQuantities[item._id] || 1);
                                setWishlistOpen(false);
                                setCartOpen(true);
                              }}
                              className="px-3 py-1 rounded-lg text-[11px] font-black text-slate-950 cursor-pointer"
                              style={{ backgroundColor: primaryColor }}
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleWishlist(item._id)}
                              className="px-3 py-1 rounded-lg bg-slate-900 text-[11px] font-bold text-slate-300 cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Profile Drawer */}
          <AnimatePresence>
            {profileOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setProfileOpen(false)}
                  className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
                />
                <motion.aside
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  className="fixed inset-x-0 bottom-0 top-auto z-50 flex max-h-[86dvh] w-full flex-col rounded-t-2xl border border-slate-800 bg-[#050914] shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:bottom-0 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:border-l"
                >
                  <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-black text-white">{user?.name || 'My Account'}</h2>
                      <p className="text-xs text-slate-400">{user?.email || user?.mobile || ''}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProfileOpen(false)}
                      className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex border-b border-slate-800 px-3 pt-2 gap-1">
                    {[
                      { id: 'orders', label: 'Orders', icon: Package },
                      { id: 'profile', label: 'Profile', icon: User },
                      { id: 'addresses', label: 'Addresses', icon: MapPin },
                    ].map((t) => {
                      const Icon = t.icon;
                      const active = profileTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setProfileTab(t.id);
                            playUiSound('tab');
                          }}
                          className={`flex-1 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                            active ? 'text-white' : 'border-transparent text-slate-400'
                          }`}
                          style={active ? { borderColor: primaryColor, color: primaryColor } : undefined}
                        >
                          <Icon className="w-3.5 h-3.5" /> {t.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {profileTab === 'orders' && (
                      <>
                        {userOrders.length === 0 ? (
                          <div className="py-12 text-center text-slate-400">
                            <PackageOpen className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                            <p className="text-sm font-bold">No orders found yet.</p>
                          </div>
                        ) : (
                          userOrders.map((order, idx) => (
                            <div
                              key={order._id || idx}
                              className="rounded-2xl bg-[#080d1a] border border-slate-800 p-4 space-y-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-black text-slate-300">
                                  #{String(order._id || idx + 1).slice(-6).toUpperCase()}
                                </span>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                                  String(order.status || '').toLowerCase() === 'delivered'
                                    ? 'bg-emerald-500/20 text-emerald-400'
                                    : ['cancelled', 'returned'].includes(String(order.status || '').toLowerCase())
                                      ? 'bg-rose-500/20 text-rose-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                }`}>
                                  {order.status || 'Confirmed'}
                                </span>
                              </div>
                              <div className="text-sm font-black" style={{ color: primaryColor }}>
                                ₹{Number(order.totalPrice || order.totalAmount || order.grandTotal || order.amount || 0).toLocaleString('en-IN')}
                              </div>
                              <p className="text-xs text-slate-400">
                                {order.items?.length || 0} items
                                {order.createdAt ? ` · ${new Date(order.createdAt).toLocaleDateString()}` : ''}
                              </p>
                              {order.items?.length > 0 && (
                                <p className="line-clamp-2 text-xs text-slate-300">
                                  {order.items.map((item) => item.name || item.productName || 'Product').join(', ')}
                                </p>
                              )}
                            </div>
                          ))
                        )}
                      </>
                    )}

                    {profileTab === 'profile' && (
                      <form onSubmit={handleUpdateProfile} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-400 mb-1">Full Name</label>
                          <input
                            type="text"
                            value={editProfileData.name}
                            onChange={(e) => setEditProfileData((p) => ({ ...p, name: e.target.value }))}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-400 mb-1">Mobile Number</label>
                          <input
                            type="tel"
                            value={editProfileData.mobile}
                            onChange={(e) => setEditProfileData((p) => ({ ...p, mobile: e.target.value }))}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-400 mb-1">Email Address</label>
                          <input
                            type="email"
                            value={editProfileData.email}
                            onChange={(e) => setEditProfileData((previous) => ({ ...previous, email: e.target.value }))}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-xl font-black text-slate-950 text-sm cursor-pointer"
                          style={{ backgroundColor: primaryColor }}
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const enabled = !userSoundEnabled;
                            setUserSoundEnabled(enabled);
                            playUiSound('tab');
                          }}
                          className="w-full flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-bold"
                        >
                          <span className="flex items-center gap-2">
                            {userSoundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                            UI sound effects
                          </span>
                          <span className="text-xs text-slate-400">{userSoundEnabled ? 'On' : 'Off'}</span>
                        </button>
                        <div className="space-y-3 rounded-xl border border-slate-800 bg-[#080d1a] p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold">Saved items</span>
                            <button type="button" onClick={() => { setProfileOpen(false); setWishlistOpen(true); }} className="text-xs font-bold" style={{ color: primaryColor }}>
                              Wishlist ({wishlist.length})
                            </button>
                          </div>
                          <div className="text-xs font-bold text-slate-400">Coupons</div>
                          {activeCoupons.map((coupon) => (
                            <button key={coupon.code} type="button" onClick={() => handleCopyCoupon(coupon.code)} className="mr-2 rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-bold text-cyan-200">
                              {coupon.code}
                            </button>
                          ))}
                          <p className="text-[11px] text-slate-400">Gift cards can be applied securely during checkout.</p>
                          <div className="flex gap-2">
                            <a href={`tel:${SUPPORT_PHONE}`} className="flex-1 rounded-lg border border-slate-700 py-2 text-center text-xs font-bold">Call</a>
                            <a href={`https://wa.me/${SUPPORT_WHATSAPP}`} target="_blank" rel="noreferrer" className="flex-1 rounded-lg border border-slate-700 py-2 text-center text-xs font-bold">WhatsApp</a>
                            <button type="button" onClick={() => { setProfileOpen(false); openSupport(); }} className="flex-1 rounded-lg border border-slate-700 py-2 text-xs font-bold">Ticket</button>
                          </div>
                        </div>
                        {isAdminUser && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileOpen(false);
                              navigate('/admin');
                            }}
                            className="w-full py-2.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <LayoutDashboard className="w-4 h-4" /> Open Admin Dashboard
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full py-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </form>
                    )}

                    {profileTab === 'addresses' && (
                      <div className="space-y-4">
                        {(user?.addresses || []).map((addr, idx) => (
                          <div
                            key={addr.id || idx}
                            className="rounded-xl bg-[#080d1a] border border-slate-800 p-3 flex items-start justify-between gap-2"
                          >
                            <div className="text-xs text-slate-300 space-y-0.5">
                              <div className="font-black text-white">{addr.fullName}</div>
                              <div>{addr.houseStreet}</div>
                              <div>
                                {addr.city}, {addr.state} - {addr.pincode}
                              </div>
                              <div className="text-slate-400">{addr.phone}</div>
                            </div>
                            <button
                              type="button"
                              aria-label="Edit address"
                              onClick={() => {
                                setEditingAddressIndex(idx);
                                setNewAddress({
                                  fullName: addr.fullName || '',
                                  phone: addr.phone || '',
                                  houseStreet: addr.houseStreet || '',
                                  city: addr.city || '',
                                  state: addr.state || 'Kerala',
                                  pincode: addr.pincode || '',
                                });
                              }}
                              className="text-slate-400 hover:text-cyan-300"
                            ><Edit3 className="h-4 w-4" /></button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(idx)}
                              className="text-slate-500 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}

                        <form onSubmit={handleAddAddress} className="space-y-2.5 pt-2 border-t border-slate-800">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                            {editingAddressIndex === null ? 'Add New Address' : 'Edit Address'}
                          </h3>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={newAddress.fullName}
                            onChange={(e) => setNewAddress((a) => ({ ...a, fullName: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                          <input
                            type="tel"
                            placeholder="Phone Number"
                            value={newAddress.phone}
                            onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="House / Street / Area"
                            value={newAddress.houseStreet}
                            onChange={(e) => setNewAddress((a) => ({ ...a, houseStreet: e.target.value }))}
                            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="City"
                              value={newAddress.city}
                              onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                            <input
                              type="text"
                              placeholder="Pincode"
                              value={newAddress.pincode}
                              onChange={(e) => setNewAddress((a) => ({ ...a, pincode: e.target.value }))}
                              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                            />
                          </div>
                          <button
                            type="submit"
                            className="w-full py-2.5 rounded-xl font-black text-slate-950 text-xs cursor-pointer"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {editingAddressIndex === null ? 'Save Address' : 'Update Address'}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          {/* Support Modal */}
          <AnimatePresence>
            {supportOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setSupportOpen(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg rounded-3xl bg-[#080d1a] border border-slate-800 p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-black flex items-center gap-2">
                      <HelpCircle className="w-5 h-5" style={{ color: primaryColor }} /> Customer Support
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSupportOpen(false)}
                      className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <a
                      href={`tel:${SUPPORT_PHONE}`}
                      className="p-3 rounded-2xl bg-slate-900 border border-slate-700 hover:border-cyan-400 flex flex-col items-center text-center gap-1"
                    >
                      <Phone className="w-5 h-5" style={{ color: primaryColor }} />
                      <span className="text-xs font-black text-white">Call Us</span>
                      <span className="text-[11px] text-slate-400">{SUPPORT_PHONE_DISPLAY}</span>
                    </a>
                    <a
                      href={`https://wa.me/${SUPPORT_WHATSAPP}`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex flex-col items-center text-center gap-1"
                    >
                      <MessageCircle className="w-5 h-5 text-emerald-400" />
                      <span className="text-xs font-black text-emerald-300">WhatsApp</span>
                      <span className="text-[11px] text-slate-300">Quick Chat</span>
                    </a>
                  </div>

                  {supportSubmitted ? (
                    <div className="py-8 text-center space-y-2">
                      <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                      <h3 className="text-base font-black text-white">Request Submitted</h3>
                      <p className="text-xs text-slate-400">Our team will reach out to you shortly.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitSupport} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          required
                          placeholder="Your Name"
                          value={supportForm.name}
                          onChange={(e) => setSupportForm((f) => ({ ...f, name: e.target.value }))}
                          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                        />
                        <input
                          type="tel"
                          required
                          placeholder="Mobile Number"
                          value={supportForm.mobile}
                          onChange={(e) => setSupportForm((f) => ({ ...f, mobile: e.target.value }))}
                          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                        />
                      </div>
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={supportForm.email}
                        onChange={(e) => setSupportForm((f) => ({ ...f, email: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <select
                        value={supportForm.category}
                        onChange={(e) => setSupportForm((f) => ({ ...f, category: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      >
                        <option>Order Issue</option>
                        <option>Delivery Tracking</option>
                        <option>Returns & Warranty</option>
                        <option>General Inquiry</option>
                      </select>
                      <input
                        type="text"
                        required
                        placeholder="Subject"
                        value={supportForm.subject}
                        onChange={(e) => setSupportForm((f) => ({ ...f, subject: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <textarea
                        rows={3}
                        required
                        placeholder="Describe your issue..."
                        value={supportForm.message}
                        onChange={(e) => setSupportForm((f) => ({ ...f, message: e.target.value }))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl font-black text-slate-950 text-sm cursor-pointer"
                        style={{ background: `linear-gradient(to right, ${primaryColor}, #2563eb)` }}
                      >
                        Submit Message
                      </button>
                    </form>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CMS Info Modal */}
          <AnimatePresence>
            {cmsModalData && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setCmsModalData(null)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-2xl bg-[#080d1a] border border-slate-800 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black flex items-center gap-2">
                      <Info className="w-4 h-4" style={{ color: primaryColor }} /> {cmsModalData.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setCmsModalData(null)}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{cmsModalData.content}</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Product Details Modal */}
          {selectedProduct && (
            <Suspense fallback={null}>
              <ProductDetailsModal
                product={selectedProduct}
                isOpen={Boolean(selectedProduct)}
                onClose={() => setSelectedProduct(null)}
                onAddToCart={handleAddToCart}
                onBuyNow={(product, quantity, variants) => {
                  handleAddToCart(product, quantity, variants);
                  setSelectedProduct(null);
                  setCheckoutOpen(true);
                }}
                isWished={wishlist.includes(selectedProduct._id)}
                onToggleWishlist={handleToggleWishlist}
                user={user}
              />
            </Suspense>
          )}

          {/* Checkout Modal */}
          {checkoutOpen && (
            <Suspense fallback={null}>
              <CheckoutModal
                isOpen={checkoutOpen}
                onClose={() => setCheckoutOpen(false)}
                cart={cart}
                subTotal={cartSubtotal}
                totalAmount={Math.max(0, cartSubtotal - discountAmount)}
                discountAmount={discountAmount}
                appliedCoupon={appliedCoupon}
                user={user}
                storeConfig={storeConfig}
                onOrderComplete={() => {
                  setCart([]);
                  setAppliedCoupon(null);
                  setCouponInput('');
                  setCheckoutOpen(false);
                  playUiSound('success');
                  triggerToast('Order placed successfully!', false);
                }}
                primaryColor={primaryColor}
              />
            </Suspense>
          )}

          {/* Auth Modal */}
          {showAuth && (
            <Suspense fallback={null}>
              <AuthModal
                isOpen={showAuth}
                onClose={() => setShowAuth(false)}
                onLoginSuccess={(userData) => {
                  const session = userData || {};
                  const userRecord = session.user && typeof session.user === 'object' ? session.user : session;
                  const normalizedUser = {
                    ...userRecord,
                    token: session.token || session.accessToken || session.access_token || userRecord.token || userRecord.accessToken,
                  };
                  setUser(normalizedUser);
                  const saved = persistStorage('userInfo', normalizedUser);
                  setShowAuth(false);
                  triggerToast(saved
                    ? `Welcome, ${normalizedUser?.name || 'User'}!`
                    : 'Signed in for this session; browser storage is unavailable.');
                }}
              />
            </Suspense>
          )}

          {/* Scroll to Top */}
          {showScrollTop && (
            <button
              type="button"
              aria-label="Scroll to top"
              onClick={() => mainScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30 w-10 h-10 rounded-full bg-[#080d1a]/95 border-2 flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition-transform"
              style={{ borderColor: primaryColor, color: primaryColor }}
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}

          {/* Toast Notification */}
          <AnimatePresence>
            {toastMsg && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] px-4 py-2.5 rounded-xl bg-[#080d1a]/95 border text-xs sm:text-sm font-bold text-white shadow-2xl flex items-center gap-2 whitespace-nowrap"
                style={{ borderColor: primaryColor }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                {toastMsg}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </GoogleOAuthProvider>
  );
}

export default App;
