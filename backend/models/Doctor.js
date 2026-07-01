const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  date: { type: String, required: true },       // e.g. "2025-07-10"
  time: { type: String, required: true },       // e.g. "10:00 AM"
  isBooked: { type: Boolean, default: false },
});

const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, required: true },
  experience: { type: Number, required: true },  // in years
  fee: { type: Number, required: true },          // consultation fee
  city: { type: String, required: true },
  hospital: { type: String },
  bio: { type: String },
  slots: [slotSchema],
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  isApproved: { type: Boolean, default: false }, // admin approves doctors
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);