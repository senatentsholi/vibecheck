const router = require('express').Router();
const { createTicket, getUserTickets, downloadTicket } = require('../controllers/ticketController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorMiddleware');

router.post('/', authMiddleware, asyncHandler(createTicket));
router.get('/:id/download', authMiddleware, asyncHandler(downloadTicket));
router.get('/user/:id', authMiddleware, asyncHandler(getUserTickets));

module.exports = router;
