const express = require('express');
const router = express.Router();
const Artwork = require('../models/Artwork');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET all artworks (public)
router.get('/', async (req, res) => {
  try {
    const { search, style, page = 1, limit = 12 } = req.query;
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const query = { isActive: true };
    if (search) query.title = { $regex: search.trim(), $options: 'i' };
    if (style)  query.style = style;

    const artworks = await Artwork.find(query)
      .populate('artist', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await Artwork.countDocuments(query);
    res.json({ artworks, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single artwork
router.get('/:id', async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id)
      .populate('artist', 'name avatar bio')
      .populate('comments.user', 'name avatar');
    if (!artwork || !artwork.isActive) return res.status(404).json({ message: 'Artwork not found' });
    res.json({ artwork });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create artwork (logged in users)
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, description, style, medium, tags, forSale, price } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    if (!req.file) return res.status(400).json({ message: 'Image is required' });

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    const artwork = await Artwork.create({
      title: title.trim(), description, style, medium,
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      imageUrl,
      artist: req.user.id,
      forSale: forSale === 'true',
      price: forSale === 'true' ? Math.max(0, Number(price)) : 0
    });

    const populated = await artwork.populate('artist', 'name avatar');
    res.status(201).json({ artwork: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT like/unlike artwork
router.put('/:id/like', protect, async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork || !artwork.isActive) return res.status(404).json({ message: 'Artwork not found' });

    const liked = artwork.likes.includes(req.user.id);
    if (liked) artwork.likes.pull(req.user.id);
    else artwork.likes.push(req.user.id);
    await artwork.save();

    res.json({ liked: !liked, likeCount: artwork.likes.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST comment on artwork
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Comment text required' });

    const artwork = await Artwork.findById(req.params.id);
    if (!artwork || !artwork.isActive) return res.status(404).json({ message: 'Artwork not found' });

    artwork.comments.push({ user: req.user.id, text: text.trim() });
    await artwork.save();
    await artwork.populate('comments.user', 'name avatar');

    res.status(201).json({ comments: artwork.comments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update AI verification result (owner or admin only)
router.put('/:id/verify', protect, async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork) return res.status(404).json({ message: 'Artwork not found' });

    // Only the artwork owner or admin can verify
    if (artwork.artist.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized to verify this artwork' });

    const { isAIGenerated, aiConfidenceScore } = req.body;
    artwork.isAIGenerated     = isAIGenerated;
    artwork.aiConfidenceScore = aiConfidenceScore;
    artwork.isVerified        = true;
    await artwork.save();

    res.json({ artwork });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE artwork (owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork) return res.status(404).json({ message: 'Artwork not found' });

    if (artwork.artist.toString() !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    artwork.isActive = false;
    await artwork.save();
    res.json({ message: 'Artwork removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
