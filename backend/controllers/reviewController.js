const Review = require('../models/Review');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

exports.addReview = async (req, res) => {
  try {
    const { doctorId, appointmentId, rating, comment } = req.body;

    // Only allow review if appointment is completed
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment || appointment.status !== 'completed')
      return res.status(400).json({ message: 'Can only review completed appointments' });

    const existing = await Review.findOne({ patientId: req.user.id, appointmentId });
    if (existing)
      return res.status(400).json({ message: 'Already reviewed this appointment' });

    const review = await Review.create({
      patientId: req.user.id, doctorId, appointmentId, rating, comment
    });

    // Update doctor's average rating
    const reviews = await Review.find({ doctorId });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Doctor.findByIdAndUpdate(doctorId, {
      rating: avg.toFixed(1),
      totalReviews: reviews.length
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getDoctorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ doctorId: req.params.doctorId })
      .populate('patientId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};