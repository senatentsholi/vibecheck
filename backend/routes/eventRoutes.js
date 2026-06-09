const router = require('express').Router();
const { listEvents, getEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

router.get('/', asyncHandler(listEvents));
router.get('/:id', asyncHandler(getEvent));
router.post('/', authMiddleware, asyncHandler(createEvent));
router.put('/:id', authMiddleware, asyncHandler(updateEvent));
router.delete('/:id', authMiddleware, asyncHandler(deleteEvent));

module.exports = router;
