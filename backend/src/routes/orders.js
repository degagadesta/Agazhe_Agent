import express from 'express';
import {
  createOrder,
  trackOrder
} from '../services/orderService.js';

const router = express.Router();

/**
 * POST /api/orders
 * Create a new order (Guest Checkout)
 */
router.post('/', async (req, res) => {
  try {
    const result = await createOrder(req.body);
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.status(201).json({
      message: 'Order created successfully',
      order: result.order
    });

  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

/**
 * GET /api/orders/track
 * Track order by reference and phone number
 * Query params: orderRef, phone
 */
router.get('/track', async (req, res) => {
  try {
    const { orderRef, phone } = req.query;

    if (!orderRef || !phone) {
      return res.status(400).json({ 
        error: 'Order reference and phone number are required' 
      });
    }

    const result = await trackOrder(orderRef, phone);
    
    if (!result.success) {
      return res.status(404).json({ error: result.error });
    }

    res.json({
      message: 'Order found',
      order: result.order
    });

  } catch (error) {
    console.error('Order tracking error:', error);
    res.status(500).json({ error: 'Failed to track order' });
  }
});

export default router;
