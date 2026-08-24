const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// ─── ADMIN LOGIN ───────────────────────────────────────
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD)
      return res.status(401).json({ message: 'Invalid admin credentials' });

    const token = jwt.sign(
      { id: 'admin', role: 'admin', email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: { id: 'admin', name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, role: 'admin' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── USER REGISTER ─────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'All fields are required' });

    // Minimum password length validation
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    if (role === 'admin')
      return res.status(403).json({ message: 'Cannot register as admin' });

    if (email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase())
      return res.status(403).json({ message: 'This email is not allowed' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(400).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashed,
      role: ['user', 'artist'].includes(role) ? role : 'user'
    });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── USER LOGIN ────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    if (email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase())
      return res.status(403).json({ message: 'Use admin login for this account' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'User not found' });

    if (!user.isActive)
      return res.status(403).json({ message: 'Account has been deactivated' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Wrong password' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── GET CURRENT USER ──────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.json({
        user: { id: 'admin', name: process.env.ADMIN_NAME, email: process.env.ADMIN_EMAIL, role: 'admin' }
      });
    }
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ─── CHANGE PASSWORD ───────────────────────────────────
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Both current and new password are required' });

    if (newPassword.length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });

    // Admin cannot change password via this route
    if (req.user.role === 'admin')
      return res.status(403).json({ message: 'Admin password must be changed via environment variables' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(400).json({ message: 'Current password is wrong' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
