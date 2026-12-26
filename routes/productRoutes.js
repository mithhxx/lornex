const express = require('express');
const router = express.Router();
const Product = require('../models/product');
const { requireAdmin } = require('../middleware/authMiddleware');

// 1. എല്ലാ പ്രൊഡക്റ്റുകളും കാണാൻ, സെർച്ച്, ഫിൽട്ടർ & സോർട്ടിംഗ് (GET /api/products)
router.get('/', async (req, res) => {
  try {
    const {
      category,
      subcategory,
      search,
      brand,
      minPrice,
      maxPrice,
      rating,
      colour,
      size,
      sort,
      featured,
      trending,
      bestSelling,
      flashSale
    } = req.query;

    let query = {};

    // Category & Subcategory
    if (category && category !== 'All') query.category = category;
    if (subcategory) query.subcategory = subcategory;

    // Search by Name, Brand or Description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filters: Brand, Price, Rating, Colour, Size
    if (brand) query.brand = { $regex: brand, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (rating) query.rating = { $gte: Number(rating) };
    if (colour) query.colours = { $in: [new RegExp(colour, 'i')] };
    if (size) query.sizes = { $in: [new RegExp(size, 'i')] };

    // Homepage Sections
    if (featured === 'true') query.isFeatured = true;
    if (trending === 'true') query.isTrending = true;
    if (bestSelling === 'true') query.isBestSelling = true;
    if (flashSale === 'true') query.isFlashSale = true;

    // Sorting Options
    let sortOption = { createdAt: -1 }; // Default: Newest
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'popularity') sortOption = { soldCount: -1, rating: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ message: err.message });
  }
});

// 2. Search Suggestions API (GET /api/products/suggestions?q=...)
router.get('/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const suggestions = await Product.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ]
    })
      .select('name brand category image price')
      .limit(8);
    res.json(suggestions);
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ message: err.message });
  }
});

// 3. ഒറ്റ പ്രൊഡക്റ്റിന്റെ വിവരങ്ങളും Similar/Related Products-ഉം കാണാൻ (GET /api/products/:id)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Similar Products (ഒരേ കാറ്റഗറിയിലുള്ള മറ്റ് പ്രൊഡക്റ്റുകൾ)
    const similarProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    }).limit(6);

    res.json({ ...product.toObject(), similarProducts });
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ message: err.message });
  }
});

// 4. പുതിയ പ്രൊഡക്റ്റ് ചേർക്കാൻ - Admin (POST /api/products)
router.post('/', requireAdmin, async (req, res) => {
  const product = new Product(req.body);
  try {
    const newProduct = await product.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post('/bulk', requireAdmin, async (req, res) => {
  try {
    if (!Array.isArray(req.body?.products) || req.body.products.length === 0) {
      return res.status(400).json({ message: 'Provide at least one product' });
    }
    const products = await Product.insertMany(req.body.products);
    return res.status(201).json(products);
  } catch (err) {
    return res.status(err.name === 'ValidationError' ? 400 : 500).json({ message: err.message });
  }
});

router.post('/bulk-delete', requireAdmin, async (req, res) => {
  if (!Array.isArray(req.body?.ids)) {
    return res.status(400).json({ message: 'Product IDs must be provided as an array' });
  }
  const result = await Product.deleteMany({ _id: { $in: req.body.ids } });
  return res.json({ success: true, deletedCount: result.deletedCount });
});

// 5. പ്രൊഡക്റ്റ് അപ്‌ഡേറ്റ് ചെയ്യാൻ - Admin (PUT /api/products/:id)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) return res.status(404).json({ message: 'Product not found' });
    return res.json(updatedProduct);
  } catch (err) {
    res.status(err.name === 'CastError' || err.name === 'ValidationError' ? 400 : 500)
      .json({ message: err.message });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) return res.status(404).json({ message: 'Product not found' });
    return res.json(updatedProduct);
  } catch (err) {
    return res.status(err.name === 'CastError' || err.name === 'ValidationError' ? 400 : 500)
      .json({ message: err.message });
  }
});

// 6. പ്രൊഡക്റ്റ് ഡിലീറ്റ് ചെയ്യാൻ - Admin (DELETE /api/products/:id)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(err.name === 'CastError' ? 400 : 500).json({ message: err.message });
  }
});

// 7. Customer Reviews: റിവ്യൂ ചേർക്കാൻ / എഡിറ്റ് ചെയ്യാൻ (POST /api/products/:id/reviews)
router.post('/:id/reviews', async (req, res) => {
  try {
    const { userId, userName, rating, comment, images } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const existingReviewIndex = product.reviews.findIndex(
      (r) => r.user.toString() === userId
    );

    if (existingReviewIndex > -1) {
      // Edit existing review
      product.reviews[existingReviewIndex].rating = Number(rating);
      product.reviews[existingReviewIndex].comment = comment;
      if (images) product.reviews[existingReviewIndex].images = images;
    } else {
      // Add new review
      product.reviews.push({
        user: userId,
        name: userName,
        rating: Number(rating),
        comment,
        images: images || []
      });
    }

    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();
    res.status(201).json({ message: 'Review saved successfully', reviews: product.reviews });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 8. Customer Reviews: റിവ്യൂ ഡിലീറ്റ് ചെയ്യാൻ (DELETE /api/products/:id/reviews/:reviewId)
router.delete('/:id/reviews/:reviewId', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    product.reviews = product.reviews.filter(
      (r) => r._id.toString() !== req.params.reviewId
    );

    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.length > 0
        ? product.reviews.reduce((acc, item) => item.rating + acc, 0) /
          product.reviews.length
        : 0;

    await product.save();
    res.json({ message: 'Review deleted', reviews: product.reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;