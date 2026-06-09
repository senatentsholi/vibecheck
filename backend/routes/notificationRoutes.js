const router = require('express').Router();
const { listNotifications, createNotification } = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { roleMiddleware } = require('../middleware/roleMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

router.get('/', authMiddleware, asyncHandler(listNotifications));
router.post('/', authMiddleware, roleMiddleware('organizer', 'admin'), asyncHandler(createNotification));

module.exports = router;
