const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  houseStreet: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  deliveryInstructions: { type: String, default: '' },
  isDefault: { type: Boolean, default: false }
});

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, default: 1, min: 1 },
  selectedColour: { type: String },
  selectedSize: { type: String },
  savedForLater: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  mobile: { type: String, unique: true, sparse: true, trim: true },
  password: { type: String }, // Google / Mobile OTP ലോഗിൻ വരുന്നതുകൊണ്ട് required ഒഴിവാക്കി
  isAdmin: { type: Boolean, required: true, default: false }, // നിലവിലുള്ളത് അതുപോലെ നിലനിർത്തി
  
  // Google Login & Profile
  googleId: { type: String, unique: true, sparse: true },
  profilePicture: { type: String, default: '' },

  // OTP & Password Reset
  otp: { type: String },
  otpExpiry: { type: Date },
  resetPasswordToken: { type: String },
  resetPasswordExpire: { type: Date },

  // Addresses, Cart, Wishlist & Recently Viewed
  addresses: [addressSchema],
  cart: [cartItemSchema],
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  recentlyViewed: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],

  // Loyalty & Referral
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rewardPoints: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);