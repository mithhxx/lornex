const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const { generateToken } = require('../middleware/authMiddleware');

const normalizeEmail = (email) => typeof email === 'string'
  ? email.trim().toLowerCase()
  : email;

const ensureJwtConfigured = (res) => {
  if (process.env.JWT_SECRET?.trim()) return true;
  console.error('[auth] JWT_SECRET is not configured');
  res.status(500).json({ message: 'Authentication is not configured' });
  return false;
};

// 1. യൂസർ രജിസ്ട്രേഷൻ (POST /api/users/register)
router.post('/register', async (req, res) => {
  if (!ensureJwtConfigured(res)) return;
  try {
    const { name, email, mobile, password, referralCode } = req.body;
    const normalizedEmail = normalizeEmail(email);
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate unique referral code for new user
    const myReferralCode = 'LORNEX' + Math.random().toString(36).substring(2, 7).toUpperCase();

    let referredByUser = null;
    if (referralCode) {
      referredByUser = await User.findOne({ referralCode: referralCode.toUpperCase() });
      if (referredByUser) {
        referredByUser.rewardPoints += 100; // Bonus points for referrer
        await referredByUser.save();
      }
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      mobile,
      password: hashedPassword,
      referralCode: myReferralCode,
      referredBy: referredByUser ? referredByUser._id : undefined,
      rewardPoints: referredByUser ? 50 : 0
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        isAdmin: user.isAdmin,
        profilePicture: user.profilePicture,
        referralCode: user.referralCode,
        rewardPoints: user.rewardPoints,
        token: generateToken(user._id)
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. യൂസർ ലോഗിൻ (POST /api/users/login)
router.post('/login', async (req, res) => {
  if (!ensureJwtConfigured(res)) return;
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: normalizeEmail(email) });
    if (user && user.password && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        isAdmin: user.isAdmin,
        profilePicture: user.profilePicture,
        referralCode: user.referralCode,
        rewardPoints: user.rewardPoints,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. Google Login (POST /api/users/google-login)
router.post('/google-login', async (req, res) => {
  if (!ensureJwtConfigured(res)) return;
  try {
    const { name, email, googleId, profilePicture } = req.body;
    const normalizedEmail = normalizeEmail(email);
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      const myReferralCode = 'LORNEX' + Math.random().toString(36).substring(2, 7).toUpperCase();
      user = await User.create({
        name,
        email: normalizedEmail,
        googleId,
        profilePicture: profilePicture || '',
        referralCode: myReferralCode
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      if (profilePicture && !user.profilePicture) user.profilePicture = profilePicture;
      await user.save();
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      isAdmin: user.isAdmin,
      profilePicture: user.profilePicture,
      referralCode: user.referralCode,
      rewardPoints: user.rewardPoints,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. Mobile OTP Send (POST /api/users/send-otp)
router.post('/send-otp', async (req, res) => {
  try {
    const { mobile } = req.body;
    if (!mobile) return res.status(400).json({ message: 'Mobile number is required' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    let user = await User.findOne({ mobile });
    if (!user) {
      const myReferralCode = 'LORNEX' + Math.random().toString(36).substring(2, 7).toUpperCase();
      user = await User.create({
        name: `User_${mobile.slice(-4)}`,
        mobile,
        otp,
        otpExpiry,
        referralCode: myReferralCode
      });
    } else {
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();
    }

    // Note: Connect SMS gateway (Twilio / Fast2SMS) here in production
    res.json({ message: 'OTP sent successfully', demoOtp: otp });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 5. Mobile OTP Verify & Login (POST /api/users/verify-otp)
router.post('/verify-otp', async (req, res) => {
  if (!ensureJwtConfigured(res)) return;
  try {
    const { mobile, otp } = req.body;
    const user = await User.findOne({ mobile });

    if (!user || !otp || user.otp !== otp || !user.otpExpiry || user.otpExpiry <= new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      isAdmin: user.isAdmin,
      profilePicture: user.profilePicture,
      referralCode: user.referralCode,
      rewardPoints: user.rewardPoints,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 6. Forgot Password - Request OTP (POST /api/users/forgot-password)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: normalizeEmail(email) });
    if (!user) return res.status(404).json({ message: 'User not found with this email' });

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.json({ message: 'Password reset code sent to email', demoResetCode: resetToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 7. Reset Password (POST /api/users/reset-password)
router.post('/reset-password', async (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;
    const user = await User.findOne({
      email: normalizeEmail(email),
      resetPasswordToken: resetCode,
      resetPasswordExpire: { $gt: new Date() }
    });

    if (!user) return res.status(400).json({ message: 'Invalid or expired reset code' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 8. Get User Profile (GET /api/users/profile/:id)
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -otp -otpExpiry')
      .populate('wishlist')
      .populate('recentlyViewed')
      .populate('cart.product');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 9. Edit Profile & Profile Picture (PUT /api/users/profile/:id)
router.put('/profile/:id', async (req, res) => {
  if (!ensureJwtConfigured(res)) return;
  try {
    const { name, email, mobile, profilePicture } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (email) user.email = normalizeEmail(email);
    if (mobile) user.mobile = mobile;
    if (profilePicture !== undefined) user.profilePicture = profilePicture;

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      mobile: updatedUser.mobile,
      isAdmin: updatedUser.isAdmin,
      profilePicture: updatedUser.profilePicture,
      token: generateToken(updatedUser._id)
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 10. Change Password (PUT /api/users/change-password/:id)
router.put('/change-password/:id', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.password) {
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 11. Manage Delivery Addresses: Add Address (POST /api/users/:id/addresses)
router.post('/:id/addresses', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.isDefault) {
      user.addresses.forEach(addr => (addr.isDefault = false));
    }
    user.addresses.push(req.body);
    await user.save();
    res.status(201).json(user.addresses);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 12. Edit Delivery Address (PUT /api/users/:id/addresses/:addressId)
router.put('/:id/addresses/:addressId', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const address = user.addresses.id(req.params.addressId);
    if (!address) return res.status(404).json({ message: 'Address not found' });

    if (req.body.isDefault) {
      user.addresses.forEach(addr => (addr.isDefault = false));
    }
    Object.assign(address, req.body);
    await user.save();
    res.json(user.addresses);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 13. Delete Delivery Address (DELETE /api/users/:id/addresses/:addressId)
router.delete('/:id/addresses/:addressId', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.addresses = user.addresses.filter(
      addr => addr._id.toString() !== req.params.addressId
    );
    await user.save();
    res.json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 14. Wishlist Toggle (POST /api/users/:id/wishlist)
router.post('/:id/wishlist', async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const exists = user.wishlist.includes(productId);
    if (exists) {
      user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    const populatedUser = await User.findById(req.params.id).populate('wishlist');
    res.json(populatedUser.wishlist);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 15. Sync / Update Cart & Save for Later (PUT /api/users/:id/cart)
router.put('/:id/cart', async (req, res) => {
  try {
    const { cart } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.cart = cart;
    await user.save();
    const updated = await User.findById(req.params.id).populate('cart.product');
    res.json(updated.cart);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 16. Track Recently Viewed Products (POST /api/users/:id/recently-viewed)
router.post('/:id/recently-viewed', async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.recentlyViewed = user.recentlyViewed.filter(id => id.toString() !== productId);
    user.recentlyViewed.unshift(productId);
    if (user.recentlyViewed.length > 10) user.recentlyViewed.pop();

    await user.save();
    res.json(user.recentlyViewed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;