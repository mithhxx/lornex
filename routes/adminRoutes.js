const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Product, Category, Coupon, Banner, Review, StoreConfig } = require('../models/StoreModels');
const Order = require('../models/Order');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `LRX-${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`)
});
const upload = multer({ storage });

// Helper: Log Admin Activity
const logActivity = async (action) => {
  await StoreConfig.findOneAndUpdate(
    { key: 'LORNEX_MAIN_CONFIG' },
    { $push: { activityLogs: { $each: [{ action, time: new Date() }], $slice: -50 } } },
    { upsert: true }
  );
};

// --- 1. DIRECT DEVICE FILE / MULTI-IMAGE / VIDEO UPLOAD ---
router.post('/upload', upload.array('files', 10), (req, res) => {
  const urls = req.files.map((f) => `http://localhost:5000/uploads/${f.filename}`);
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

// --- 7. STORE CONFIG (Theme, Homepage, Shipping, GST, CMS, Notifications) ---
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