const router = require('express').Router();
const { createBooking, getUserBookings } = require('../controllers/bookingController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

router.post('/', authMiddleware, asyncHandler(createBooking));
router.get('/user/:id', authMiddleware, asyncHandler(getUserBookings));

module.exports = router;
