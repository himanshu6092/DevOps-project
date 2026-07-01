const router = require('express').Router();
const {
  getAllDoctors, approveDoctor, getAllAppointments, getStats
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth, roleCheck('admin'));

router.get('/stats', getStats);
router.get('/doctors', getAllDoctors);
router.put('/doctors/:id/approve', approveDoctor);
router.get('/appointments', getAllAppointments);

module.exports = router;