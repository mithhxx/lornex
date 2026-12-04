import { useState, useEffect, memo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShoppingCart,
  Heart,
  Star,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  Zap,
  Check,
  MapPin,
  Share2,
  Send,
  AlertTriangle
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE || 'https://lorn-m6c2.onrender.com';

const resolveImageUrl = (imgPath) => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return imgPath;
  const cleanPath = imgPath.startsWith('/') ? imgPath : `/${imgPath}`;
  return `${API_BASE}${cleanPath}`;
};

const ProductDetailsModal = memo(
  ({ product, isOpen, onClose, onAddToCart, onBuyNow, isWished, onToggleWishlist, user }) => {
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);
    const [activeImgIdx, setActiveImgIdx] = useState(0);

    // Variants
    const [selectedColour, setSelectedColour] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedStorage, setSelectedStorage] = useState('');

    // Pincode Delivery Check
    const [pincode, setPincode] = useState('');
    const [pincodeStatus, setPincodeStatus] = useState(null);
    const [checkingPin, setCheckingPin] = useState(false);

    // Reviews
    const [reviews, setReviews] = useState([]);
    const [ratingInput, setRatingInput] = useState(5);
    const [commentInput, setCommentInput] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [copiedShare, setCopiedShare] = useState(false);

    useEffect(() => {
      if (isOpen && product) {
        setQty(1);
        setAdded(false);
        setActiveImgIdx(0);
        setPincodeStatus(null);
        setSelectedColour(product.colours?.[0] || '');
        setSelectedSize(product.sizes?.[0] || '');
        setSelectedStorage(product.storageOptions?.[0] || '');
        setReviews(product.reviews || []);
      }
    }, [isOpen, product]);

    // Escape key to close & lock background scroll
    useEffect(() => {
      if (!isOpen) return;
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }, [isOpen, onClose]);

    if (!product) return null;

    const gallery =
      product.images && product.images.length > 0
        ? product.images
        : [product.image || product.mainImage].filter(Boolean);

    const oldPrice = product.originalPrice || Math.round(product.price * 1.35);
    const discountPercent =
      oldPrice > product.price ? Math.round(((oldPrice - product.price) / oldPrice) * 100) : 26;
    const maxStock = product.countInStock !== undefined ? product.countInStock : 99;
    const inStock = maxStock > 0;
    const isLowStock = inStock && product.countInStock !== undefined && product.countInStock <= 5;
    const totalPrice = product.price * qty;

    const variantPayload = {
      selectedColour,
      selectedSize,
      selectedStorage,
    };

    const handleAdd = () => {
      if (!inStock) return;
      for (let i = 0; i < qty; i++) {
        onAddToCart(product, variantPayload);
      }
      setAdded(true);
      setTimeout(() => setAdded(false), 900);
    };

    const handleCheckPincode = async (e) => {
      e.preventDefault();
      if (pincode.trim().length < 6) return;
      setCheckingPin(true);
      try {
        const res = await axios.get(`${API_BASE}/api/store/check-pincode/${pincode.trim()}`);
        setPincodeStatus(res.data);
      } catch {
        setPincodeStatus({
          available: true,
          message: `Express delivery available in ${product.estimatedDeliveryDays || 4} days`,
        });
      } finally {
        setCheckingPin(false);
      }
    };

    const handleReviewSubmit = async (e) => {
      e.preventDefault();
      if (!commentInput.trim()) return;
      setSubmittingReview(true);
      try {
        if (!product._id.startsWith('lornex-')) {
          const res = await axios.post(`${API_BASE}/api/products/${product._id}/reviews`, {
            name: user?.name || 'Verified Buyer',
            rating: ratingInput,
            comment: commentInput.trim(),
            user: user?._id,
          });
          if (res.data?.reviews) setReviews(res.data.reviews);
        } else {
          setReviews((prev) => [
            {
              name: user?.name || 'Verified Buyer',
              rating: ratingInput,
              comment: commentInput.trim(),
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]);
        }
        setCommentInput('');
        setRatingInput(5);
      } catch (err) {
        alert(err.response?.data?.message || 'Unable to post review');
      } finally {
        setSubmittingReview(false);
      }
    };

    const handleShare = () => {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    };

    return (
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Dark Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />

            {/* Neon Glass Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#0b1120] border border-cyan-400/40 shadow-[0_0_60px_rgba(6,182,212,0.3)] text-white transform-gpu"
            >
              {/* Top Action Buttons (Share & Close) */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  title="Copy Share Link"
                  className="px-3 h-9 rounded-full bg-slate-900/90 hover:bg-white/20 border border-white/15 flex items-center gap-1.5 text-xs font-bold text-cyan-300 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copiedShare ? 'Copied!' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  aria-label="Close product details"
                  onClick={onClose}
                  className="w-9 h-9 rounded-full bg-slate-900/90 hover:bg-white/20 border border-white/15 flex items-center justify-center text-gray-300 hover:text-white cursor-pointer active:scale-90 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Product Image Gallery Section */}
                <div className="md:col-span-6 relative bg-slate-950 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/10">
                  <div className="relative w-full aspect-square max-h-[360px] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 group">
                    <img
                      src={resolveImageUrl(gallery[activeImgIdx] || product.image)}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.3';
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-bold uppercase shadow">
                      {product.category}
                    </span>
                  </div>

                  {/* Multiple Image Thumbnails */}
                  {gallery.length > 1 && (
                    <div className="flex items-center gap-2.5 mt-4 overflow-x-auto max-w-full">
                      {gallery.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveImgIdx(idx)}
                          className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                            activeImgIdx === idx ? 'border-cyan-400 scale-105' : 'border-slate-800 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={resolveImageUrl(img)} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Customer Reviews Section inside Left Column */}
                  <div className="w-full mt-6 pt-5 border-t border-white/10">
                    <h4 className="text-sm font-black uppercase tracking-wider text-cyan-300 mb-3">
                      Customer Reviews ({reviews.length})
                    </h4>

                    <form onSubmit={handleReviewSubmit} className="flex gap-2 mb-3">
                      <select
                        value={ratingInput}
                        onChange={(e) => setRatingInput(Number(e.target.value))}
                        className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-cyan-300"
                      >
                        {[5, 4, 3, 2, 1].map((r) => (
                          <option key={r} value={r}>
                            {r} ★
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Write a review..."
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>

                    <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                      {reviews.length === 0 ? (
                        <p className="text-xs text-slate-400">No reviews yet. Be the first to review!</p>
                      ) : (
                        reviews.map((rev, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white">{rev.name}</span>
                              <span className="text-cyan-400 font-black">{'★'.repeat(rev.rating || 5)}</span>
                            </div>
                            <p className="text-slate-300 mt-1">{rev.comment}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Product Details & Actions */}
                <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    {/* Rating & Stock Badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className="w-4 h-4 fill-cyan-400 text-cyan-400" />
                        ))}
                        <span className="text-xs text-gray-300 ml-1">
                          ({product.rating ? Number(product.rating).toFixed(1) : '4.9'} · {reviews.length || 128} Reviews)
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          inStock
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                            : 'bg-red-500/15 border-red-400/40 text-red-300'
                        }`}
                      >
                        {inStock ? `In Stock${product.countInStock ? ` (${product.countInStock})` : ''}` : 'Out of Stock'}
                      </span>
                    </div>

                    {/* Low Stock Alert */}
                    {isLowStock && (
                      <div className="mb-3 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Hurry! Only {product.countInStock} left in stock.</span>
                      </div>
                    )}

                    {/* Title & Brand */}
                    {product.brand && (
                      <span className="text-xs font-black uppercase tracking-widest text-purple-400">
                        {product.brand}
                      </span>
                    )}
                    <h2 className="text-2xl sm:text-3xl font-black text-white leading-snug">
                      {product.name}
                    </h2>

                    {/* Price Block */}
                    <div className="flex items-baseline gap-3 mt-4 pb-4 border-b border-white/10">
                      <span className="text-3xl font-black text-cyan-300">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="line-through text-base text-gray-500">
                        ₹{oldPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-xs font-bold">
                        SAVE {discountPercent}%
                      </span>
                    </div>

                    {/* Variant Selectors (Colour / Size / Storage) */}
                    {(product.colours?.length > 0 || product.sizes?.length > 0 || product.storageOptions?.length > 0) && (
                      <div className="mt-4 space-y-3 pb-4 border-b border-white/10">
                        {product.colours?.length > 0 && (
                          <div>
                            <span className="text-xs font-bold text-slate-400 block mb-1.5">
                              Colour: <strong className="text-white">{selectedColour}</strong>
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {product.colours.map((c) => (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() => setSelectedColour(c)}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                                    selectedColour === c
                                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                                      : 'border-slate-700 text-slate-300'
                                  }`}
                                >
                                  {c}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {product.sizes?.length > 0 && (
                          <div>
                            <span className="text-xs font-bold text-slate-400 block mb-1.5">
                              Size: <strong className="text-white">{selectedSize}</strong>
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {product.sizes.map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() => setSelectedSize(sz)}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                                    selectedSize === sz
                                      ? 'border-purple-400 bg-purple-500/20 text-purple-300'
                                      : 'border-slate-700 text-slate-300'
                                  }`}
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {product.storageOptions?.length > 0 && (
                          <div>
                            <span className="text-xs font-bold text-slate-400 block mb-1.5">
                              Storage / RAM: <strong className="text-white">{selectedStorage}</strong>
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {product.storageOptions.map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setSelectedStorage(st)}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                                    selectedStorage === st
                                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300'
                                      : 'border-slate-700 text-slate-300'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    <p className="mt-4 text-sm text-gray-300 leading-relaxed">
                      {product.description ||
                        'Engineered with flagship components, ultra-low latency connectivity, and durable build quality backed by LORNEX official warranty.'}
                    </p>

                    {/* Pincode Delivery Checker */}
                    <div className="mt-4 p-3 rounded-2xl bg-slate-950/90 border border-slate-800">
                      <form onSubmit={handleCheckPincode} className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="Enter 6-digit Pincode"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                          className="flex-1 bg-transparent text-xs font-bold text-white placeholder-slate-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={checkingPin || pincode.length < 6}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-black text-cyan-300 cursor-pointer disabled:opacity-40"
                        >
                          {checkingPin ? '...' : 'Check'}
                        </button>
                      </form>
                      {pincodeStatus && (
                        <p
                          className={`mt-1.5 text-xs font-bold ${
                            pincodeStatus.available ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {pincodeStatus.message}
                        </p>
                      )}
                    </div>

                    {/* Highlight Badges */}
                    <div className="grid grid-cols-2 gap-2.5 mt-4">
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-gray-300">
                        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>{product.warranty || '1-Year Official Warranty'}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-gray-300">
                        <Truck className="w-4 h-4 text-purple-400 shrink-0" />
                        <span>Est. Delivery: {product.estimatedDeliveryDays || 4} Days</span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity & Action Buttons */}
                  <div className="mt-6 pt-5 border-t border-white/10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-bold text-gray-300">Quantity</span>
                      <div className="flex items-center gap-3 bg-slate-950 px-3 py-1.5 rounded-xl border border-white/15">
                        <button
                          type="button"
                          disabled={qty <= 1}
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-90 disabled:opacity-30"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-base font-black text-cyan-300 w-6 text-center tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={!inStock || qty >= maxStock}
                          onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-90 disabled:opacity-30"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={handleAdd}
                        className={`flex-1 py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all disabled:opacity-40 ${
                          added
                            ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                            : 'bg-white/10 hover:bg-white/15 border border-cyan-400/40 text-cyan-300'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="w-4 h-4" /> Added ({qty})
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4" /> Add to Cart
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={!inStock}
                        onClick={() => onBuyNow(product, qty, variantPayload)}
                        className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 hover:brightness-110 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all shadow-[0_0_25px_rgba(6,182,212,0.45)] disabled:opacity-40"
                      >
                        <Zap className="w-4 h-4 fill-current" />
                        <span>
                          Buy Now{qty > 1 ? ` · ₹${totalPrice.toLocaleString('en-IN')}` : ''}
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label="Toggle wishlist"
                        onClick={() => onToggleWishlist(product._id)}
                        className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 cursor-pointer active:scale-90 transition-all"
                      >
                        <Heart
                          className={`w-5 h-5 ${
                            isWished ? 'text-pink-400 fill-pink-400' : 'text-gray-300'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }
);

export default ProductDetailsModal;