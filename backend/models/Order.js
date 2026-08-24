const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    course:   { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    quantity: { type: Number, default: 1 },
    price:    { type: Number, required: true },
    type:     { type: String, enum: ['product', 'course'], required: true }
  }],
  totalAmount:  { type: Number, required: true },
  status:       { type: String, enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
  paymentMethod:{ type: String, default: 'card' },
  shippingAddress: {
    street:  { type: String, default: '' },
    city:    { type: String, default: '' },
    state:   { type: String, default: '' },
    country: { type: String, default: '' },
    pincode: { type: String, default: '' }
  },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
