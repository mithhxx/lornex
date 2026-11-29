const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // User Link (Optional so guest checkout still works smoothly)
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Existing Fields (നിലവിലുള്ള ഫ്രണ്ട്‌എൻഡ് കോഡ് പൊട്ടാതിരിക്കാൻ നിലനിർത്തി)
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },

  // Detailed Address Breakdown (For Checkout & Invoice)
  shippingDetails: {
    houseStreet: { type: String, default: '' },
    city: { type: String, default: '' },
    district: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' },
    deliveryInstructions: { type: String, default: '' }
  },

  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      name: { type: String, required: true },
      image: { type: String, default: '' },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true },
      selectedColour: { type: String, default: '' },
      selectedSize: { type: String, default: '' }
    }
  ],

  // Price Breakdown, Coupons & GST
  itemsPrice: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  deliveryCharge: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 }, // GST
  totalAmount: { type: Number, required: true },

  // Payment Options & Status
  paymentMethod: {
    type: String,
    enum: ['COD', 'UPI', 'Google Pay', 'PhonePe', 'Paytm', 'Debit Card', 'Credit Card', 'Net Banking'],
    default: 'COD'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  paymentId: { type: String, default: '' }, // Transaction / Razorpay ID

  // Order Status & Tracking
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned'],
    default: 'Pending'
  },
  trackingHistory: [
    {
      status: { type: String },
      message: { type: String },
      timestamp: { type: Date, default: Date.now }
    }
  ],
  estimatedDeliveryDate: { type: Date },
  deliveredAt: { type: Date },

  // Cancel, Return & Refund
  cancellationReason: { type: String, default: '' },
  returnReason: { type: String, default: '' },
  refundStatus: {
    type: String,
    enum: ['None', 'Requested', 'Processing', 'Completed'],
    default: 'None'
  },

  // Invoice
  invoiceNumber: { type: String, unique: true, sparse: true }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);