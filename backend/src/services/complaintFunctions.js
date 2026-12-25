/**
 * Gemini Function Declarations for Complaint Handling
 * Integrated into the existing AI chat and voice assistants.
 */

import { createComplaint, getComplaintForCustomer } from './complaintService.js';
import { trackOrder } from './orderService.js';

// ── Function declarations for Gemini ────────────────────────────────────────
export const complaintFunctionDeclarations = [
  {
    name: 'check_order_status',
    description: 'Retrieve the current status of a customer order using order reference and phone number. Use this for ANY order-related question before deciding if a complaint is needed.',
    parameters: {
      type: 'object',
      properties: {
        orderReference: { type: 'string', description: 'Order reference number e.g. ORD-20261225-001' },
        phoneNumber: { type: 'string', description: 'Customer phone number used when placing the order' }
      },
      required: ['orderReference', 'phoneNumber']
    }
  },
  {
    name: 'submit_complaint',
    description: 'Submit a complaint ticket when the AI cannot resolve the issue or the customer explicitly requests human assistance. Always collect customerName, customerPhone, and complaintText before calling this.',
    parameters: {
      type: 'object',
      properties: {
        customerName: { type: 'string', description: 'Customer full name' },
        customerPhone: { type: 'string', description: 'Customer phone number' },
        orderReference: { type: 'string', description: 'Related order reference if applicable' },
        category: {
          type: 'string',
          enum: ['DELIVERY_PROBLEM', 'MISSING_ORDER', 'DAMAGED_PRODUCT', 'INCORRECT_PRODUCT', 'PAYMENT_PROBLEM', 'REFUND_REQUEST', 'PRODUCT_QUALITY', 'OTHER'],
          description: 'Category that best describes the complaint'
        },
        complaintText: { type: 'string', description: 'Full description of the complaint in the customer\'s words' },
        escalationReason: { type: 'string', description: 'Why AI cannot resolve this — brief internal note' }
      },
      required: ['customerPhone', 'complaintText', 'category']
    }
  },
  {
    name: 'check_complaint_status',
    description: 'Check the status of a previously submitted complaint using complaint reference and phone number.',
    parameters: {
      type: 'object',
      properties: {
        complaintReference: { type: 'string', description: 'Complaint reference number e.g. CMP-20261225-001' },
        phoneNumber: { type: 'string', description: 'Phone number associated with the complaint' }
      },
      required: ['complaintReference', 'phoneNumber']
    }
  }
];

// ── Handlers ─────────────────────────────────────────────────────────────────
export const complaintHandlers = {

  check_order_status: async ({ orderReference, phoneNumber }) => {
    const result = await trackOrder(orderReference, phoneNumber);
    if (!result.success) {
      return { success: false, error: result.error };
    }
    const o = result.order;
    return {
      success: true,
      orderReference: o.orderReference,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      total: o.total,
      deliveryAddress: o.deliveryAddress,
      items: o.items?.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
      createdAt: o.createdAt,
      lastStatusUpdate: o.statusHistory?.[o.statusHistory.length - 1]
    };
  },

  submit_complaint: async ({ customerName, customerPhone, orderReference, category, complaintText, escalationReason }) => {
    const result = await createComplaint({
      customerName,
      customerPhone,
      orderReference,
      category,
      complaintText,
      escalationReason: escalationReason || 'AI could not resolve the issue.'
    });

    if (!result.success) {
      return { success: false, error: result.error };
    }

    if (result.duplicate) {
      return {
        success: true,
        duplicate: true,
        complaintReference: result.complaint.complaintReference,
        status: result.complaint.status,
        message: 'You already have an open complaint for this issue.'
      };
    }

    return {
      success: true,
      complaintReference: result.complaint.complaintReference,
      status: result.complaint.status,
      message: `Complaint submitted. Reference: ${result.complaint.complaintReference}`
    };
  },

  check_complaint_status: async ({ complaintReference, phoneNumber }) => {
    const result = await getComplaintForCustomer(complaintReference, phoneNumber);
    if (!result.success) {
      return { success: false, error: result.error };
    }

    const c = result.complaint;
    const latestAdminResponse = c.adminResponses?.length > 0
      ? c.adminResponses[c.adminResponses.length - 1]
      : null;

    return {
      success: true,
      complaintReference: c.complaintReference,
      status: c.status,
      category: c.category,
      createdAt: c.createdAt,
      latestAdminResponse: latestAdminResponse
        ? { text: latestAdminResponse.text, date: latestAdminResponse.timestamp }
        : null,
      hasResponse: !!latestAdminResponse,
      message: latestAdminResponse
        ? `Admin responded: ${latestAdminResponse.text}`
        : 'Your complaint is still being reviewed. No response yet.'
    };
  }
};
