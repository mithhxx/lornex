const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// പുതിയ ഓർഡർ സേവ് ചെയ്യാൻ (POST /api/orders)
router.post('/', async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// എല്ലാ ഓർഡറുകളും കാണാൻ (GET /api/orders)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ഓർഡർ സ്റ്റാറ്റസ് മാറ്റാൻ (ഉദാഹരണത്തിന്: Pending -> Delivered)
router.put('/:id', async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;