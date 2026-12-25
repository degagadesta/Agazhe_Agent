/**
 * Checkout Function Declarations and Handlers for Gemini AI
 * Enables the AI to guide customers through conversational checkout
 * 
 * Only COD is active. The AI collects info one question at a time,
 * then triggers form auto-fill on the frontend.
 */

import { createOrder } from './orderService.js';
import { validateEthiopianPhone, validateName, validateAddress } from '../utils/validators.js';

// In-memory checkout sessions (keyed by sessionId)
// Stores partially-collected checkout data between turns
export const checkoutSessions = new Map();

// ─── Checkout state machine steps ───────────────────────────────────────────
export const CHECKOUT_STEPS = {
  IDLE: 'idle',
  COLLECTING_NAME: 'collecting_name',
  COLLECTING_PHONE: 'collecting_phone',
  COLLECTING_REGION: 'collecting_region',
  COLLECTING_AREA: 'collecting_area',
  COLLECTING_STREET: 'collecting_street',
  COLLECTING_INSTRUCTIONS: 'collecting_instructions',
  SELECTING_PAYMENT: 'selecting_payment',
  REVIEWING: 'reviewing',
  AWAITING_CONFIRMATION: 'awaiting_confirmation',
  SUBMITTING: 'submitting',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export function getCheckoutSession(sessionId) {
  return checkoutSessions.get(sessionId) || null;
}

export function initCheckoutSession(sessionId) {
  const session = {
    step: CHECKOUT_STEPS.COLLECTING_NAME,
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    deliveryAddress: {
      region: 'Addis Ababa',
      area: '',
      street: '',
      instructions: ''
    },
    paymentMethod: 'COD',
    startedAt: new Date().toISOString()
  };
  checkoutSessions.set(sessionId, session);
  return session;
}

export function updateCheckoutSession(sessionId, updates) {
  const session = checkoutSessions.get(sessionId) || {};
  const updated = { ...session, ...updates };
  checkoutSessions.set(sessionId, updated);
  return updated;
}

export function clearCheckoutSession(sessionId) {
  checkoutSessions.delete(sessionId);
}

// ─── Gemini Function Declarations ───────────────────────────────────────────
export const checkoutFunctionDeclarations = [
  {
    name: 'start_checkout',
    description: 'Start the checkout process. Call this when the customer says they want to buy, checkout, place an order, or complete their purchase. Checks if cart has items first.',
    parameters: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          description: 'The current session ID'
        }
      },
      required: ['sessionId']
    }
  },
  {
    name: 'save_customer_info',
    description: 'Save a piece of customer information collected during checkout. Call this after the customer provides their name, phone number, or any part of their delivery address. Save each field as it is provided.',
    parameters: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          description: 'The current session ID'
        },
        field: {
          type: 'string',
          enum: ['customerName', 'customerPhone', 'customerEmail', 'region', 'area', 'street', 'instructions'],
          description: 'Which field to save'
        },
        value: {
          type: 'string',
          description: 'The value provided by the customer'
        }
      },
      required: ['sessionId', 'field', 'value']
    }
  },
  {
    name: 'get_checkout_summary',
    description: 'Get a summary of the current checkout state including collected info and cart items. Use this before asking the customer to confirm their order.',
    parameters: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          description: 'The current session ID'
        }
      },
      required: ['sessionId']
    }
  },
  {
    name: 'confirm_and_place_order',
    description: 'Place the order after the customer has explicitly confirmed. Only call this when the customer clearly says yes, confirms, or agrees to place the order. Never call without explicit confirmation.',
    parameters: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          description: 'The current session ID'
        },
        cartItems: {
          type: 'array',
          description: 'The cart items to order',
          items: {
            type: 'object',
            properties: {
              productId: { type: 'number' },
              quantity: { type: 'number' }
            }
          }
        }
      },
      required: ['sessionId', 'cartItems']
    }
  },
  {
    name: 'cancel_checkout',
    description: 'Cancel the checkout process if the customer wants to stop or go back to shopping. Does not place any order.',
    parameters: {
      type: 'object',
      properties: {
        sessionId: {
          type: 'string',
          description: 'The current session ID'
        }
      },
      required: ['sessionId']
    }
  },
  {
    name: 'track_my_order',
    description: 'Look up an order status using the order reference number and phone number.',
    parameters: {
      type: 'object',
      properties: {
        orderReference: {
          type: 'string',
          description: 'The order reference number (e.g., ORD-20241224-001)'
        },
        phoneNumber: {
          type: 'string',
          description: 'The phone number used when placing the order'
        }
      },
      required: ['orderReference', 'phoneNumber']
    }
  }
];

// ─── Function Handlers ───────────────────────────────────────────────────────
export const checkoutHandlers = {

  start_checkout: ({ sessionId }, cartFromRoute) => {
    const cart = cartFromRoute || { items: [] };

    if (!cart.items || cart.items.length === 0) {
      return {
        success: false,
        canCheckout: false,
        message: 'Cart is empty. Add products before checking out.'
      };
    }

    const session = initCheckoutSession(sessionId);

    const cartSummary = cart.items.map(item =>
      `${item.name} x${item.quantity} — ${(item.price * item.quantity).toLocaleString()} ETB`
    ).join('\n');

    const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = 500;
    const total = subtotal + deliveryFee;

    return {
      success: true,
      canCheckout: true,
      checkoutStarted: true,
      cartSummary,
      itemCount: cart.items.length,
      subtotal,
      deliveryFee,
      total,
      nextStep: 'collecting_name',
      message: `Cart has ${cart.items.length} item(s). Total will be ${total.toLocaleString()} ETB including 500 ETB delivery.`
    };
  },

  save_customer_info: ({ sessionId, field, value }) => {
    const session = checkoutSessions.get(sessionId);
    if (!session) {
      return { success: false, error: 'No active checkout session. Please start checkout first.' };
    }

    // Validate the field
    let validationError = null;

    if (field === 'customerName') {
      const v = validateName(value);
      if (!v.valid) validationError = v.message;
      else {
        updateCheckoutSession(sessionId, { customerName: v.normalized, step: CHECKOUT_STEPS.COLLECTING_PHONE });
        return { success: true, field, savedValue: v.normalized, nextStep: 'collecting_phone' };
      }
    }

    if (field === 'customerPhone') {
      const v = validateEthiopianPhone(value);
      if (!v.valid) validationError = v.message;
      else {
        updateCheckoutSession(sessionId, { customerPhone: v.normalized, step: CHECKOUT_STEPS.COLLECTING_REGION });
        return { success: true, field, savedValue: v.normalized, nextStep: 'collecting_region' };
      }
    }

    if (field === 'region') {
      const validRegions = ['Addis Ababa', 'Dire Dawa', 'Afar', 'Amhara', 'Benishangul-Gumuz',
        'Gambela', 'Harari', 'Oromia', 'Sidama', 'Somali', 'Southern Nations', 'Tigray'];
      const matched = validRegions.find(r => r.toLowerCase() === value.toLowerCase()) || 'Addis Ababa';
      const updated = checkoutSessions.get(sessionId);
      updated.deliveryAddress = { ...updated.deliveryAddress, region: matched };
      updated.step = CHECKOUT_STEPS.COLLECTING_AREA;
      checkoutSessions.set(sessionId, updated);
      return { success: true, field, savedValue: matched, nextStep: 'collecting_area' };
    }

    if (field === 'area') {
      const updated = checkoutSessions.get(sessionId);
      updated.deliveryAddress = { ...updated.deliveryAddress, area: value.trim() };
      updated.step = CHECKOUT_STEPS.COLLECTING_STREET;
      checkoutSessions.set(sessionId, updated);
      return { success: true, field, savedValue: value.trim(), nextStep: 'collecting_street' };
    }

    if (field === 'street') {
      const updated = checkoutSessions.get(sessionId);
      updated.deliveryAddress = { ...updated.deliveryAddress, street: value.trim() };
      updated.step = CHECKOUT_STEPS.AWAITING_CONFIRMATION;
      checkoutSessions.set(sessionId, updated);
      return { success: true, field, savedValue: value.trim(), nextStep: 'reviewing' };
    }

    if (field === 'instructions') {
      const updated = checkoutSessions.get(sessionId);
      updated.deliveryAddress = { ...updated.deliveryAddress, instructions: value.trim() };
      checkoutSessions.set(sessionId, updated);
      return { success: true, field, savedValue: value.trim(), nextStep: 'reviewing' };
    }

    if (field === 'customerEmail') {
      updateCheckoutSession(sessionId, { customerEmail: value.trim() });
      return { success: true, field, savedValue: value.trim() };
    }

    if (validationError) {
      return { success: false, field, error: validationError };
    }

    return { success: false, error: `Unknown field: ${field}` };
  },

  get_checkout_summary: ({ sessionId }, cartFromRoute) => {
    const session = checkoutSessions.get(sessionId);
    const cart = cartFromRoute || { items: [] };

    if (!session) {
      return { success: false, error: 'No active checkout session.' };
    }

    const cartSummary = cart.items.map(item =>
      `${item.name} x${item.quantity} — ${(item.price * item.quantity).toLocaleString()} ETB`
    ).join('\n');

    const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = 500;
    const total = subtotal + deliveryFee;

    const isComplete = session.customerName && session.customerPhone &&
      session.deliveryAddress?.area && session.deliveryAddress?.street;

    return {
      success: true,
      session: {
        customerName: session.customerName || '(not provided)',
        customerPhone: session.customerPhone || '(not provided)',
        deliveryAddress: session.deliveryAddress,
        paymentMethod: 'Cash on Delivery (COD)'
      },
      cart: {
        items: cartSummary,
        itemCount: cart.items.length,
        subtotal,
        deliveryFee,
        total
      },
      isReadyToOrder: isComplete,
      missingFields: [
        !session.customerName && 'full name',
        !session.customerPhone && 'phone number',
        !session.deliveryAddress?.area && 'area/neighborhood',
        !session.deliveryAddress?.street && 'street address'
      ].filter(Boolean)
    };
  },

  confirm_and_place_order: async ({ sessionId, cartItems }, cartFromRoute) => {
    const session = checkoutSessions.get(sessionId);
    if (!session) {
      return { success: false, error: 'No active checkout session.' };
    }

    const cart = cartFromRoute || { items: [] };

    // Build order items from cart
    const items = cart.items.length > 0
      ? cart.items.map(item => ({ productId: item.productId, quantity: item.quantity }))
      : (cartItems || []);

    if (items.length === 0) {
      return { success: false, error: 'Cart is empty.' };
    }

    const orderData = {
      customerName: session.customerName,
      customerPhone: session.customerPhone,
      customerEmail: session.customerEmail || '',
      deliveryAddress: session.deliveryAddress,
      items,
      paymentMethod: 'COD',
      deliveryFee: 500
    };

    const result = await createOrder(orderData);

    if (result.success) {
      // Mark session as completed
      updateCheckoutSession(sessionId, { step: CHECKOUT_STEPS.COMPLETED, orderReference: result.order.orderReference });

      return {
        success: true,
        orderPlaced: true,
        orderReference: result.order.orderReference,
        total: result.order.total,
        customerName: result.order.customerName,
        paymentMethod: 'Cash on Delivery',
        estimatedDelivery: '2-3 business days',
        // Signal frontend to clear cart and show confirmation
        action: 'order_complete',
        order: {
          orderReference: result.order.orderReference,
          total: result.order.total,
          subtotal: result.order.subtotal,
          deliveryFee: result.order.deliveryFee,
          customerName: result.order.customerName,
          customerPhone: result.order.customerPhone,
          deliveryAddress: result.order.deliveryAddress,
          paymentMethod: 'Cash on Delivery',
          paymentStatus: result.order.paymentStatus,
          orderStatus: result.order.orderStatus
        }
      };
    } else {
      return { success: false, error: result.error };
    }
  },

  cancel_checkout: ({ sessionId }) => {
    clearCheckoutSession(sessionId);
    return {
      success: true,
      cancelled: true,
      message: 'Checkout cancelled. Your cart items are still saved.'
    };
  },

  track_my_order: async ({ orderReference, phoneNumber }) => {
    const { trackOrder } = await import('./orderService.js');
    const result = await trackOrder(orderReference, phoneNumber);

    if (!result.success) {
      return { success: false, error: result.error };
    }

    const order = result.order;
    return {
      success: true,
      orderReference: order.orderReference,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      total: order.total,
      itemCount: order.items.length,
      createdAt: order.createdAt,
      lastUpdate: order.statusHistory?.[order.statusHistory.length - 1]
    };
  }
};
