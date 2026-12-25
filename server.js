const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { StoreConfig, Category, Banner, SupportTicket } = require('./models/StoreModels');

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
      && ['http:', 'https:'].includes(parsedOrigin.protocol);
    const isProductionFrontend = origin === 'https://lornex.netlify.app';
    return callback(null, isLocalDevelopment || isProductionFrontend);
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

app.get('/api/store/config', async (req, res) => {
  try {
    const config = await StoreConfig.findOneAndUpdate(
      { key: 'LORNEX_MAIN_CONFIG' },
      { $setOnInsert: { key: 'LORNEX_MAIN_CONFIG' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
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

app.post('/api/store/support', async (req, res) => {
  try {
    const ticket = await SupportTicket.create(req.body);
    res.status(201).json({ message: 'Support request submitted successfully', ticket });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get('/', (req, res) => {
  res.send('Lornex API is running...');
});

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  res.locals.routeErrorLogged = true;
  console.error(`[${req.method} ${req.originalUrl}]`, err.message);
  const isMulterLimit = typeof err.code === 'string' && err.code.startsWith('LIMIT_');
  const status = Number(
    err.status
    || err.statusCode
    || (err.code === 'LIMIT_FILE_SIZE' ? 413 : isMulterLimit ? 400 : 500)
  );
  const isClientError = status >= 400 && status < 500;
  const responseStatus = isClientError ? status : 500;
  const message = responseStatus === 413
    ? 'Request body or uploaded file is too large'
    : isClientError
      ? err.message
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