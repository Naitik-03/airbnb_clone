const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { protect } = require('../middlewares/auth');

router.post('/conversations', protect, messageController.getOrCreateConversation);
router.get('/conversations', protect, messageController.getMyConversations);
router.get('/conversations/:id', protect, messageController.getMessages);
router.post('/conversations/:id', protect, messageController.sendMessage);
router.put('/conversations/:id/read', protect, messageController.markAsRead);
router.get('/unread-count', protect, messageController.getUnreadCount);

module.exports = router;
