import { ordersDB, paymentsDB } from '../database/db.js';
import { generateOrderNumber } from '../utils/orderNumberGenerator.js';
import {
  validateName,
  validateEthiopianPhone,
  validateAddress,
  validateOrderItems,
  validatePaymentMethod,
  calculateOrderTotals
} from '../utils/validators.js';
import { products } from '../data/products.js';

/**
 * Create a new order (Guest Checkout)
 */
export async function createOrder(orderData) {
  try {
    // Validate customer name
    const nameValidation = validateName(orderData.customerName);
    if (!nameValidation.valid) {
      return { success: false, error: nameValidation.message };
    }

    // Validate phone number
    const phoneValidation = validateEthiopianPhone(orderData.customerPhone);
    if (!phoneValidation.valid) {
      return { success: false, error: phoneValidation.message };
    }

    // Validate delivery address
    const addressValidation = validateAddress(orderData.deliveryAddress);
    if (!addressValidation.valid) {
      return { success: false, error: addressValidation.message };
    }

    // Validate and process order items
    const itemsValidation = validateOrderItems(orderData.items, products);
    if (!itemsValidation.valid) {
      return { success: false, error: itemsValidation.message };
    }

    // Validate payment method
    const paymentValidation = validatePaymentMethod(orderData.paymentMethod);
    if (!paymentValidation.valid) {
      return { success: false, error: paymentValidation.message };
    }

    // Calculate totals
    const { subtotal, deliveryFee, total } = calculateOrderTotals(
      itemsValidation.items,
      orderData.deliveryFee || 500
    );

    // Generate unique order reference
    const orderReference = generateOrderNumber();

    // Create order object
    const order = {
      orderReference,
      
      // Guest customer info
      customerName: nameValidation.normalized,
      customerPhone: phoneValidation.normalized,
      customerEmail: orderData.customerEmail?.trim() || '',
      
      // Delivery address
      deliveryAddress: addressValidation.normalized,
      
      // Order items (with product snapshots)
      items: itemsValidation.items,
      
      // Totals
      subtotal,
      deliveryFee,
      total,
      
      // Payment
      paymentMethod: orderData.paymentMethod,
      paymentStatus: 'UNPAID', // UNPAID, PENDING, PAID, FAILED
      
      // Order status
      orderStatus: 'PENDING', // PENDING, CONFIRMED, PROCESSING, SHIPPED, DELIVERED, CANCELLED
      
      // Status history
      statusHistory: [
        {
          status: 'PENDING',
          timestamp: new Date().toISOString(),
          note: 'Order placed'
        }
      ],
      
      // Additional
      notes: '',
      cancelReason: ''
    };

    // Save order to database
    const savedOrder = ordersDB.insert(order);

    // If bank transfer, create pending payment record
    if (orderData.paymentMethod === 'BANK_TRANSFER' && orderData.paymentInfo) {
      const payment = {
        orderId: savedOrder.id,
        orderReference: savedOrder.orderReference,
        paymentMethod: 'BANK_TRANSFER',
        amount: total,
        transactionReference: orderData.paymentInfo.transactionReference || '',
        receiptUrl: orderData.paymentInfo.receiptUrl || '',
        bankName: orderData.paymentInfo.bankName || '',
        paymentStatus: 'PENDING',
        verifiedBy: null,
        verifiedAt: null,
        verificationNote: '',
        rejectionReason: ''
      };
      
      paymentsDB.insert(payment);
      
      // Update order payment status
      ordersDB.update(savedOrder.id, { paymentStatus: 'PENDING' });
      savedOrder.paymentStatus = 'PENDING';
    }

    return {
      success: true,
      order: savedOrder
    };

  } catch (error) {
    console.error('Error creating order:', error);
    return {
      success: false,
      error: 'Failed to create order. Please try again.'
    };
  }
}

/**
 * Track order by reference and phone number
 */
export async function trackOrder(orderReference, phoneNumber) {
  try {
    // Validate inputs
    if (!orderReference || !phoneNumber) {
      return { success: false, error: 'Order reference and phone number are required' };
    }

    // Normalize phone
    const phoneValidation = validateEthiopianPhone(phoneNumber);
    if (!phoneValidation.valid) {
      return { success: false, error: phoneValidation.message };
    }

    // Find order
    const order = ordersDB.findOne({ orderReference });
    
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    // Verify phone number matches
    if (order.customerPhone !== phoneValidation.normalized) {
      return { success: false, error: 'Order not found' }; // Don't reveal why for security
    }

    // Get payment info if exists
    const payment = paymentsDB.findOne({ orderId: order.id });

    return {
      success: true,
      order: {
        ...order,
        payment: payment || null
      }
    };

  } catch (error) {
    console.error('Error tracking order:', error);
    return {
      success: false,
      error: 'Failed to track order. Please try again.'
    };
  }
}

/**
 * Get all orders (Admin)
 */
export async function getAllOrders(filters = {}) {
  try {
    let orders = ordersDB.findAll();

    // Apply filters
    if (filters.orderStatus) {
      orders = orders.filter(o => o.orderStatus === filters.orderStatus);
    }

    if (filters.paymentStatus) {
      orders = orders.filter(o => o.paymentStatus === filters.paymentStatus);
    }

    if (filters.paymentMethod) {
      orders = orders.filter(o => o.paymentMethod === filters.paymentMethod);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      orders = orders.filter(o =>
        o.orderReference.toLowerCase().includes(search) ||
        o.customerName.toLowerCase().includes(search) ||
        o.customerPhone.includes(search)
      );
    }

    // Sort by creation date (newest first)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return {
      success: true,
      orders
    };

  } catch (error) {
    console.error('Error getting orders:', error);
    return {
      success: false,
      error: 'Failed to retrieve orders'
    };
  }
}

/**
 * Get single order by reference (Admin)
 */
export async function getOrderByReference(orderReference) {
  try {
    const order = ordersDB.findOne({ orderReference });
    
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    // Get payment info
    const payment = paymentsDB.findOne({ orderId: order.id });

    return {
      success: true,
      order: {
        ...order,
        payment: payment || null
      }
    };

  } catch (error) {
    console.error('Error getting order:', error);
    return {
      success: false,
      error: 'Failed to retrieve order'
    };
  }
}

/**
 * Update order status (Admin)
 */
export async function updateOrderStatus(orderReference, newStatus, note = '') {
  try {
    const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    
    if (!validStatuses.includes(newStatus)) {
      return { success: false, error: 'Invalid order status' };
    }

    const order = ordersDB.findOne({ orderReference });
    
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    // Add to status history
    const statusHistory = [...order.statusHistory, {
      status: newStatus,
      timestamp: new Date().toISOString(),
      note: note || `Status changed to ${newStatus}`
    }];

    // Update order
    const updated = ordersDB.update(order.id, {
      orderStatus: newStatus,
      statusHistory,
      notes: note ? order.notes + '\n' + note : order.notes
    });

    return {
      success: true,
      order: updated
    };

  } catch (error) {
    console.error('Error updating order status:', error);
    return {
      success: false,
      error: 'Failed to update order status'
    };
  }
}

/**
 * Update payment status (Admin)
 */
export async function updatePaymentStatus(orderReference, paymentStatus, verificationNote = '') {
  try {
    const validStatuses = ['UNPAID', 'PENDING', 'PAID', 'FAILED'];
    
    if (!validStatuses.includes(paymentStatus)) {
      return { success: false, error: 'Invalid payment status' };
    }

    const order = ordersDB.findOne({ orderReference });
    
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    // Update order payment status
    ordersDB.update(order.id, { paymentStatus });

    // Update payment record if exists
    const payment = paymentsDB.findOne({ orderId: order.id });
    if (payment) {
      paymentsDB.update(payment.id, {
        paymentStatus,
        verifiedBy: 'admin',
        verifiedAt: new Date().toISOString(),
        verificationNote
      });
    }

    return {
      success: true,
      order: ordersDB.findById(order.id)
    };

  } catch (error) {
    console.error('Error updating payment status:', error);
    return {
      success: false,
      error: 'Failed to update payment status'
    };
  }
}

/**
 * Get dashboard statistics (Admin)
 */
export async function getDashboardStats() {
  try {
    const orders = ordersDB.findAll();
    const payments = paymentsDB.findAll();

    // Order statistics
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.orderStatus === 'PENDING').length;
    const confirmedOrders = orders.filter(o => o.orderStatus === 'CONFIRMED').length;
    const processingOrders = orders.filter(o => o.orderStatus === 'PROCESSING').length;
    const shippedOrders = orders.filter(o => o.orderStatus === 'SHIPPED').length;
    const deliveredOrders = orders.filter(o => o.orderStatus === 'DELIVERED').length;
    const cancelledOrders = orders.filter(o => o.orderStatus === 'CANCELLED').length;

    // Payment statistics (only count PAID orders for revenue)
    const paidOrders = orders.filter(o => o.paymentStatus === 'PAID');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
    
    const unpaidOrders = orders.filter(o => o.paymentStatus === 'UNPAID').length;
    const pendingPayments = orders.filter(o => o.paymentStatus === 'PENDING').length;

    // Recent orders (last 10)
    const recentOrders = orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    return {
      success: true,
      stats: {
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          confirmed: confirmedOrders,
          processing: processingOrders,
          shipped: shippedOrders,
          delivered: deliveredOrders,
          cancelled: cancelledOrders
        },
        payments: {
          totalRevenue,
          paid: paidOrders.length,
          unpaid: unpaidOrders,
          pending: pendingPayments
        },
        recentOrders
      }
    };

  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    return {
      success: false,
      error: 'Failed to retrieve statistics'
    };
  }
}
