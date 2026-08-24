const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET admin dashboard stats  ← MUST be before /:id
router.get('/admin/stats', protect, adminOnly, async (req, res) => {
  try {
    const Order = require('../models/Order');
    const Artwork = require('../models/Artwork');
    const Course = require('../models/Course');
    const Product = require('../models/Product');

    const [totalUsers, totalArtworks, totalCourses, totalProducts, orders] = await Promise.all([
      User.countDocuments(),
      Artwork.countDocuments({ isActive: true }),
      Course.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
      Order.find({ status: 'paid' })
    ]);

    const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);

    res.json({ totalUsers, totalArtworks, totalCourses, totalProducts, totalRevenue, totalOrders: orders.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all users (admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update profile  ← MUST be before /:id routes
router.put('/profile', protect, upload.single('avatar'), async (req, res) => {
  try {
    const { name, bio, location, website } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (location !== undefined) updates.location = location;
    if (website !== undefined) updates.website = website;

    if (req.file) {
      updates.avatar = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT deactivate user (admin only)
router.put('/:id/deactivate', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, { isActive: false }, { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user, message: 'User deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT reactivate user (admin only)
router.put('/:id/activate', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id, { isActive: true }, { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user, message: 'User activated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE user by id (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET user profile by id (public) ← MUST be after all static routes
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
