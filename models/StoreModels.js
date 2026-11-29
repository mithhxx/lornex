const mongoose = require('mongoose');

// 1. Product Schema (Variants, Multi-image, Video, Badges, Stock)
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  brand: { type: String, default: 'Lornex' },
  sku: { type: String, unique: true, sparse: true },
  description: { type: String },
  specifications: [{ key: String, value: String }],
  price: { type: Number, required: true },
  discountPrice: { type: Number, default: 0 },
  category: { type: String, required: true },
  subcategory: { type: String, default: '' },
  sizes: [String],
  colors: [String],
  variants: [{ size: String, color: String, stock: Number, price: Number }],
  stock: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isFlashSale: { type: Boolean, default: false },
  flashSaleEndTime: { type: Date },
  images: [String],
  mainImage: { type: String },
  videoUrl: { type: String, default: '' },
}, { timestamps: true });

// 2. Category Schema
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  image: { type: String, default: '' },
  subcategories: [String],
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

// 3. Coupon Schema
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  discountType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
  discountValue: { type: Number, required: true },
  minOrderAmount: { type: Number, default: 0 },
  expiryDate: { type: Date, required: true },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

// 4. Banner Schema
const bannerSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  image: { type: String, required: true },
  buttonText: { type: String, default: 'Shop Now' },
  buttonLink: { type: String, default: '/products' },
  bannerType: { type: String, enum: ['hero', 'promo', 'flash_sale', 'brand'], default: 'hero' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// 5. Review Schema
const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productName: String,
  customerName: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  images: [String],
  status: { type: String, enum: ['Pending', 'Approved'], default: 'Approved' }
}, { timestamps: true });

// 6. Gift Card Schema
const giftCardSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  balance: { type: Number, required: true },
  initialAmount: { type: Number, required: true },
  purchasedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  recipientEmail: { type: String },
  expiryDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// 7. Customer Support & Complaints Schema
const supportTicketSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  email: { type: String, required: true },
  mobile: { type: String },
  subject: { type: String, required: true },
  category: { type: String, enum: ['Order Issue', 'Return & Refund', 'Payment', 'Product Query', 'Complaint', 'Other'], default: 'Other' },
  message: { type: String, required: true },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed'], default: 'Open' },
  adminReply: { type: String, default: '' }
}, { timestamps: true });

// 8. Store Config Schema
const storeConfigSchema = new mongoose.Schema({
  key: { type: String, default: 'LORNEX_MAIN_CONFIG', unique: true },
  theme: {
    mode: { type: String, default: 'dark' },
    primaryColor: { type: String, default: '#22d3ee' },
    secondaryColor: { type: String, default: '#9333ea' },
    backgroundColor: { type: String, default: '#080d1a' },
    textColor: { type: String, default: '#ffffff' },
    buttonColor: { type: String, default: '#22d3ee' },
    headerTheme: { type: String, default: '#060b16' },
    footerTheme: { type: String, default: '#04070f' },
    sidebarTheme: { type: String, default: '#060b16' },
    cardTheme: { type: String, default: '#0d1426' },
    fontFamily: { type: String, default: 'Inter, sans-serif' },
    fontSize: { type: String, default: '16px' },
    buttonStyle: { type: String, default: 'rounded-xl' },
    borderRadius: { type: String, default: '16px' },
  },
  homepageSections: {
    type: Array,
    default: [
      { id: 'hero', name: 'Hero Banner Section', enabled: true },
      { id: 'categories', name: 'Category Showcase', enabled: true },
      { id: 'featured', name: 'Featured Electronics & Watches', enabled: true },
      { id: 'trending', name: 'Trending Products', enabled: true },
      { id: 'bestsellers', name: 'Best Selling Products', enabled: true },
      { id: 'newarrivals', name: 'New Arrivals', enabled: true },
      { id: 'flashsales', name: 'Flash Sales', enabled: true },
      { id: 'brands', name: 'Brand Collections', enabled: true },
      { id: 'promo', name: 'Promotional Offer Banner', enabled: true },
    ]
  },
  shipping: {
    standardCharge: { type: Number, default: 79 },
    freeShippingThreshold: { type: Number, default: 999 },
    serviceablePincodes: { type: String, default: '671121, 682001, 560001, 673001' },
    estimatedDays: { type: Number, default: 4 },
    enabled: { type: Boolean, default: true }
  },
  tax: {
    gstEnabled: { type: Boolean, default: true },
    gstPercentage: { type: Number, default: 18 },
    gstNumber: { type: String, default: '32AABCL1234F1Z5' }
  },
  supportContact: {
    whatsappNumber: { type: String, default: '+919876543210' },
    callNumber: { type: String, default: '+919876543210' },
    supportEmail: { type: String, default: 'support@lornex.in' }
  },
  cmsPages: {
    aboutUs: { type: String, default: 'Welcome to LORNEX — Premium Watches & Next-Gen Electronics.' },
    contactUs: { type: String, default: 'Email: support@lornex.in | Kasaragod, Kerala' },
    privacyPolicy: { type: String, default: 'Your privacy and payment data are 256-bit encrypted.' },
    termsConditions: { type: String, default: 'All LORNEX products carry a 1-year official warranty.' },
    returnPolicy: { type: String, default: '7-day easy replacement for manufacturing defects.' },
    refundPolicy: { type: String, default: 'Refunds are processed within 5-7 business days to original payment mode.' },
    cancellationPolicy: { type: String, default: 'Orders can be cancelled anytime before shipping.' },
    shippingPolicy: { type: String, default: 'Express dispatch within 24 hours across India.' },
    faqs: { type: Array, default: [{ q: 'Is Cash on Delivery available?', a: 'Yes, COD is available across India.' }] }
  },
  notifications: {
    newOrder: { type: Boolean, default: true },
    paymentAlert: { type: Boolean, default: true },
    lowStock: { type: Boolean, default: true },
    customerSignup: { type: Boolean, default: true }
  },
  activityLogs: { type: Array, default: [] }
});

module.exports = {
  Product: mongoose.models.Product || mongoose.model('Product', productSchema),
  Category: mongoose.models.Category || mongoose.model('Category', categorySchema),
  Coupon: mongoose.models.Coupon || mongoose.model('Coupon', couponSchema),
  Banner: mongoose.models.Banner || mongoose.model('Banner', bannerSchema),
  Review: mongoose.models.Review || mongoose.model('Review', reviewSchema),
  GiftCard: mongoose.models.GiftCard || mongoose.model('GiftCard', giftCardSchema),
  SupportTicket: mongoose.models.SupportTicket || mongoose.model('SupportTicket', supportTicketSchema),
  StoreConfig: mongoose.models.StoreConfig || mongoose.model('StoreConfig', storeConfigSchema),
};