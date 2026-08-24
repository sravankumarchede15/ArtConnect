const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  instructor:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  thumbnail:   { type: String, default: '' },
  price:       { type: Number, required: true, default: 0 },
  isFree:      { type: Boolean, default: false },
  level:       { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  category:    { type: String, default: '' },
  tags:        [{ type: String }],
  duration:    { type: String, default: '' },
  lessons: [{
    title:    { type: String, required: true },
    videoUrl: { type: String, default: '' },
    duration: { type: String, default: '' },
    order:    { type: Number, default: 0 }
  }],
  enrolledUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  rating:      { type: Number, default: 0 },
  reviews: [{
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating:    { type: Number, required: true },
    comment:   { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
  }],
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
