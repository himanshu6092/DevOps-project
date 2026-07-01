const Doctor = require('../models/Doctor');
const User = require('../models/User');

// Setup doctor profile (after signup as doctor)
exports.setupProfile = async (req, res) => {
  try {
    const { specialization, experience, fee, city, hospital, bio } = req.body;

    const existing = await Doctor.findOne({ userId: req.user.id });
    if (existing)
      return res.status(400).json({ message: 'Profile already exists' });

    const doctor = await Doctor.create({
      userId: req.user.id,
      specialization, experience, fee, city, hospital, bio
    });

    res.status(201).json(doctor);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all approved doctors (with optional filters)
exports.getDoctors = async (req, res) => {
  try {
    const { specialization, city, name } = req.query;
    const filter = { isApproved: true };

    if (specialization) filter.specialization = new RegExp(specialization, 'i');
    if (city) filter.city = new RegExp(city, 'i');

    let doctors = await Doctor.find(filter).populate('userId', 'name email avatar');

    // Filter by doctor name if provided
    if (name) {
      doctors = doctors.filter(d =>
        d.userId.name.toLowerCase().includes(name.toLowerCase())
      );
    }

    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get single doctor by ID
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('userId', 'name email avatar phone');
    if (!doctor)
      return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Add available slots
exports.addSlots = async (req, res) => {
  try {
    const { slots } = req.body; // [{ date, time }]
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor)
      return res.status(404).json({ message: 'Doctor profile not found' });

    doctor.slots.push(...slots);
    await doctor.save();
    res.json({ message: 'Slots added', slots: doctor.slots });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get doctor's own appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor)
      return res.status(404).json({ message: 'Doctor profile not found' });

    const Appointment = require('../models/Appointment');
    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate('patientId', 'name email phone')
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};