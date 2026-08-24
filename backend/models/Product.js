const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price:       { type: Number, required: true },
  images:      [{ type: String }],
  seller:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category:    { type: String, default: '' },
  tags:        [{ type: String }],
  stock:       { type: Number, default: 1 },
  sold:        { type: Number, default: 0 },
  rating:      { type: Number, default: 0 },
  reviews: [{
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating:    { type: Number, required: true },
    comment:   { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
  }],
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
