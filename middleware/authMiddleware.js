const jwt = require('jsonwebtoken');
const User = require('../models/user');

const getJwtSecret = () => process.env.JWT_SECRET?.trim();

const generateToken = (id) => {
  const secret = getJwtSecret();
  if (!secret) throw new Error('Authentication is not configured');

  return jwt.sign({ id: String(id) }, secret, { expiresIn: '30d' });
};

const requireAdmin = async (req, res, next) => {
  const secret = getJwtSecret();
  if (!secret) {
    console.error('[auth] JWT_SECRET is not configured');
    return res.status(500).json({ message: 'Authentication is not configured' });
  }

  const tokenMatch = req.get('authorization')?.match(/^Bearer\s+(\S+)$/i);
  if (!tokenMatch) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let decoded;
  try {
    decoded = jwt.verify(tokenMatch[1], secret);
  } catch (error) {
    const message = error.name === 'TokenExpiredError'
      ? 'Authentication token has expired'
      : 'Invalid authentication token';
    return res.status(401).json({ message });
  }

  if (!decoded || typeof decoded !== 'object' || typeof decoded.id !== 'string') {
    return res.status(401).json({ message: 'Invalid authentication token' });
  }

  try {
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Authentication required' });
    if (user.isAdmin !== true) {
      return res.status(403).json({ message: 'Admin access required' });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { generateToken, requireAdmin };
