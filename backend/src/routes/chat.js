import express from 'express';
import { chatWithAI } from '../services/aiService.js';

const router = express.Router();

// Store conversation history temporarily (in production, use a database)
const conversations = new Map();

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create conversation history
    let history = conversations.get(sessionId) || [];

    // Add user message to history
    history.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    // Get AI response
    const aiResponse = await chatWithAI(message, history);

    // Add AI response to history
    history.push({
      role: 'assistant',
      content: aiResponse.message,
      timestamp: new Date(),
      products: aiResponse.products
    });

    // Store updated history (keep last 20 messages)
    if (history.length > 20) {
      history = history.slice(-20);
    }
    conversations.set(sessionId, history);

    res.json({
      message: aiResponse.message,
      products: aiResponse.products,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      details: error.message 
    });
  }
});

router.get('/history/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const history = conversations.get(sessionId) || [];
  res.json({ history });
});

router.delete('/history/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  conversations.delete(sessionId);
  res.json({ message: 'Conversation history cleared' });
});

export default router;
