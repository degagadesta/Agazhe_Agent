import express from 'express';
import {
  getAllOrders,
  getOrderByReference,
  updateOrderStatus,
  updatePaymentStatus,
  getDashboardStats
} from '../services/orderService.js';

const router = express.Router();

/**
 * NOTE: Admin authentication deferred until regulatory approval
 * These routes are currently accessible without authentication
 * Add authentication middleware when approved
 */

/**
 * GET /api/admin/stats
 * Get dashboard statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const result = await getDashboardStats();
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }

    res.json(result.stats);

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to retrieve statistics' });
  }
});

/**
 * GET /api/admin/orders
 * Get all orders with optional filters
 * Query params: orderStatus, paymentStatus, paymentMethod, search
 */
router.get('/orders', async (req, res) => {
  try {
    const filters = {
      orderStatus: req.query.orderStatus,
      paymentStatus: req.query.paymentStatus,
      paymentMethod: req.query.paymentMethod,
      search: req.query.search
    };

    const result = await getAllOrders(filters);
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }

    res.json({
      message: 'Orders retrieved successfully',
      orders: result.orders,
      count: result.orders.length
    });

  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

/**
 * GET /api/admin/orders/:orderRef
 * Get single order by reference
 */
router.get('/orders/:orderRef', async (req, res) => {
  try {
    const { orderRef } = req.params;
    const result = await getOrderByReference(orderRef);
    
    if (!result.success) {
      return res.status(404).json({ error: result.error });
    }

    res.json({
      message: 'Order retrieved successfully',
      order: result.order
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
});

/**
 * PUT /api/admin/orders/:orderRef/status
 * Update order status
 */
router.put('/orders/:orderRef/status', async (req, res) => {
  try {
    const { orderRef } = req.params;
    const { status, note } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const result = await updateOrderStatus(orderRef, status, note);
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      message: 'Order status updated successfully',
      order: result.order
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

/**
 * PUT /api/admin/orders/:orderRef/payment
 * Update payment status (verify/reject payment)
 */
router.put('/orders/:orderRef/payment', async (req, res) => {
  try {
    const { orderRef } = req.params;
    const { paymentStatus, note } = req.body;

    if (!paymentStatus) {
      return res.status(400).json({ error: 'Payment status is required' });
    }

    const result = await updatePaymentStatus(orderRef, paymentStatus, note);
    
    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      message: 'Payment status updated successfully',
      order: result.order
    });

  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ error: 'Failed to update payment status' });
  }
});

export default router;
