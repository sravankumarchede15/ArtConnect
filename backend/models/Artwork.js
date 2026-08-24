const mongoose = require('mongoose');

const artworkSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  imageUrl:    { type: String, required: true },
  artist:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  style:       { type: String, default: '' },
  medium:      { type: String, default: '' },
  tags:        [{ type: String }],
  likes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text:      { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  isAIGenerated:     { type: Boolean, default: false },
  aiConfidenceScore: { type: Number, default: null },
  isVerified:        { type: Boolean, default: false },
  forSale:    { type: Boolean, default: false },
  price:      { type: Number, default: 0, min: 0 },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true });

artworkSchema.index({ isActive: 1, createdAt: -1 });
artworkSchema.index({ artist: 1 });
artworkSchema.index({ title: 'text' });

module.exports = mongoose.model('Artwork', artworkSchema);
