const mongoose = require('mongoose');

const productSchema = mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    trim: true 
  },
  brand: { 
    type: String, 
    required: true, 
    default: 'Generic' 
  },
  price: { 
    type: Number, 
    required: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  image: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    enum: ['Watches', 'Electronics', 'Accessories'] 
  },
  countInStock: { 
    type: Number, 
    required: true, 
    default: 0 
  },
  isFeatured: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);