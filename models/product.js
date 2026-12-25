const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  images: [{ type: String }] // Review images
}, { timestamps: true });

const variantSchema = new mongoose.Schema({
  colour: { type: String },
  size: { type: String },
  price: { type: Number },
  stock: { type: Number, default: 0 },
  image: { type: String }
});

const productSchema = new mongoose.Schema({
  sku: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    set: (value) => value === '' ? undefined : value
  },
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  brand: { 
    type: String, 
    required: true, 
    default: 'Lornex' 
  },
  price: { 
    type: Number, 
    required: true 
  },
  originalPrice: { 
    type: Number 
  },
  discountPrice: {
    type: Number,
    default: 0
  },
  discountPercentage: { 
    type: Number, 
    default: 0 
  },
  description: { 
    type: String, 
    required: true 
  },
  specifications: [
    {
      key: { type: String },
      value: { type: String }
    }
  ],
  image: { 
    type: String, 
    required: true // Main thumbnail (നിലവിലുള്ള ഫ്രണ്ട്‌എൻഡ് കോഡ് പൊട്ടാതിരിക്കാൻ നിലനിർത്തി)
  },
  mainImage: { type: String, default: '' },
  images: [{ type: String }], // Multiple product images
  videoUrl: { type: String, default: '' }, // Product video
  
  category: { 
    type: String, 
    required: true
  },
  subcategory: { 
    type: String, 
    trim: true,
    default: '' 
  },

  // Colours, Sizes & Variants
  colours: [{ type: String }],
  colors: [{ type: String }],
  sizes: [{ type: String }],
  variants: [variantSchema],
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },

  countInStock: { 
    type: Number, 
    required: true, 
    default: 0 
  },
  soldCount: { 
    type: Number, 
    default: 0 
  },

  // Homepage Sections
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isBestSelling: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  isFlashSale: { type: Boolean, default: false },
  isSpecialOffer: { type: Boolean, default: false },
  flashSaleEndTime: { type: Date },

  // Delivery Info
  estimatedDeliveryDays: { type: Number, default: 4 },

  // Reviews & Ratings
  reviews: [reviewSchema],
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);