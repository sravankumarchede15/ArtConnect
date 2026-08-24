const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET all products (public)
router.get('/', async (req, res) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const query = { isActive: true };
    if (search)   query.name = { $regex: search.trim(), $options: 'i' };
    if (category) query.category = category;

    const products = await Product.find(query)
      .populate('seller', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await Product.countDocuments(query);
    res.json({ products, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name avatar')
      .populate('reviews.user', 'name avatar');
    if (!product || !product.isActive) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create product (authenticated users)
router.post('/', protect, upload.array('images', 5), async (req, res) => {
  try {
    const { name, description, price, category, tags, stock } = req.body;
    if (!name || !description || !price)
      return res.status(400).json({ message: 'Name, description, and price are required' });

    const images = req.files
      ? req.files.map(f => `${req.protocol}://${req.get('host')}/uploads/${f.filename}`)
      : [];

    const product = await Product.create({
      name: name.trim(), description, category, stock: Math.max(0, parseInt(stock) || 1),
      price: Math.max(0, Number(price)),
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      images,
      seller: req.user.id
    });

    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE product (owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (product.seller.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    product.isActive = false;
    await product.save();
    res.json({ message: 'Product removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
