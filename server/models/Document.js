const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  content: {
    type: String,
    default: '',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

documentSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const Document = mongoose.model('Document', documentSchema);

module.exports = Document;
