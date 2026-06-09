const router = require('express').Router();
const { listConversations, listEventMessages, sendEventMessage } = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

router.get('/', authMiddleware, asyncHandler(listConversations));
router.get('/:eventId', authMiddleware, asyncHandler(listEventMessages));
router.post('/:eventId/messages', authMiddleware, asyncHandler(sendEventMessage));

module.exports = router;
