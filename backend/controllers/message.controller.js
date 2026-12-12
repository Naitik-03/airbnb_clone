const asyncHandler = require('../middlewares/asyncHandler');
const conversationModel = require('../models/conversation.model');
const messageModel = require('../models/message.model');
const propertyModel = require('../models/property.model');
const { toISTString } = require('../utils/formatters');

function formatConversation(c) {
  if (!c) return null;
  return {
    ...c,
    created_at: toISTString(c.created_at),
    updated_at: toISTString(c.updated_at),
    ...(c.last_message_at && { last_message_at: toISTString(c.last_message_at) })
  };
}

function formatMessage(m) {
  if (!m) return null;
  return {
    ...m,
    created_at: toISTString(m.created_at),
    updated_at: toISTString(m.updated_at),
    ...(m.read_at && { read_at: toISTString(m.read_at) })
  };
}

/**
 * @route   POST /api/messages/conversations
 * @desc    Find or create a conversation between current user and a host
 * @access  Private
 */
const getOrCreateConversation = asyncHandler(async (req, res) => {
  const { property_id, host_id, booking_id, initial_message } = req.body;

  let finalHostId = host_id;
  if (!finalHostId && property_id) {
    const property = await propertyModel.getPropertyById(property_id);
    if (property) finalHostId = property.host_id;
  }

  if (!finalHostId) {
    return res.status(400).json({
      success: false,
      message: 'host_id or property_id is required.',
      code: 'HOST_OR_PROPERTY_REQUIRED'
    });
  }

  // Prevent messaging oneself
  if (Number(finalHostId) === Number(req.user.id)) {
    return res.status(400).json({
      success: false,
      message: 'You cannot start a conversation with yourself.',
      code: 'CANNOT_MESSAGE_SELF'
    });
  }

  const conversation = await conversationModel.createConversation({
    guestId: req.user.id,
    hostId: finalHostId,
    propertyId: property_id || null,
    bookingId: booking_id || null,
    createdBy: req.user.id
  });

  // If initial message provided, send it right away
  if (initial_message && initial_message.trim()) {
    await messageModel.createMessage({
      conversationId: conversation.id,
      senderId: req.user.id,
      messageText: initial_message.trim(),
      messageType: 'booking_inquiry',
      createdBy: req.user.id
    });
  }

  res.status(200).json({
    success: true,
    data: {
      conversation: formatConversation(conversation)
    }
  });
});

/**
 * @route   GET /api/messages/conversations
 * @desc    Get all active conversations for current user
 * @access  Private
 */
const getMyConversations = asyncHandler(async (req, res) => {
  const conversations = await conversationModel.listByUser(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      conversations: conversations.map(formatConversation)
    }
  });
});

/**
 * @route   GET /api/messages/conversations/:id
 * @desc    Get messages inside a conversation
 * @access  Private
 */
const getMessages = asyncHandler(async (req, res) => {
  const conversationId = Number(req.params.id);
  const { page = 1, limit = 50 } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const offset = (pageNum - 1) * limitNum;

  // Mark other user's messages as read
  await messageModel.markRead(conversationId, req.user.id);

  const messages = await messageModel.listByConversation(conversationId, limitNum, offset);

  res.status(200).json({
    success: true,
    data: {
      messages: messages.map(formatMessage)
    }
  });
});

/**
 * @route   POST /api/messages/conversations/:id
 * @desc    Send a message in a conversation
 * @access  Private
 */
const sendMessage = asyncHandler(async (req, res) => {
  const conversationId = Number(req.params.id);
  const { message_text, message_type = 'text' } = req.body;

  if (!message_text || !message_text.trim()) {
    return res.status(400).json({
      success: false,
      message: 'message_text is required.',
      code: 'MESSAGE_TEXT_REQUIRED'
    });
  }

  const message = await messageModel.createMessage({
    conversationId,
    senderId: req.user.id,
    messageText: message_text.trim(),
    messageType: message_type,
    createdBy: req.user.id
  });

  res.status(201).json({
    success: true,
    data: {
      message: formatMessage(message)
    }
  });
});

/**
 * @route   PUT /api/messages/conversations/:id/read
 * @desc    Mark conversation messages as read
 * @access  Private
 */
const markAsRead = asyncHandler(async (req, res) => {
  const conversationId = Number(req.params.id);
  const count = await messageModel.markRead(conversationId, req.user.id);

  res.status(200).json({
    success: true,
    data: {
      marked_read_count: count
    }
  });
});

/**
 * @route   GET /api/messages/unread-count
 * @desc    Get total unread messages count across all conversations
 * @access  Private
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await messageModel.getUnreadCount(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      unread_count: count
    }
  });
});

module.exports = {
  getOrCreateConversation,
  getMyConversations,
  getMessages,
  sendMessage,
  markAsRead,
  getUnreadCount
};
