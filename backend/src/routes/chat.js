import express from 'express';
import { chatWithFunctions, executeCartAction } from '../services/aiEnhanced.js';
import { getProductById } from '../data/products.js';
import { checkoutSessions, checkoutHandlers, getCheckoutSession } from '../services/checkoutFunctions.js';

const router = express.Router();

// In-memory conversation history (keyed by sessionId, up to 20 messages)
const conversations = new Map();

// In-memory cart (keyed by sessionId)
const carts = new Map();

// Cart service for AI function execution
const cartService = {
  async getCart(sessionId) {
    return carts.get(sessionId) || { items: [], total: 0 };
  },

  async addToCart(sessionId, productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) throw new Error('Product not found');
    if (product.stock < quantity) throw new Error(`Insufficient stock. Only ${product.stock} available`);

    let cart = carts.get(sessionId) || { items: [], total: 0 };

    const existing = cart.items.find(item => item.productId === productId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({ productId, name: product.name, price: product.price, quantity, image: product.image });
    }

    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(sessionId, cart);
    return cart;
  },

  async removeFromCart(sessionId, productId) {
    let cart = carts.get(sessionId) || { items: [], total: 0 };
    cart.items = cart.items.filter(item => item.productId !== productId);
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(sessionId, cart);
    return cart;
  },

  async updateQuantity(sessionId, productId, quantity) {
    let cart = carts.get(sessionId) || { items: [], total: 0 };
    const item = cart.items.find(i => i.productId === productId);
    if (item) item.quantity = quantity;
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    carts.set(sessionId, cart);
    return cart;
  },

  async clearCart(sessionId) {
    carts.set(sessionId, { items: [], total: 0 });
    return { items: [], total: 0 };
  }
};

// Execute checkout function called by the AI
async function executeCheckoutFunction(functionName, args, sessionId) {
  const handler = checkoutHandlers[functionName];
  if (!handler) return null;

  const cart = await cartService.getCart(sessionId);
  const result = await handler(args, cart);

  // If order was placed successfully, clear the backend cart
  if (result?.action === 'order_complete') {
    await cartService.clearCart(sessionId);
  }

  return result;
}

router.post('/message', async (req, res) => {
  try {
    const { message, sessionId, language, cart: frontendCart } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Sync frontend cart into backend cart (source of truth for checkout)
    if (frontendCart && frontendCart.items && frontendCart.items.length > 0) {
      carts.set(sessionId, frontendCart);
    }

    // Handle internal commands from voice assistant
    if (message.startsWith('__save_field__')) {
      // Format: "__save_field__ field=value"
      const payload = message.replace('__save_field__ ', '');
      const eqIdx = payload.indexOf('=');
      const field = payload.substring(0, eqIdx);
      const value = payload.substring(eqIdx + 1);
      const cart = await cartService.getCart(sessionId);
      const result = checkoutHandlers.save_customer_info({ sessionId, field, value }, cart);
      return res.json({ message: `Saved ${field}`, checkoutResult: result, products: [], functionCalls: [] });
    }

    if (message === '__confirm_order__') {
      const cart = await cartService.getCart(sessionId);
      const result = await checkoutHandlers.confirm_and_place_order({ sessionId, cartItems: [] }, cart);
      if (result?.action === 'order_complete') {
        await cartService.clearCart(sessionId);
      }
      return res.json({ message: result.success ? 'Order placed' : result.error, checkoutResult: result, products: [], functionCalls: [] });
    }

    // Get conversation history
    const history = conversations.get(sessionId) || [];

    // Get active checkout session to include in context
    const checkoutSession = getCheckoutSession(sessionId);

    // Get AI response with function calling
    const aiResponse = await chatWithFunctions(message, history, sessionId, checkoutSession);

    // Execute cart action if present (product add/remove)
    let cartResult = null;
    if (aiResponse.cartAction) {
      try {
        cartResult = await executeCartAction(aiResponse.cartAction, sessionId, cartService);
      } catch (error) {
        console.error('Cart action failed:', error);
      }
    }

    // Execute checkout action if present
    let checkoutResult = null;
    if (aiResponse.checkoutAction) {
      try {
        checkoutResult = await executeCheckoutFunction(
          aiResponse.checkoutAction.name,
          aiResponse.checkoutAction.args,
          sessionId
        );
        console.log('✅ Checkout action result:', checkoutResult);
      } catch (error) {
        console.error('Checkout action failed:', error);
      }
    }

    // Update conversation history
    history.push({ role: 'user', content: message, timestamp: new Date() });
    history.push({
      role: 'assistant',
      content: aiResponse.message,
      timestamp: new Date(),
      products: aiResponse.products || [],
      language: aiResponse.language
    });

    if (history.length > 20) history.splice(0, history.length - 20);
    conversations.set(sessionId, history);

    // Get current checkout session state to send to frontend
    const updatedCheckoutSession = getCheckoutSession(sessionId);

    res.json({
      message: aiResponse.message,
      products: aiResponse.products || [],
      language: aiResponse.language,
      cart: cartResult || carts.get(sessionId),
      checkoutSession: updatedCheckoutSession,
      checkoutResult,
      functionCalls: aiResponse.functionCalls,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message', details: error.message });
  }
});

// Get current checkout session for this sessionId
router.get('/checkout/:sessionId', (req, res) => {
  const session = getCheckoutSession(req.params.sessionId);
  res.json({ session: session || null });
});

// Clear checkout session (cancel)
router.delete('/checkout/:sessionId', (req, res) => {
  checkoutSessions.delete(req.params.sessionId);
  res.json({ message: 'Checkout session cleared' });
});

router.get('/history/:sessionId', (req, res) => {
  const history = conversations.get(req.params.sessionId) || [];
  res.json({ history });
});

router.delete('/history/:sessionId', (req, res) => {
  conversations.delete(req.params.sessionId);
  res.json({ message: 'Conversation history cleared' });
});

export default router;
