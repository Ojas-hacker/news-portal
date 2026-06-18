const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Message = require('../models/Message');

// POST /api/messages - Public (submit feedback or contact)
router.post('/', async (req, res) => {
  try {
    const { type, name, email, message_text } = req.body;
    
    if (!['feedback', 'contact'].includes(type)) {
      return res.status(400).json({ error: 'Invalid message type' });
    }

    if (!name || !email || !message_text) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const newMessage = await Message.create({ type, name, email, message_text });
    res.status(201).json({ success: true, message: 'Message submitted successfully' });
  } catch (error) {
    console.error('Submit Message Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/messages - Admin Only
router.get('/', authMiddleware, async (req, res) => {
  try {
    const messages = await Message.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(messages);
  } catch (error) {
    console.error('Get Messages Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/messages/:id - Admin Only
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    await message.destroy();
    res.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    console.error('Delete Message Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
