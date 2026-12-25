import { useState, useEffect, memo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE } from '../config';
import StoreImage from './StoreImage';
import {
  X,
  MapPin,
  Phone,
  User,
  Smartphone,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  PackageCheck,
  Sparkles,
  Copy,
  Check,
  Building2,
  Wallet,
  Gift,
  FileText
} from 'lucide-react';

const PAYMENT_METHODS = [
  {
    id: 'gpay',
    title: 'Google Pay / UPI',
    subtitle: 'Instant Zero-Fee Payment via GPay, PhonePe, Paytm',
    icon: Smartphone,
    badge: 'INSTANT',
  },
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'Visa, Mastercard, RuPay with 256-bit Encryption',
    icon: CreditCard,
    badge: 'SECURE',
  },
  {
    id: 'netbanking',
    title: 'Net Banking',
    subtitle: 'SBI, HDFC, ICICI, Axis, Federal & all major Indian banks',
    icon: Building2,
    badge: 'BANK',
  },
  {
    id: 'wallet',
    title: 'Digital Wallets',
    subtitle: 'Amazon Pay, Paytm Wallet, PhonePe Wallet',
    icon: Wallet,
    badge: 'FAST',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay advance online & remaining in cash/UPI on delivery',
    icon: Banknote,
    badge: 'POPULAR',
  },
];

const CheckoutModal = memo(
  ({
    isOpen,
    onClose,
    cart,
    subTotal,
    totalAmount,
    discountAmount,
    appliedCoupon,
    user,
    storeConfig,
    onOrderComplete,
  }) => {
    const [fullName, setFullName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.mobile || '');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [pincode, setPincode] = useState('');

    // Payment States
    const [paymentMethod, setPaymentMethod] = useState('gpay');
    const [upiId, setUpiId] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvv, setCardCvv] = useState('');
    const [selectedBank, setSelectedBank] = useState('SBI');
    const [selectedWallet, setSelectedWallet] = useState('Amazon Pay');

    // Gift Card State
    const [giftCardInput, setGiftCardInput] = useState('');
    const [giftCardDiscount, setGiftCardDiscount] = useState(0);
    const [giftCardMsg, setGiftCardMsg] = useState('');

    const [formError, setFormError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderConfirmed, setOrderConfirmed] = useState(null);
    const [copiedOrderId, setCopiedOrderId] = useState(false);

    useEffect(() => {
      if (isOpen) {
        setFullName((current) => current || user?.name || '');
        setPhone((current) => current || user?.mobile || '');
        const defAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
        if (defAddr) {
          setFullName((current) => current || defAddr.fullName || user?.name || '');
          setPhone((current) => current || defAddr.phone || user?.mobile || '');
          setAddress((current) => current || defAddr.houseStreet || '');
          setCity((current) => current || defAddr.city || '');
          setPincode((current) => current || defAddr.pincode || '');
        }
        setFormError('');
        setIsProcessing(false);
        setOrderConfirmed(null);
        setGiftCardDiscount(0);
        setGiftCardMsg('');
      }
    }, [isOpen, user]);

    // Dynamic Shipping & GST from StoreConfig
    const freeThreshold = storeConfig?.shipping?.freeShippingThreshold ?? 1999;
    const baseDelivery = storeConfig?.shipping?.standardCharge ?? 99;
    const deliveryCharge =
      totalAmount >= freeThreshold || appliedCoupon?.code === 'FREESHIP' ? 0 : baseDelivery;

    const gstPercent = storeConfig?.tax?.enableGst === false
      ? 0
      : Number(storeConfig?.tax?.gstPercentage ?? storeConfig?.taxRate ?? 0);
    const taxAmount = Math.round((totalAmount * gstPercent) / 100);

    const grandTotal = Math.max(0, totalAmount + deliveryCharge + taxAmount - giftCardDiscount);

    // COD Advance Calculation
    const codAdvancePercent = storeConfig?.shipping?.codAdvancePercent ?? 20;
    const codAdvanceAmount =
      paymentMethod === 'cod' && codAdvancePercent > 0
        ? Math.round((grandTotal * codAdvancePercent) / 100)
        : 0;
    const codRemainingAmount = grandTotal - codAdvanceAmount;

    const handleSelectSavedAddress = (addr) => {
      setFullName(addr.fullName || fullName);
      setPhone(addr.phone || phone);
      setAddress(addr.houseStreet || '');
      setCity(addr.city || '');
      setPincode(addr.pincode || '');
    };

    const handleRedeemGiftCard = async () => {
      if (!giftCardInput.trim()) return;
      try {
        const res = await axios.post(`${API_BASE}/api/admin/giftcards/redeem`, {
          code: giftCardInput.trim(),
        });
        if (res.data?.valid) {
          const balance = Number(res.data.balance);
          if (!Number.isFinite(balance) || balance <= 0) {
            setGiftCardDiscount(0);
            setGiftCardMsg('Gift card has no available balance.');
            return;
          }
          const usable = Math.min(balance, totalAmount);
          setGiftCardDiscount(usable);
          setGiftCardMsg(`Gift card applied! -₹${usable}`);
        } else {
          setGiftCardDiscount(0);
          setGiftCardMsg(res.data?.message || 'Invalid gift card code');
        }
      } catch (err) {
        setGiftCardDiscount(0);
        setGiftCardMsg(err.response?.data?.message || 'Invalid gift card code');
      }
    };

    const handlePlaceOrder = async (e) => {
      e.preventDefault();
      setFormError('');

      if (!fullName.trim() || fullName.trim().length < 2) {
        setFormError('Please enter your full name for delivery.');
        return;
      }
      if (!/^\d{10}$/.test(phone.trim())) {
        setFormError('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (!address.trim() || address.trim().length < 8) {
        setFormError('Please enter your complete house/street delivery address.');
        return;
      }
      if (!city.trim() || !/^\d{6}$/.test(pincode.trim())) {
        setFormError('Please enter your city and a valid 6-digit PIN code.');
        return;
      }
      if (paymentMethod === 'gpay' && !upiId.includes('@')) {
        setFormError('Please enter a valid UPI ID (e.g., yourname@okicici).');
        return;
      }
      if (
        paymentMethod === 'card' &&
        (cardNumber.replace(/\s/g, '').length < 12 || !cardExpiry || cardCvv.length < 3)
      ) {
        setFormError('Please enter valid card details.');
        return;
      }

      setIsProcessing(true);

      const fullFormattedAddress = `${address.trim()}, ${city.trim()} - ${pincode.trim()}`;
      const selectedPaymentLabel = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.title;
      const mappedPaymentMethod =
        paymentMethod === 'gpay'
          ? 'UPI'
          : paymentMethod === 'card'
          ? 'Card'
          : paymentMethod === 'netbanking'
          ? 'NetBanking'
          : paymentMethod === 'wallet'
          ? 'Wallet'
          : 'COD';

      const orderPayload = {
        user: user?._id || undefined,
        customerName: fullName.trim(),
        phone: phone.trim(),
        address: fullFormattedAddress,
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          houseStreet: address.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
        },
        items: cart.map((item) => ({
          product: item._id && !item._id.startsWith('lornex-') ? item._id : undefined,
          name: item.name,
          image: item.image || item.mainImage,
          price: item.price,
          quantity: Number(item.qty || item.quantity || 1),
          selectedColour: item.selectedColour,
          selectedSize: item.selectedSize,
          selectedStorage: item.selectedStorage,
        })),
        subtotal: subTotal || totalAmount + (discountAmount || 0),
        discountAmount: (discountAmount || 0) + giftCardDiscount,
        couponCode: appliedCoupon?.code || '',
        shippingCharge: deliveryCharge,
        taxAmount,
        totalAmount: grandTotal,
        paymentMethod: mappedPaymentMethod,
        paymentStatus: mappedPaymentMethod === 'COD' ? 'Pending' : 'Paid',
      };

      try {
        const response = await fetch(`${API_BASE}/api/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderPayload),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Failed to place order.');
        }

        const generatedOrderId =
          data.invoiceNumber ||
          (data._id
            ? `LRX-${data._id.slice(-6).toUpperCase()}`
            : `LRX-${Math.floor(100000 + Math.random() * 900000)}`);

        const receipt = {
          orderId: generatedOrderId,
          dbId: data._id,
          customer: fullName.trim(),
          phone: phone.trim(),
          fullAddress: fullFormattedAddress,
          paymentLabel: selectedPaymentLabel,
          amountPaid: grandTotal,
          itemsCount: cart.reduce((sum, item) => sum + Number(item.qty || item.quantity || 1), 0),
        };

        setIsProcessing(false);
        setOrderConfirmed(receipt);
        onOrderComplete(receipt);
      } catch (error) {
        setIsProcessing(false);
        setFormError(
          error.message || 'സെർവറുമായി ബന്ധപ്പെടാൻ സാധിച്ചില്ല. ബാക്കെൻഡ് പ്രവർത്തിക്കുന്നുണ്ടോ എന്ന് പരിശോധിക്കുക.'
        );
      }
    };

    const handleCopyId = () => {
      if (!orderConfirmed) return;
      navigator.clipboard?.writeText(orderConfirmed.orderId);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 1800);
    };

    return (
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 antialiased">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/85"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#080d1a] border-2 border-cyan-400/60 shadow-[0_0_55px_rgba(34,211,238,0.3)] text-white transform-gpu"
            >
              {/* Header */}
              <div className="sticky top-0 z-20 px-6 py-4 bg-[#060b16] border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 text-slate-950 flex items-center justify-center font-black">
                    <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
                  </span>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      {orderConfirmed ? 'Order Confirmed & Invoice Generated' : 'Secure Express Checkout'}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-cyan-300">
                      LORNEX Protected Transaction · 1-Year Official Warranty
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close checkout"
                  onClick={onClose}
                  className="w-10 h-10 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-white cursor-pointer active:scale-90 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {orderConfirmed ? (
                <div className="p-6 sm:p-10 text-center max-w-2xl mx-auto">
                  <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                    <CheckCircle2 className="w-11 h-11 stroke-[2.5]" />
                  </div>

                  <span className="px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
                    PAYMENT & ORDER VERIFIED
                  </span>

                  <h3 className="mt-4 text-3xl sm:text-4xl font-black text-white">
                    Thank You, {orderConfirmed.customer}!
                  </h3>
                  <p className="mt-2 text-base sm:text-lg text-slate-300">
                    Your LORNEX electronics order has been confirmed and queued for express dispatch.
                  </p>

                  <div className="mt-7 p-6 rounded-2xl bg-[#04070f] border-2 border-slate-800 text-left space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <span className="text-sm font-bold text-slate-400 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-cyan-400" /> INVOICE / ORDER ID
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyId}
                        className="flex items-center gap-2 px-3 py-1 rounded-lg bg-cyan-400/15 border border-cyan-400/40 text-cyan-300 text-base font-black cursor-pointer"
                      >
                        <span>{orderConfirmed.orderId}</span>
                        {copiedOrderId ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-base">
                      <div>
                        <span className="text-xs font-bold text-slate-400 uppercase block">Delivery Address</span>
                        <span className="font-bold text-white mt-0.5 block">{orderConfirmed.fullAddress}</span>
                        <span className="text-sm font-semibold text-cyan-300 mt-0.5 block">
                          Phone: +91 {orderConfirmed.phone}
                        </span>
                      </div>

                      <div>
                        <span className="text-xs font-bold text-slate-400 uppercase block">Payment Method</span>
                        <span className="font-bold text-white mt-0.5 block">{orderConfirmed.paymentLabel}</span>
                        <span className="text-lg font-black text-emerald-400 mt-0.5 block">
                          Total: ₹{orderConfirmed.amountPaid.toLocaleString('en-IN')} ({orderConfirmed.itemsCount} items)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-6 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-400 text-cyan-300 font-black text-base uppercase tracking-wider cursor-pointer"
                    >
                      Print / Save Invoice
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:brightness-110 text-white font-black text-base uppercase tracking-wider cursor-pointer active:scale-95 transition-all shadow-[0_0_25px_rgba(34,211,238,0.4)]"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 p-6 sm:p-8 space-y-7 border-b lg:border-b-0 lg:border-r border-slate-800">
                    {formError && (
                      <div
                        role="alert"
                        className="p-4 rounded-xl bg-red-950/70 border-2 border-red-500/60 text-red-200 text-base font-bold"
                      >
                        {formError}
                      </div>
                    )}

                    {/* Section 1: Delivery Address */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-lg bg-cyan-400 text-slate-950 font-black text-sm flex items-center justify-center">
                            1
                          </span>
                          <h3 className="text-xl font-black text-white">Delivery Address</h3>
                        </div>

                        {user?.addresses?.length > 0 && (
                          <div className="flex gap-1.5">
                            {user.addresses.map((addr, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handleSelectSavedAddress(addr)}
                                className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-bold cursor-pointer"
                              >
                                {addr.label || `Saved #${i + 1}`}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-bold text-slate-200 mb-1.5">Full Name *</label>
                          <div className="relative">
                            <User className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                            <input
                              type="text"
                              placeholder="Enter recipient name"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border-2 border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-200 mb-1.5">Mobile Number *</label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                            <input
                              type="tel"
                              maxLength={10}
                              placeholder="10-digit mobile number"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border-2 border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-sm font-bold text-slate-200 mb-1.5">
                            House / Flat, Building, Street & Landmark *
                          </label>
                          <div className="relative">
                            <MapPin className="w-4 h-4 text-cyan-400 absolute left-3.5 top-3.5" />
                            <input
                              type="text"
                              placeholder="House No, Street Name, Area / Landmark"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border-2 border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-200 mb-1.5">City / District *</label>
                          <input
                            type="text"
                            placeholder="e.g., Kasaragod, Kochi, Bangalore"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full h-11 px-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border-2 border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-200 mb-1.5">PIN Code *</label>
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="6-digit PIN code"
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                            className="w-full h-11 px-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border-2 border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Section 2: Payment Method */}
                    <div className="pt-5 border-t border-slate-800">
                      <div className="flex items-center gap-2.5 mb-4">
                        <span className="w-7 h-7 rounded-lg bg-purple-500 text-white font-black text-sm flex items-center justify-center">
                          2
                        </span>
                        <h3 className="text-xl font-black text-white">Select Payment Method</h3>
                      </div>

                      <div className="space-y-3">
                        {PAYMENT_METHODS.map((method) => {
                          const Icon = method.icon;
                          const isSelected = paymentMethod === method.id;
                          return (
                            <div
                              key={method.id}
                              onClick={() => setPaymentMethod(method.id)}
                              className={`p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                                isSelected
                                  ? 'bg-[#0e1933] border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                                  : 'bg-[#04070f] border-slate-800 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3.5">
                                  <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                      isSelected
                                        ? 'bg-cyan-400 text-slate-950'
                                        : 'bg-slate-900 text-slate-300'
                                    }`}
                                  >
                                    <Icon className="w-5 h-5 stroke-[2.5]" />
                                  </div>
                                  <div>
                                    <div className="text-base font-extrabold text-white">{method.title}</div>
                                    <div className="text-xs sm:text-sm text-slate-300">{method.subtitle}</div>
                                  </div>
                                </div>

                                <span className="px-2.5 py-1 rounded-md bg-cyan-400/15 text-cyan-300 text-xs font-black">
                                  {method.badge}
                                </span>
                              </div>

                              {isSelected && method.id === 'gpay' && (
                                <div className="mt-4 pt-3 border-t border-slate-700/80" onClick={(e) => e.stopPropagation()}>
                                  <label className="block text-xs font-bold text-cyan-300 uppercase mb-1.5">
                                    Enter Google Pay / UPI ID
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="yourname@okaxis or mobile@ybl"
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border border-cyan-400/60 focus:border-cyan-300 focus:outline-none text-base font-semibold"
                                  />
                                </div>
                              )}

                              {isSelected && method.id === 'card' && (
                                <div className="mt-4 pt-3 border-t border-slate-700/80 grid grid-cols-3 gap-3" onClick={(e) => e.stopPropagation()}>
                                  <input
                                    type="text"
                                    maxLength={16}
                                    placeholder="Card Number (16 digits)"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                                    className="col-span-3 h-11 px-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border border-cyan-400/60 focus:outline-none text-base font-semibold"
                                  />
                                  <input
                                    type="text"
                                    maxLength={5}
                                    placeholder="MM/YY"
                                    value={cardExpiry}
                                    onChange={(e) => setCardExpiry(e.target.value)}
                                    className="col-span-2 h-11 px-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                                  />
                                  <input
                                    type="password"
                                    maxLength={4}
                                    placeholder="CVV"
                                    value={cardCvv}
                                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                                    className="col-span-1 h-11 px-4 rounded-xl bg-[#04070f] text-white placeholder-slate-500 border border-slate-700 focus:border-cyan-400 focus:outline-none text-base font-semibold"
                                  />
                                </div>
                              )}

                              {isSelected && method.id === 'netbanking' && (
                                <div className="mt-4 pt-3 border-t border-slate-700/80" onClick={(e) => e.stopPropagation()}>
                                  <select
                                    value={selectedBank}
                                    onChange={(e) => setSelectedBank(e.target.value)}
                                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] text-white border border-cyan-400/60 text-base font-semibold"
                                  >
                                    <option value="SBI">State Bank of India (SBI)</option>
                                    <option value="HDFC">HDFC Bank</option>
                                    <option value="ICICI">ICICI Bank</option>
                                    <option value="Axis">Axis Bank</option>
                                    <option value="Federal">Federal Bank</option>
                                  </select>
                                </div>
                              )}

                              {isSelected && method.id === 'wallet' && (
                                <div className="mt-4 pt-3 border-t border-slate-700/80" onClick={(e) => e.stopPropagation()}>
                                  <select
                                    value={selectedWallet}
                                    onChange={(e) => setSelectedWallet(e.target.value)}
                                    className="w-full h-11 px-4 rounded-xl bg-[#04070f] text-white border border-cyan-400/60 text-base font-semibold"
                                  >
                                    <option value="Amazon Pay">Amazon Pay Wallet</option>
                                    <option value="Paytm Wallet">Paytm Wallet</option>
                                    <option value="PhonePe Wallet">PhonePe Wallet</option>
                                  </select>
                                </div>
                              )}

                              {isSelected && method.id === 'cod' && codAdvancePercent > 0 && (
                                <div className="mt-4 pt-3 border-t border-slate-700/80 text-xs sm:text-sm space-y-1">
                                  <p className="text-amber-300 font-bold">
                                    COD Advance ({codAdvancePercent}%): ₹{codAdvanceAmount.toLocaleString('en-IN')}
                                  </p>
                                  <p className="text-slate-300">
                                    Payable on Delivery: ₹{codRemainingAmount.toLocaleString('en-IN')}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Order Summary */}
                  <div className="lg:col-span-5 p-6 sm:p-8 bg-[#050914] flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-5">
                        <PackageCheck className="w-5 h-5 text-cyan-400" />
                        <h3 className="text-xl font-black text-white">Order Summary</h3>
                      </div>

                      <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                        {cart.map((item) => (
                          <div
                            key={`${item._id}-${item.selectedColour}`}
                            className="p-3 rounded-xl bg-[#080d1a] border border-slate-800 flex items-center gap-3"
                          >
                            <StoreImage
                              src={item.image || item.mainImage}
                              alt={item.name}
                              className="w-14 h-14 rounded-lg object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="truncate text-sm font-extrabold text-white">{item.name}</h4>
                              <span className="text-xs font-bold text-slate-400">
                                Qty: {item.qty} {item.selectedColour ? `• ${item.selectedColour}` : ''}
                              </span>
                            </div>
                            <span className="text-base font-black text-cyan-300">
                              ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-800">
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Gift className="w-4 h-4 text-purple-400 absolute left-3 top-3" />
                            <input
                              type="text"
                              placeholder="Gift Card Code"
                              value={giftCardInput}
                              onChange={(e) => setGiftCardInput(e.target.value.toUpperCase())}
                              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#080d1a] border border-slate-700 text-xs font-bold text-white uppercase focus:outline-none focus:border-purple-400"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleRedeemGiftCard}
                            className="px-4 h-10 rounded-xl bg-purple-600/30 border border-purple-500 text-purple-300 text-xs font-black cursor-pointer"
                          >
                            Redeem
                          </button>
                        </div>
                        {giftCardMsg && (
                          <p className={`mt-1 text-xs font-bold ${giftCardDiscount > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {giftCardMsg}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-800 space-y-2.5 text-base">
                        <div className="flex justify-between text-slate-300 font-semibold">
                          <span>Items Subtotal</span>
                          <span>₹{(totalAmount + discountAmount).toLocaleString('en-IN')}</span>
                        </div>

                        {discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-400 font-bold">
                            <span>Coupon ({appliedCoupon?.code})</span>
                            <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        {giftCardDiscount > 0 && (
                          <div className="flex justify-between text-purple-400 font-bold">
                            <span>Gift Card</span>
                            <span>-₹{giftCardDiscount.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        {taxAmount > 0 && (
                          <div className="flex justify-between text-slate-300 font-semibold">
                            <span>GST ({gstPercent}%)</span>
                            <span>₹{taxAmount.toLocaleString('en-IN')}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-slate-300 font-semibold">
                          <span>Express Delivery</span>
                          <span className={deliveryCharge === 0 ? 'text-cyan-300 font-extrabold' : ''}>
                            {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                          <span className="text-lg font-extrabold text-white">Grand Total</span>
                          <span className="text-3xl font-black text-cyan-300">
                            ₹{grandTotal.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 hover:brightness-110 active:scale-95 disabled:opacity-60 text-white font-black text-base uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer transition-all shadow-[0_0_25px_rgba(34,211,238,0.45)]"
                      >
                        {isProcessing ? (
                          <>
                            <Sparkles className="w-5 h-5 animate-spin" />
                            <span>Confirming Order...</span>
                          </>
                        ) : (
                          <>
                            <span>
                              {paymentMethod === 'cod' && codAdvanceAmount > 0
                                ? `Pay Advance ₹${codAdvanceAmount.toLocaleString('en-IN')}`
                                : `Confirm & Pay ₹${grandTotal.toLocaleString('en-IN')}`}
                            </span>
                            <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                          </>
                        )}
                      </button>

                      <p className="mt-3 text-center text-xs font-semibold text-slate-400">
                        100% Genuine LORNEX Electronics · Instant Invoice & Tracking
                      </p>
                    </div>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    );
  }
);

export default CheckoutModal;