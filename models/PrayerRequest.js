const mongoose = require('mongoose');

const prayerRequestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true
  },
  request: {
    type: String,
    required: [true, 'Prayer request is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['health', 'family', 'career', 'spiritual', 'financial', 'other'],
    default: 'other'
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'praying', 'answered'],
    default: 'pending'
  },
  prayerCount: {
    type: Number,
    default: 0
  },
  answeredDate: {
    type: Date
  },
  testimony: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PrayerRequest', prayerRequestSchema);
