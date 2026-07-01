const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

// Book an appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, problem } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor)
      return res.status(404).json({ message: 'Doctor not found' });

    // Check slot availability
    const slot = doctor.slots.find(s => s.date === date && s.time === time);
    if (!slot)
      return res.status(400).json({ message: 'Slot not available' });
    if (slot.isBooked)
      return res.status(400).json({ message: 'Slot already booked' });

    // Mark slot as booked
    slot.isBooked = true;
    await doctor.save();

    const appointment = await Appointment.create({
      patientId: req.user.id,
      doctorId,
      date,
      time,
      problem,
      fee: doctor.fee,
      status: 'pending'
    });

    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get patient's appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name avatar' }
      })
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Cancel appointment
exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment)
      return res.status(404).json({ message: 'Appointment not found' });

    if (appointment.patientId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    if (appointment.status === 'completed')
      return res.status(400).json({ message: 'Cannot cancel completed appointment' });

    // Free up the slot
    const doctor = await Doctor.findById(appointment.doctorId);
    const slot = doctor.slots.find(
      s => s.date === appointment.date && s.time === appointment.time
    );
    if (slot) { slot.isBooked = false; await doctor.save(); }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ message: 'Appointment cancelled', appointment });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Update appointment status (doctor only)
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate('doctorId');

    if (!appointment)
      return res.status(404).json({ message: 'Appointment not found' });

    if (appointment.doctorId.userId.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    appointment.status = status;
    await appointment.save();
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};