const router = require('express').Router();
const {
  bookAppointment, getMyAppointments, cancelAppointment, updateStatus
} = require('../controllers/appointmentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.post('/book', auth, roleCheck('patient'), bookAppointment);
router.get('/my', auth, roleCheck('patient'), getMyAppointments);
router.put('/cancel/:id', auth, roleCheck('patient'), cancelAppointment);
router.put('/status/:id', auth, roleCheck('doctor'), updateStatus);

module.exports = router;