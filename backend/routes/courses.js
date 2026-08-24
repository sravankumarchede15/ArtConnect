const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { protect, adminOnly, artistOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET all courses (public)
router.get('/', async (req, res) => {
  try {
    const { search, level, category, page = 1, limit = 12 } = req.query;
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const query = { isActive: true };
    if (search)   query.title = { $regex: search.trim(), $options: 'i' };
    if (level)    query.level = level;
    if (category) query.category = category;

    const courses = await Course.find(query)
      .populate('instructor', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await Course.countDocuments(query);
    res.json({ courses, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single course
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('instructor', 'name avatar bio')
      .populate('reviews.user', 'name avatar');
    if (!course || !course.isActive) return res.status(404).json({ message: 'Course not found' });
    res.json({ course });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create course (artist/admin only)
// Note: protect runs first, then artistOnly re-checks — combine into one check
router.post('/', protect, artistOnly, upload.single('thumbnail'), async (req, res) => {
  try {
    const { title, description, price, isFree, level, category, tags, duration } = req.body;
    if (!title || !description) return res.status(400).json({ message: 'Title and description are required' });

    const thumbnail = req.file
      ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
      : '';

    const course = await Course.create({
      title: title.trim(), description, level, category, duration,
      price: isFree === 'true' ? 0 : Math.max(0, Number(price) || 0),
      isFree: isFree === 'true',
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      thumbnail,
      instructor: req.user.id
    });

    res.status(201).json({ course });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST enroll in course
router.post('/:id/enroll', protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.isActive) return res.status(404).json({ message: 'Course not found' });

    const alreadyEnrolled = course.enrolledUsers.some(uid => uid.toString() === req.user.id);
    if (alreadyEnrolled)
      return res.status(400).json({ message: 'Already enrolled' });

    course.enrolledUsers.push(req.user.id);
    await course.save();
    res.json({ message: 'Enrolled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST review course
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });

    const course = await Course.findById(req.params.id);
    if (!course || !course.isActive) return res.status(404).json({ message: 'Course not found' });

    const alreadyReviewed = course.reviews.some(r => r.user.toString() === req.user.id);
    if (alreadyReviewed) return res.status(400).json({ message: 'Already reviewed' });

    course.reviews.push({ user: req.user.id, rating: Number(rating), comment });
    course.rating = course.reviews.reduce((acc, r) => acc + r.rating, 0) / course.reviews.length;
    await course.save();
    res.status(201).json({ message: 'Review added' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE course (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    await Course.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Course removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
