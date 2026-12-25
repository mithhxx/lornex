const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/product');
const User = require('../models/user');
const { requireAdmin } = require('../middleware/authMiddleware');

// 1. പുതിയ ഓർഡർ സേവ് ചെയ്യാൻ & Stock/Invoice അപ്‌ഡേറ്റ് ചെയ്യാൻ (POST /api/orders)
router.post('/', async (req, res) => {
  try {
    const orderData = { ...req.body };

    // Auto-generate unique Invoice Number
    if (!orderData.invoiceNumber) {
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randomPart = Math.floor(1000 + Math.random() * 9000);
      orderData.invoiceNumber = `INV-${datePart}-${randomPart}`;
    }

    // Initial Tracking History
    orderData.trackingHistory = [
      {
        status: orderData.status || 'Pending',
        message: 'Order placed successfully',
        timestamp: new Date()
      }
    ];

    // Estimated Delivery Date (Default 4 days)
    if (!orderData.estimatedDeliveryDate) {
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + 4);
      orderData.estimatedDeliveryDate = estDate;
    }

    const newOrder = new Order(orderData);
    const savedOrder = await newOrder.save();

    // Update Product Stock & Sold Count
    if (savedOrder.items && savedOrder.items.length > 0) {
      for (const item of savedOrder.items) {
        if (item.product) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: {
              countInStock: -item.quantity,
              soldCount: item.quantity
            }
          });
        }
      }
    }

    // Add Reward Points to User (1 point per ₹100 spent)
    if (savedOrder.user) {
      const earnedPoints = Math.floor((savedOrder.totalAmount || 0) / 100);
      if (earnedPoints > 0) {
        await User.findByIdAndUpdate(savedOrder.user, {
          $inc: { rewardPoints: earnedPoints }
        });
      }
    }

    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 2. എല്ലാ ഓർഡറുകളും കാണാൻ - Admin (GET /api/orders)
router.get('/', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. ഒരു യൂസറുടെ എല്ലാ ഓർഡറുകളും കാണാൻ (GET /api/orders/user/:userId)
router.get('/user/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. ഒറ്റ ഓർഡറിന്റെ വിവരങ്ങളും Invoice-ഉം കാണാൻ (GET /api/orders/:id)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email mobile');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5. ഓർഡർ സ്റ്റാറ്റസ് മാറ്റാൻ & Live Tracking അപ്‌ഡേറ്റ് ചെയ്യാൻ (PUT /api/orders/:id)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const { status, paymentStatus, message } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (status) {
      order.status = status;
      order.trackingHistory.push({
        status,
        message: message || `Order status updated to ${status}`,
        timestamp: new Date()
      });

      if (status === 'Delivered') {
        order.deliveredAt = new Date();
        if (order.paymentMethod === 'COD') {
          order.paymentStatus = 'Paid';
        }
      }
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 6. ഓർഡർ ക്യാൻസൽ ചെയ്യാൻ - Customer (PUT /api/orders/:id/cancel)
router.put('/:id/cancel', async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (['Shipped', 'Out for Delivery', 'Delivered'].includes(order.status)) {
      return res.status(400).json({ message: 'Order cannot be cancelled after shipping' });
    }

    order.status = 'Cancelled';
    order.cancellationReason = reason || 'Cancelled by customer';
    if (order.paymentStatus === 'Paid') {
      order.refundStatus = 'Requested';
    }
    order.trackingHistory.push({
      status: 'Cancelled',
      message: `Order cancelled: ${order.cancellationReason}`,
      timestamp: new Date()
    });

    // Restore Product Stock
    for (const item of order.items) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { countInStock: item.quantity, soldCount: -item.quantity }
        });
      }
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 7. ഓർഡർ റിട്ടേൺ & റീഫണ്ട് റിക്വസ്റ്റ് ചെയ്യാൻ (PUT /api/orders/:id/return)
router.put('/:id/return', async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status !== 'Delivered') {
      return res.status(400).json({ message: 'Only delivered orders can be returned' });
    }

    order.status = 'Returned';
    order.returnReason = reason || 'Return requested by customer';
    order.refundStatus = 'Requested';
    order.trackingHistory.push({
      status: 'Returned',
      message: `Return requested: ${order.returnReason}`,
      timestamp: new Date()
    });

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;