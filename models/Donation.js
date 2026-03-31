const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donorName: {
    type: String,
    required: [true, 'Donor name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true
  },
  amount: {
    type: Number,
    required: [true, 'Donation amount is required'],
    min: [1, 'Donation amount must be at least 1']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'CAD']
  },
  donationType: {
    type: String,
    enum: ['tithe', 'offering', 'building-fund', 'missions', 'outreach', 'other'],
    default: 'offering'
  },
  paymentMethod: {
    type: String,
    enum: ['credit-card', 'debit-card', 'bank-transfer', 'cash', 'check'],
    required: [true, 'Payment method is required']
  },
  frequency: {
    type: String,
    enum: ['one-time', 'weekly', 'monthly', 'yearly'],
    default: 'one-time'
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  notes: {
    type: String,
    trim: true
  },
  taxDeductible: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

donationSchema.pre('save', function(next) {
  if (this.status === 'completed' && !this.transactionId) {
    this.transactionId = 'DON-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Donation', donationSchema);
