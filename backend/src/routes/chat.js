import express from 'express';
import { chatWithFunctions, executeCartAction } from '../services/aiEnhanced.js';
import { getProductById } from '../data/products.js';

const router = express.Router();

// Store conversation history temporarily (in production, use a database)
const conversations = new Map();

// Store temporary cart operations (simulated database)
const carts = new Map();

// Cart service for AI function execution
const cartService = {
  async getCart(sessionId) {
    return carts.get(sessionId) || { items: [], total: 0 };
  },

  async addToCart(sessionId, productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) {
      throw new Error('Product not found');
    }

    if (product.stock < quantity) {
      throw new Error(`Insufficient stock. Only ${product.stock} available`);
    }

    let cart = carts.get(sessionId) || { items: [], total: 0 };

    const existingItem = cart.items.find(item => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productId,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image
      });
    }

    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(sessionId, cart);

    return cart;
  }
};

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId, language } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get conversation history
    const history = conversations.get(sessionId) || [];

    // Get AI response with function calling
    const aiResponse = await chatWithFunctions(message, history, sessionId);

    // Execute cart action if present
    let cartResult = null;
    if (aiResponse.cartAction) {
      try {
        cartResult = await executeCartAction(aiResponse.cartAction, sessionId, cartService);
      } catch (error) {
        console.error('Cart action failed:', error);
        // Don't fail the whole request, just log it
      }
    }

    // Add messages to history
    history.push({
      role: 'user',
      content: message,
      timestamp: new Date()
    });

    history.push({
      role: 'assistant',
      content: aiResponse.message,
      timestamp: new Date(),
      products: aiResponse.products || [],
      language: aiResponse.language
    });

    // Store updated history (keep last 20 messages)
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }
    conversations.set(sessionId, history);

    res.json({
      message: aiResponse.message,
      products: aiResponse.products || [],
      language: aiResponse.language,
      cart: cartResult,
      functionCalls: aiResponse.functionCalls, // For debugging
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
