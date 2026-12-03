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

// CORS Configuration (Netlify & Localhost)
const corsOptions = {
  origin: [
    'http://localhost:5173',
    'https://lornex.netlify.app'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Middlewares
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Main API Routes
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// --- PUBLIC STOREFRONT ENDPOINTS (Frontend-ലേക്ക് നേരിട്ട് ഡാറ്റ എടുക്കാൻ) ---

// 1. Store Config (Theme, Homepage Sections, GST, Shipping, Support Contacts, CMS Pages)
app.get('/api/store/config', async (req, res) => {
  try {
    let config = await StoreConfig.findOne({ key: 'LORNEX_MAIN_CONFIG' });
    if (!config) config = await StoreConfig.create({ key: 'LORNEX_MAIN_CONFIG' });
    res.json(config);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. Active Categories & Banners for Homepage
app.get('/api/store/home-data', async (req, res) => {
  try {
    const categories = await Category.find({ status: 'Active' }).sort({ createdAt: -1 });
    const banners = await Banner.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ categories, banners });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Delivery Availability & Estimated Delivery Check by Pincode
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
    res.status(500).json({ message: err.message });
  }
});

// 4. Customer Support Ticket Submit (Help Center / Contact Us)
app.post('/api/store/support', async (req, res) => {
  try {
    const ticket = await SupportTicket.create(req.body);
    res.status(201).json({ message: 'Support request submitted successfully', ticket });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Test Route
app.get('/', (req, res) => {
  res.send('Lornex API is running...');
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.log('MongoDB Connection Error:', err.message));