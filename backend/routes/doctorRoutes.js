const router = require('express').Router();
const {
  setupProfile, getDoctors, getDoctorById, addSlots, getMyAppointments
} = require('../controllers/doctorController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.post('/profile', auth, roleCheck('doctor'), setupProfile);
router.post('/slots', auth, roleCheck('doctor'), addSlots);
router.get('/my/appointments', auth, roleCheck('doctor'), getMyAppointments);

module.exports = router;