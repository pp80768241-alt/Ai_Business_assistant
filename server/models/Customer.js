const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  company: { type: String, trim: true },
  notes: { type: String, trim: true },
  status: { type: String, enum: ['active', 'inactive', 'prospect'], default: 'active' },
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
