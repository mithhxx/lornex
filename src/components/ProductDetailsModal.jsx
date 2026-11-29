import { useState, useEffect, memo } from 'react';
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
  Sparkles,
} from 'lucide-react';

const ProductDetailsModal = memo(
  ({ product, isOpen, onClose, onAddToCart, onBuyNow, isWished, onToggleWishlist }) => {
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);

    useEffect(() => {
      if (isOpen) {
        setQty(1);
        setAdded(false);
      }
    }, [isOpen, product]);

    if (!product) return null;

    const oldPrice = Math.round(product.price * 1.35);

    const handleAdd = () => {
      for (let i = 0; i < qty; i++) {
        onAddToCart(product);
      }
      setAdded(true);
      setTimeout(() => setAdded(false), 900);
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
              className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0b1120] border border-cyan-400/40 shadow-[0_0_60px_rgba(6,182,212,0.3)] text-white transform-gpu"
            >
              {/* Close Button */}
              <button
                type="button"
                aria-label="Close product details"
                onClick={onClose}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-900/90 hover:bg-white/20 border border-white/15 flex items-center justify-center text-gray-300 hover:text-white cursor-pointer active:scale-90 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Product Image Section */}
                <div className="md:col-span-6 relative bg-slate-950 p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-white/10">
                  <div className="relative w-full aspect-square max-h-[360px] rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-bold uppercase shadow">
                      {product.category}
                    </span>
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
                        <span className="text-xs text-gray-400 ml-1">(4.9 · 128 Reviews)</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-bold">
                        In Stock
                      </span>
                    </div>

                    {/* Title */}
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
                        SAVE 26%
                      </span>
                    </div>

                    {/* Description */}
                    <p className="mt-4 text-sm text-gray-300 leading-relaxed">
                      {product.description ||
                        'Engineered with flagship components, ultra-low latency connectivity, and durable build quality backed by LORNEX official warranty.'}
                    </p>

                    {/* Highlight Badges */}
                    <div className="grid grid-cols-2 gap-2.5 mt-5">
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-gray-300">
                        <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>1-Year Warranty</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-xs text-gray-300">
                        <Truck className="w-4 h-4 text-purple-400 shrink-0" />
                        <span>Free Express Delivery</span>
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
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-90"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-base font-black text-cyan-300 w-6 text-center tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => q + 1)}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-90"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleAdd}
                        className={`flex-1 py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all ${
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
                        onClick={() => onBuyNow(product, qty)}
                        className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 hover:brightness-110 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all shadow-[0_0_25px_rgba(6,182,212,0.45)]"
                      >
                        <Zap className="w-4 h-4 fill-current" />
                        <span>Buy Now</span>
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