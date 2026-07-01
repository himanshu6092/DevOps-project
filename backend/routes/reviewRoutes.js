const router = require('express').Router();
const { addReview, getDoctorReviews } = require('../controllers/reviewController');
const auth = require('../middleware/auth');

router.post('/', auth, addReview);
router.get('/:doctorId', getDoctorReviews);

module.exports = router;