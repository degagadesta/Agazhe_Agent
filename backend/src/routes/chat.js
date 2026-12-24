import express from 'express';
import { chat } from '../services/ai.js';

const router = express.Router();
const conversations = new Map();

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const history = conversations.get(sessionId) || [];

    const response = await chat(message, history);

    history.push(
      { role: 'user', content: message, timestamp: new Date() },
      { role: 'assistant', content: response.message, timestamp: new Date() }
    );

    if (history.length > 20) history.splice(0, history.length - 20);
    conversations.set(sessionId, history);

    res.json({
      message: response.message,
      products: response.products || [],
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
});

router.get('/history/:sessionId', (req, res) => {
  const history = conversations.get(req.params.sessionId) || [];
  res.json({ history });
});

router.delete('/history/:sessionId', (req, res) => {
  conversations.delete(req.params.sessionId);
  res.json({ message: 'History cleared' });
});

export default router;
