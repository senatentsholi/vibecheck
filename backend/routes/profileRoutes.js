const router = require('express').Router();
const { getMe, updateMe } = require('../controllers/profileController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

router.get('/me', authMiddleware, asyncHandler(getMe));
router.put('/me', authMiddleware, asyncHandler(updateMe));

module.exports = router;
