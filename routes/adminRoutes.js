const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { Product, Category, Coupon, Banner, Review, GiftCard, SupportTicket, StoreConfig } = require('../models/StoreModels');
const Order = require('../models/Order');
const User = require('../models/user');
const { requireAdmin } = require('../middleware/authMiddleware');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const allowedMimeTypes = new Set([
  'image/avif',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm'
]);

const extensionForMimeType = {
  'image/avif': '.avif',
  'image/gif': '.gif',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm'
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `LRX-${crypto.randomUUID()}${extensionForMimeType[file.mimetype]}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error('Only supported image and video files can be uploaded');
      error.status = 400;
      return cb(error);
    }
    return cb(null, true);
  }
});

const loadStoreConfig = () => StoreConfig.findOneAndUpdate(
  { key: 'LORNEX_MAIN_CONFIG' },
  { $setOnInsert: { key: 'LORNEX_MAIN_CONFIG' } },
  { new: true, upsert: true, setDefaultsOnInsert: true }
);

const saveConfigSection = async (section, req, res) => {
  const config = await loadStoreConfig();
  const values = req.body?.[section] && typeof req.body[section] === 'object'
    ? req.body[section]
    : req.body;
  config.set(section, { ...config.get(section), ...values });
  await config.save();
  await logActivity(`Updated Store ${section} Settings`);
  return res.json(config.get(section));
};

const uploadBase64Files = async (entries) => {
  const files = Array.isArray(entries) ? entries : [entries];
  if (files.length === 0 || files.length > 10 || files.some((file) => !file)) {
    const error = new Error('Provide between 1 and 10 files to upload');
    error.status = 400;
    throw error;
  }

  const parsedFiles = files.map((entry) => {
    const file = typeof entry === 'string' ? { data: entry } : entry;
    const encoded = file?.data || file?.base64 || file?.content;
    if (typeof encoded !== 'string') {
      const error = new Error('Each uploaded file must include base64 data');
      error.status = 400;
      throw error;
    }

    const dataUri = encoded.match(/^data:([^;,]+);base64,([\s\S]+)$/);
    const mimeType = (file.mimetype || file.type || dataUri?.[1] || '').toLowerCase();
    const base64 = (dataUri?.[2] || encoded).replace(/\s/g, '');
    if (!allowedMimeTypes.has(mimeType) || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) {
      const error = new Error('Unsupported or invalid base64 file data');
      error.status = 400;
      throw error;
    }

    const buffer = Buffer.from(base64, 'base64');
    if (!buffer.length || buffer.length > 8 * 1024 * 1024) {
      const error = new Error('Uploaded files must be between 1 byte and 8 MB');
      error.status = 400;
      throw error;
    }

    return {
      buffer,
      filename: `LRX-${crypto.randomUUID()}${extensionForMimeType[mimeType]}`
    };
  });

  await Promise.all(parsedFiles.map(({ buffer, filename }) =>
    fs.promises.writeFile(path.join(uploadDir, filename), buffer)
  ));
  return parsedFiles.map(({ filename }) => filename);
};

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

const adminRoutePatterns = [
  /^\/dashboard-stats$/,
  /^\/upload$/,
  /^\/products(?:\/(?:bulk|bulk-delete|[^/]+))?$/,
  /^\/categories(?:\/[^/]+)?$/,
  /^\/coupons(?:\/[^/]+)?$/,
  /^\/banners(?:\/[^/]+)?$/,
  /^\/reviews(?:\/[^/]+)?$/,
  /^\/giftcards(?:\/[^/]+)?$/,
  /^\/support(?:\/[^/]+)?$/,
  /^\/users(?:\/[^/]+)?$/,
  /^\/orders(?:\/[^/]+\/refund)?$/,
  /^\/config$/,
  /^\/shipping$/,
  /^\/theme$/,
  /^\/pincodes$/
];

router.use((req, res, next) => {
  if (!adminRoutePatterns.some((pattern) => pattern.test(req.path))) return next('router');
  return requireAdmin(req, res, next);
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
router.post('/upload', upload.array('files', 10), async (req, res) => {
  const filenames = req.files?.length
    ? req.files.map((file) => file.filename)
    : await uploadBase64Files(
      req.body?.files || req.body?.images || (req.body?.image ? [req.body.image] : [])
    );
  if (!filenames.length) {
    return res.status(400).json({ message: 'No files were provided for upload' });
  }

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const urls = filenames.map((filename) => `${baseUrl}/uploads/${encodeURIComponent(filename)}`);
  return res.json({ url: urls[0], urls });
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
  if (!updated) return res.status(404).json({ message: 'Product not found' });
  await logActivity(`Updated Product: ${updated?.name}`);
  res.json(updated);
});

router.delete('/products/:id', async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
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
router.put('/categories/:id', async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  return res.json(category);
});
router.delete('/categories/:id', async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  return res.json(category);
});

// --- 4. COUPONS ---
router.get('/coupons', async (req, res) => res.json(await Coupon.find().sort({ createdAt: -1 })));
router.post('/coupons', async (req, res) => res.status(201).json(await Coupon.create(req.body)));
router.put('/coupons/:id', async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
  return res.json(coupon);
});
router.delete('/coupons/:id', async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
  return res.json(coupon);
});

// --- 5. BANNERS ---
router.get('/banners', async (req, res) => res.json(await Banner.find().sort({ createdAt: -1 })));
router.post('/banners', async (req, res) => res.status(201).json(await Banner.create(req.body)));
router.put('/banners/:id', async (req, res) => {
  const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!banner) return res.status(404).json({ message: 'Banner not found' });
  return res.json(banner);
});
router.delete('/banners/:id', async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);
  if (!banner) return res.status(404).json({ message: 'Banner not found' });
  return res.json(banner);
});

// --- 6. REVIEWS ---
router.get('/reviews', async (req, res) => res.json(await Review.find().sort({ createdAt: -1 })));
router.post('/reviews', async (req, res) => res.status(201).json(await Review.create(req.body)));
router.put('/reviews/:id', async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!review) return res.status(404).json({ message: 'Review not found' });
  return res.json(review);
});
router.delete('/reviews/:id', async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  return res.json(review);
});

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
router.put('/giftcards/:id', async (req, res) => {
  const card = await GiftCard.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!card) return res.status(404).json({ message: 'Gift card not found' });
  return res.json(card);
});
router.delete('/giftcards/:id', async (req, res) => {
  const card = await GiftCard.findByIdAndDelete(req.params.id);
  if (!card) return res.status(404).json({ message: 'Gift card not found' });
  return res.json(card);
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
  const updated = await SupportTicket.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!updated) return res.status(404).json({ message: 'Support ticket not found' });
  await logActivity(`Updated Support Ticket: ${updated?._id}`);
  res.json(updated);
});

// --- 9. MANAGE USERS (Admin) ---
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password -otp').sort({ createdAt: -1 });
  res.json(users);
});
router.put('/users/:id', async (req, res) => {
  const updated = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  }).select('-password -otp -otpExpiry');
  if (!updated) return res.status(404).json({ message: 'User not found' });
  await logActivity(`Updated User Role/Status: ${updated?.email}`);
  res.json(updated);
});
router.delete('/users/:id', async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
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
  if (!order) return res.status(404).json({ message: 'Order not found' });
  await logActivity(`Updated Refund Status (${refundStatus}) for Order: ${order?._id}`);
  res.json(order);
});

// --- 11. STORE CONFIG (Theme, Homepage, Shipping, GST, CMS, Notifications) ---
router.get('/config', async (req, res) => res.json(await loadStoreConfig()));

const updateStoreConfig = async (req, res) => {
  const { _id, key, ...updates } = req.body || {};
  const updated = await StoreConfig.findOneAndUpdate(
    { key: 'LORNEX_MAIN_CONFIG' },
    { $set: updates, $setOnInsert: { key: 'LORNEX_MAIN_CONFIG' } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );
  await logActivity('Updated Store Configuration / Theme');
  return res.json(updated);
};
router.put('/config', updateStoreConfig);
router.patch('/config', updateStoreConfig);

for (const section of ['shipping', 'theme']) {
  router.route(`/${section}`)
    .get(async (req, res) => {
      const config = await loadStoreConfig();
      return res.json(config.get(section) || {});
    })
    .post((req, res) => saveConfigSection(section, req, res))
    .put((req, res) => saveConfigSection(section, req, res));
}

router.route('/pincodes')
  .get(async (req, res) => {
    const config = await loadStoreConfig();
    return res.json(config.get('shipping') || {});
  })
  .post((req, res) => saveConfigSection('shipping', req, res))
  .put((req, res) => saveConfigSection('shipping', req, res));

module.exports = router;