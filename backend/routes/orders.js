const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

// GET my orders
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user.id })
      .populate('items.product', 'name images price')
      .populate('items.course', 'title thumbnail price')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all orders (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('buyer', 'name email')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create order (checkout)
router.post('/', protect, async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!items || items.length === 0)
      return res.status(400).json({ message: 'No items in order' });

    // Validate stock before reducing
    for (const item of items) {
      if (item.type === 'product') {
        const product = await Product.findById(item.product);
        if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });
        if (product.stock < (item.quantity || 1)) {
          return res.status(400).json({ message: `Insufficient stock for: ${product.name}` });
        }
      }
    }

    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.price * (item.quantity || 1);
      if (item.type === 'product') {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: -(item.quantity || 1), sold: item.quantity || 1 }
        });
      }
    }

    const order = await Order.create({
      buyer: req.user.id,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || 'card',
      status: 'paid'
    });

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update order status (admin)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status))
      return res.status(400).json({ message: 'Invalid status value' });

    const order = await Order.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
