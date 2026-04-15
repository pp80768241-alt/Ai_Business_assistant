const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true, trim: true },
  tags: [{ type: String, trim: true }],
  color: { type: String, default: '#1a1a2e' },
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);
