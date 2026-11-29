const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// 1. എല്ലാ പ്രൊഡക്റ്റുകളും കാണാൻ & കാറ്റഗറി ഫിൽട്ടർ ചെയ്യാൻ (GET /api/products)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. ഒറ്റ പ്രൊഡക്റ്റിന്റെ വിവരങ്ങൾ കാണാൻ (GET /api/products/:id)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. പുതിയ പ്രൊഡക്റ്റ് ചേർക്കാൻ (POST /api/products)
router.post('/', async (req, res) => {
  const product = new Product(req.body);
  try {
    const newProduct = await product.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 4. പ്രൊഡക്റ്റ് അപ്‌ഡേറ്റ് ചെയ്യാൻ - Admin (PUT /api/products/:id)
router.put('/:id', async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 5. പ്രൊഡക്റ്റ് ഡിലീറ്റ് ചെയ്യാൻ - Admin (DELETE /api/products/:id)
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;  