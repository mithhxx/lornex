const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const {
  StoreConfig,
  Category,
  Banner,
  Coupon,
  GiftCard,
  Review,
  SupportTicket
} = require('./models/StoreModels');
const { requireAdmin } = require('./middleware/authMiddleware');

const app = express();
app.set('trust proxy', 1);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    let parsedOrigin;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      return callback(null, false);
    }

    const isLocalDevelopment = ['localhost', '127.0.0.1', '[::1]'].includes(parsedOrigin.hostname)
      && parsedOrigin.protocol === 'http:'
      && ['3000', '5173'].includes(parsedOrigin.port);
    const isNetlifyFrontend = parsedOrigin.protocol === 'https:'
      && (parsedOrigin.hostname === 'lornex.netlify.app'
        || parsedOrigin.hostname.endsWith('.netlify.app'));
    return callback(null, isLocalDevelopment || isNetlifyFrontend);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use((req, res, next) => {
  res.on('finish', () => {
    if (res.statusCode >= 500 && !res.locals.routeErrorLogged) {
      console.error(`[${req.method} ${req.originalUrl}] returned HTTP ${res.statusCode}`);
    }
  });
  next();
});

app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

const loadStoreConfig = () => StoreConfig.findOneAndUpdate(
  { key: 'LORNEX_MAIN_CONFIG' },
  { $setOnInsert: { key: 'LORNEX_MAIN_CONFIG' } },
  { new: true, upsert: true, setDefaultsOnInsert: true }
);

const serializePages = (cmsPages) => {
  if (!cmsPages || typeof cmsPages !== 'object') return [];
  const pages = typeof cmsPages.toObject === 'function' ? cmsPages.toObject() : cmsPages;
  return Object.entries(pages).map(([slug, content]) => ({
    slug,
    title: slug.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase()),
    content
  }));
};

app.get('/api/categories', async (req, res) => {
  const categories = await Category.find({ status: 'Active' }).sort({ createdAt: -1 });
  return res.json(categories);
});

app.get('/api/banners', async (req, res) => {
  const banners = await Banner.find({ isActive: true }).sort({ createdAt: -1 });
  return res.json(banners);
});

app.get('/api/reviews', async (req, res) => {
  const reviews = await Review.find({ status: 'Approved' }).sort({ createdAt: -1 });
  return res.json(reviews);
});

app.post('/api/coupons/validate', async (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const orderAmount = Number(req.body?.orderAmount);
  if (!code || !Number.isFinite(orderAmount) || orderAmount < 0) {
    return res.status(400).json({ message: 'A valid coupon code and order amount are required' });
  }
  const coupon = await Coupon.findOne({ code, status: 'Active' });
  if (!coupon) return res.status(404).json({ message: 'Invalid or inactive coupon code' });
  if (new Date(coupon.expiryDate) < new Date()) {
    return res.status(400).json({ message: 'Coupon has expired' });
  }
  if (orderAmount < coupon.minOrderAmount) {
    return res.status(400).json({ message: `Minimum order amount ₹${coupon.minOrderAmount} required` });
  }
  const discount = coupon.discountType === 'percentage'
    ? Math.round((orderAmount * coupon.discountValue) / 100)
    : coupon.discountValue;
  return res.json({ valid: true, discount, coupon });
});

app.post('/api/giftcards/redeem', async (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  if (!code) return res.status(400).json({ message: 'Gift card code is required' });
  const card = await GiftCard.findOne({ code, isActive: true });
  if (!card || card.balance <= 0 || new Date(card.expiryDate) < new Date()) {
    return res.status(400).json({ message: 'Invalid, empty, or expired gift card' });
  }
  return res.json({ valid: true, balance: card.balance, code: card.code });
});

const createSupportTicket = async (req, res) => {
  try {
    const ticket = await SupportTicket.create(req.body);
    return res.status(201).json({ message: 'Support request submitted successfully', ticket });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};
app.post('/api/support', createSupportTicket);
app.post('/api/store/support', createSupportTicket);

app.get('/api/config', async (req, res) => {
  const config = await loadStoreConfig();
  return res.json(config);
});

const updateConfig = async (req, res) => {
  const { _id, key, ...updates } = req.body || {};
  const config = await StoreConfig.findOneAndUpdate(
    { key: 'LORNEX_MAIN_CONFIG' },
    { $set: updates, $setOnInsert: { key: 'LORNEX_MAIN_CONFIG' } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );
  return res.json(config);
};
app.put('/api/config', requireAdmin, updateConfig);
app.patch('/api/config', requireAdmin, updateConfig);

app.get('/api/pages', async (req, res) => {
  const config = await loadStoreConfig();
  return res.json(serializePages(config?.cmsPages));
});

const updatePages = async (req, res) => {
  const updates = req.body?.pages ?? req.body;
  if (!updates || Array.isArray(updates) || typeof updates !== 'object') {
    return res.status(400).json({ message: 'Page content must be an object' });
  }
  const config = await loadStoreConfig();
  const currentPages = config.get('cmsPages') || {};
  const pageValues = typeof currentPages.toObject === 'function'
    ? currentPages.toObject()
    : currentPages;
  config.set('cmsPages', { ...pageValues, ...updates });
  await config.save();
  return res.json(serializePages(config.cmsPages));
};
app.put('/api/pages', requireAdmin, updatePages);
app.patch('/api/pages', requireAdmin, updatePages);

app.get('/api/store/config', async (req, res) => {
  try {
    const config = await loadStoreConfig();
    res.json(config);
  } catch (err) {
    console.error('[GET /api/store/config]', err.message);
    res.status(500).json({ message: 'Unable to load store configuration' });
  }
});

app.get('/api/store/home-data', async (req, res) => {
  try {
    const categories = await Category.find({ status: 'Active' }).sort({ createdAt: -1 });
    const banners = await Banner.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ categories, banners });
  } catch (err) {
    console.error('[GET /api/store/home-data]', err.message);
    res.status(500).json({ message: 'Unable to load store homepage data' });
  }
});

app.get('/api/store/check-pincode/:pincode', async (req, res) => {
  try {
    const { pincode } = req.params;
    const config = await StoreConfig.findOne({ key: 'LORNEX_MAIN_CONFIG' });
    const serviceableList = config?.shipping?.serviceablePincodes
      ? config.shipping.serviceablePincodes.split(',').map((p) => p.trim())
      : [];

    const isServiceable = serviceableList.length === 0 || serviceableList.includes(pincode);
    const estimatedDays = config?.shipping?.estimatedDays || 4;

    res.json({
      pincode,
      available: isServiceable,
      estimatedDays,
      message: isServiceable
        ? `Delivery available in ${estimatedDays} days`
        : 'Currently not deliverable to this pincode'
    });
  } catch (err) {
    console.error('[GET /api/store/check-pincode]', err.message);
    res.status(500).json({ message: 'Unable to check delivery availability' });
  }
});

app.get('/', (req, res) => {
  res.send('Lornex API is running...');
});

app.use('/api', adminRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  res.locals.routeErrorLogged = true;
  console.error(`[${req.method} ${req.originalUrl}]`, err.message);
  const isMulterLimit = typeof err.code === 'string' && err.code.startsWith('LIMIT_');
  const mappedStatus = err.name === 'ValidationError' || err.name === 'CastError'
    ? 400
    : err.code === 11000
      ? 409
      : undefined;
  const status = Number(
    err.status
    || err.statusCode
    || mappedStatus
    || (err.code === 'LIMIT_FILE_SIZE' ? 413 : isMulterLimit ? 400 : 500)
  );
  const isClientError = status >= 400 && status < 500;
  const responseStatus = isClientError ? status : 500;
  const message = responseStatus === 413
    ? 'Request body or uploaded file is too large'
    : isClientError
      ? (err.code === 11000 ? 'A record with this value already exists' : err.message)
      : 'Internal server error';
  return res.status(responseStatus).json({ message });
});

const startServer = async () => {
  const port = process.env.PORT || 5000;
  if (!process.env.MONGO_URI) {
    console.error('MongoDB connection failed: MONGO_URI is not configured');
    process.exitCode = 1;
    return;
  }

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
  });

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');
    app.listen(port, () => console.log(`Lornex API listening on port ${port}`));
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exitCode = 1;
  }
};

if (require.main === module) startServer();

module.exports = app;