import express from 'express';
import { chatWithAI } from '../services/aiService.js';

const router = express.Router();

// Store conversation history temporarily (in production, use a database)
const conversations = new Map();

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId, language = 'en' } = req.body;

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

    // Get AI response using direct API call (supports AQ. keys)
    let aiResponse;
    
    const prompt = language === 'am' 
      ? `You are a helpful Ethiopian e-commerce shopping assistant. The user is speaking in Amharic. Respond naturally in Amharic (አማርኛ).\n\nUser: ${message}\n\nProvide a helpful response about shopping, products, navigation, or orders. Be friendly and conversational in Amharic.`
      : `You are a helpful e-commerce shopping assistant. Help the user with shopping, finding products, navigation, or orders.\n\nUser: ${message}\n\nProvide a helpful, friendly response.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'AI request failed');
    }

    const aiMessage = data.candidates?.[0]?.content?.parts?.[0]?.text || 'I am here to help you shop!';
    
    aiResponse = {
      message: aiMessage,
      products: []
    };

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
      products: aiResponse.products || [],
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
