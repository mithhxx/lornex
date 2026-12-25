const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const { Product, Category, Coupon, Banner, Review, GiftCard, SupportTicket, StoreConfig } = require('../models/StoreModels');
const Order = require('../models/Order');
const User = require('../models/user');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `LRX-${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`)
});
const upload = multer({ storage });

// Public checkout endpoints
router.post('/coupons/validate', async (req, res) => {
  try {
    const { code, orderAmount } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), status: 'Active' });
    if (!coupon) return res.status(404).json({ message: 'Invalid or inactive coupon code' });
    if (new Date(coupon.expiryDate) < new Date()) return res.status(400).json({ message: 'Coupon has expired' });
    if (orderAmount < coupon.minOrderAmount) {
      return res.status(400).json({ message: `Minimum order amount ₹${coupon.minOrderAmount} required` });
    }
    const discount = coupon.discountType === 'percentage'
      ? Math.round((orderAmount * coupon.discountValue) / 100)
      : coupon.discountValue;
    res.json({ valid: true, discount, coupon });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/giftcards/redeem', async (req, res) => {
  try {
    const { code } = req.body;
    const card = await GiftCard.findOne({ code: code.toUpperCase(), isActive: true });
    if (!card || card.balance <= 0 || new Date(card.expiryDate) < new Date()) {
      return res.status(400).json({ message: 'Invalid, empty, or expired gift card' });
    }
    res.json({ valid: true, balance: card.balance, code: card.code });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.use(async (req, res, next) => {
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: 'Authentication is not configured' });
  }

  const authorization = req.headers.authorization;
  const tokenMatch = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let decoded;
  try {
    decoded = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  if (!decoded || typeof decoded !== 'object' || typeof decoded.id !== 'string') {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  if (!user.isAdmin) {
    return res.status(403).json({ message: 'Admin access required' });
  }

  req.user = user;
  next();
});

// Helper: Log Admin Activity
const logActivity = async (action) => {
  await StoreConfig.findOneAndUpdate(
    { key: 'LORNEX_MAIN_CONFIG' },
    { $push: { activityLogs: { $each: [{ action, time: new Date() }], $slice: -50 } } },
    { upsert: true }
  );
};

// --- 0. ADMIN DASHBOARD ANALYTICS & REPORTS ---
router.get('/dashboard-stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const orders = await Order.find();
    
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter(o => o.status !== 'Cancelled' && o.status !== 'Returned')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Processing').length;
    const deliveredOrders = orders.filter(o => o.status === 'Delivered').length;
    const lowStockProducts = await Product.find({ $or: [{ countInStock: { $lte: 5 } }, { stock: { $lte: 5 } }] }).limit(10);

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      pendingOrders,
      deliveredOrders,
      lowStockProducts
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- 1. DIRECT DEVICE FILE / MULTI-IMAGE / VIDEO UPLOAD ---
router.post('/upload', upload.array('files', 10), (req, res) => {
  const urls = req.files.map((f) => `https://lorn-m6c2.onrender.com/uploads/${f.filename}`);
res.json({ urls });
});

// --- 2. PRODUCTS (CRUD + Bulk + Stock) ---
router.get('/products', async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

router.post('/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await logActivity(`Added Product: ${product.name}`);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/products/bulk', async (req, res) => {
  try {
    const inserted = await Product.insertMany(req.body.products);
    await logActivity(`Bulk Uploaded ${inserted.length} products`);
    res.status(201).json(inserted);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/products/:id', async (req, res) => {
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await logActivity(`Updated Product: ${updated?.name}`);
  res.json(updated);
});

router.delete('/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  await logActivity(`Deleted Product ID: ${req.params.id}`);
  res.json({ success: true });
});

router.post('/products/bulk-delete', async (req, res) => {
  await Product.deleteMany({ _id: { $in: req.body.ids } });
  await logActivity(`Bulk Deleted ${req.body.ids.length} products`);
  res.json({ success: true });
});

// --- 3. CATEGORIES ---
router.get('/categories', async (req, res) => res.json(await Category.find().sort({ createdAt: -1 })));
router.post('/categories', async (req, res) => res.status(201).json(await Category.create(req.body)));
router.put('/categories/:id', async (req, res) => res.json(await Category.findByIdAndUpdate(req.params.id, req.body, { new: true })));
router.delete('/categories/:id', async (req, res) => res.json(await Category.findByIdAndDelete(req.params.id)));

// --- 4. COUPONS ---
router.get('/coupons', async (req, res) => res.json(await Coupon.find().sort({ createdAt: -1 })));
router.post('/coupons', async (req, res) => res.status(201).json(await Coupon.create(req.body)));
router.put('/coupons/:id', async (req, res) => res.json(await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true })));
router.delete('/coupons/:id', async (req, res) => res.json(await Coupon.findByIdAndDelete(req.params.id)));

// --- 5. BANNERS ---
router.get('/banners', async (req, res) => res.json(await Banner.find().sort({ createdAt: -1 })));
router.post('/banners', async (req, res) => res.status(201).json(await Banner.create(req.body)));
router.put('/banners/:id', async (req, res) => res.json(await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true })));
router.delete('/banners/:id', async (req, res) => res.json(await Banner.findByIdAndDelete(req.params.id)));

// --- 6. REVIEWS ---
router.get('/reviews', async (req, res) => res.json(await Review.find().sort({ createdAt: -1 })));
router.put('/reviews/:id', async (req, res) => res.json(await Review.findByIdAndUpdate(req.params.id, req.body, { new: true })));
router.delete('/reviews/:id', async (req, res) => res.json(await Review.findByIdAndDelete(req.params.id)));

// --- 7. GIFT CARDS ---
router.get('/giftcards', async (req, res) => res.json(await GiftCard.find().sort({ createdAt: -1 })));
router.post('/giftcards', async (req, res) => {
  try {
    const code = req.body.code || 'GIFT' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const card = await GiftCard.create({ ...req.body, code, balance: req.body.initialAmount });
    await logActivity(`Created Gift Card: ${code}`);
    res.status(201).json(card);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// --- 8. CUSTOMER SUPPORT TICKETS & COMPLAINTS ---
router.get('/support', async (req, res) => res.json(await SupportTicket.find().sort({ createdAt: -1 })));
router.post('/support', async (req, res) => {
  try {
    const ticket = await SupportTicket.create(req.body);
    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
router.put('/support/:id', async (req, res) => {
  const updated = await SupportTicket.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await logActivity(`Updated Support Ticket: ${updated?._id}`);
  res.json(updated);
});

// --- 9. MANAGE USERS (Admin) ---
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password -otp').sort({ createdAt: -1 });
  res.json(users);
});
router.put('/users/:id', async (req, res) => {
  const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
  await logActivity(`Updated User Role/Status: ${updated?.email}`);
  res.json(updated);
});
router.delete('/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  await logActivity(`Deleted User ID: ${req.params.id}`);
  res.json({ success: true });
});

// --- 10. MANAGE ORDERS & REFUNDS (Admin) ---
router.get('/orders', async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});
router.put('/orders/:id/refund', async (req, res) => {
  const { refundStatus } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { refundStatus, paymentStatus: refundStatus === 'Completed' ? 'Refunded' : undefined },
    { new: true }
  );
  await logActivity(`Updated Refund Status (${refundStatus}) for Order: ${order?._id}`);
  res.json(order);
});

// --- 11. STORE CONFIG (Theme, Homepage, Shipping, GST, CMS, Notifications) ---
router.get('/config', async (req, res) => {
  let config = await StoreConfig.findOne({ key: 'LORNEX_MAIN_CONFIG' });
  if (!config) config = await StoreConfig.create({ key: 'LORNEX_MAIN_CONFIG' });
  res.json(config);
});

router.put('/config', async (req, res) => {
  const updated = await StoreConfig.findOneAndUpdate(
    { key: 'LORNEX_MAIN_CONFIG' },
    { $set: req.body },
    { new: true, upsert: true }
  );
  await logActivity('Updated Store Configuration / Theme');
  res.json(updated);
});

module.exports = router;