import express from 'express';
import { getProductById } from '../data/products.js';

const router = express.Router();

// Store carts temporarily (in production, use a database)
const carts = new Map();

// Get cart
router.get('/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const cart = carts.get(sessionId) || { items: [], total: 0 };
  res.json({ cart });
});

// Add item to cart
router.post('/:sessionId/items', (req, res) => {
  const { sessionId } = req.params;
  const { productId, quantity = 1 } = req.body;

  const product = getProductById(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (product.stock < quantity) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  let cart = carts.get(sessionId) || { items: [], total: 0 };

  // Check if product already in cart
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

  // Calculate total
  cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  carts.set(sessionId, cart);
  res.json({ cart });
});

// Remove item from cart
router.delete('/:sessionId/items/:productId', (req, res) => {
  const { sessionId, productId } = req.params;

  let cart = carts.get(sessionId);
  if (!cart) {
    return res.status(404).json({ error: 'Cart not found' });
  }

  cart.items = cart.items.filter(item => item.productId !== parseInt(productId));
  cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  carts.set(sessionId, cart);
  res.json({ cart });
});

// Update item quantity in cart
router.put('/:sessionId/items/:productId', (req, res) => {
  const { sessionId, productId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity < 0) {
    return res.status(400).json({ error: 'Invalid quantity' });
  }

  let cart = carts.get(sessionId);
  if (!cart) {
    return res.status(404).json({ error: 'Cart not found' });
  }

  const item = cart.items.find(item => item.productId === parseInt(productId));
  if (!item) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  // Check product stock
  const product = getProductById(parseInt(productId));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  if (product.stock < quantity) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  // Update quantity
  item.quantity = quantity;

  // Recalculate total
  cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  carts.set(sessionId, cart);
  res.json({ cart });
});

// Clear cart
router.delete('/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  carts.delete(sessionId);
  res.json({ message: 'Cart cleared' });
});

export default router;
