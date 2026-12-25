/**
 * Complaint Service
 * Handles creation, retrieval, escalation, and admin responses for complaints.
 */

import { complaintsDB } from '../database/db.js';
import { ordersDB } from '../database/db.js';
import { validateEthiopianPhone } from '../utils/validators.js';

// ── Reference generator ──────────────────────────────────────────────────────
function generateComplaintRef() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const existing = complaintsDB.findAll();
  const todayPrefix = `CMP-${date}-`;
  const todayCount = existing.filter(c => c.complaintReference.startsWith(todayPrefix)).length;
  const seq = String(todayCount + 1).padStart(3, '0');
  return `${todayPrefix}${seq}`;
}

// ── Complaint categories ─────────────────────────────────────────────────────
export const COMPLAINT_CATEGORIES = [
  'DELIVERY_PROBLEM',
  'MISSING_ORDER',
  'DAMAGED_PRODUCT',
  'INCORRECT_PRODUCT',
  'PAYMENT_PROBLEM',
  'REFUND_REQUEST',
  'PRODUCT_QUALITY',
  'OTHER'
];

export const COMPLAINT_STATUSES = {
  OPEN: 'open',
  IN_REVIEW: 'in_review',
  WAITING_FOR_CUSTOMER: 'waiting_for_customer',
  RESOLVED: 'resolved',
  CLOSED: 'closed'
};

// ── Create complaint ─────────────────────────────────────────────────────────
export async function createComplaint(data) {
  try {
    const {
      customerName,
      customerPhone,
      orderReference,
      category,
      complaintText,
      conversationHistory,
      aiAttemptedResolution,
      escalationReason
    } = data;

    // Validate phone
    const phoneValidation = validateEthiopianPhone(customerPhone);
    if (!phoneValidation.valid) {
      return { success: false, error: phoneValidation.message };
    }

    // Check for duplicate: same phone + same order + open complaint
    const existing = complaintsDB.findAll().find(c =>
      c.customerPhone === phoneValidation.normalized &&
      c.orderReference === (orderReference || '') &&
      ['open', 'in_review'].includes(c.status)
    );
    if (existing) {
      return {
        success: true,
        duplicate: true,
        complaint: existing,
        message: 'An open complaint already exists for this order.'
      };
    }

    // Verify order if reference provided
    let orderSnapshot = null;
    if (orderReference) {
      const order = ordersDB.findOne({ orderReference });
      if (order && order.customerPhone === phoneValidation.normalized) {
        orderSnapshot = {
          orderReference: order.orderReference,
          orderStatus: order.orderStatus,
          paymentStatus: order.paymentStatus,
          total: order.total,
          createdAt: order.createdAt
        };
      }
    }

    const complaint = complaintsDB.insert({
      complaintReference: generateComplaintRef(),
      customerName: customerName?.trim() || '',
      customerPhone: phoneValidation.normalized,
      orderReference: orderReference || '',
      category: category || 'OTHER',
      complaintText,
      conversationHistory: conversationHistory || [],
      aiAttemptedResolution: aiAttemptedResolution || '',
      escalationReason: escalationReason || '',
      orderSnapshot,
      status: COMPLAINT_STATUSES.OPEN,
      statusHistory: [{
        status: COMPLAINT_STATUSES.OPEN,
        timestamp: new Date().toISOString(),
        note: 'Complaint submitted'
      }],
      adminResponses: [],
      internalNotes: '',
      resolvedAt: null
    });

    return { success: true, complaint };
  } catch (error) {
    console.error('Error creating complaint:', error);
    return { success: false, error: 'Failed to create complaint.' };
  }
}

// ── Get complaint by reference + phone (customer access) ────────────────────
export async function getComplaintForCustomer(complaintReference, phoneNumber) {
  try {
    const phoneValidation = validateEthiopianPhone(phoneNumber);
    if (!phoneValidation.valid) {
      return { success: false, error: 'Invalid phone number.' };
    }

    const complaint = complaintsDB.findOne({ complaintReference });
    if (!complaint) {
      return { success: false, error: 'Complaint not found.' };
    }

    if (complaint.customerPhone !== phoneValidation.normalized) {
      return { success: false, error: 'Complaint not found.' }; // Don't reveal why
    }

    // Return safe subset — no internal notes
    return {
      success: true,
      complaint: {
        complaintReference: complaint.complaintReference,
        category: complaint.category,
        complaintText: complaint.complaintText,
        status: complaint.status,
        statusHistory: complaint.statusHistory,
        adminResponses: complaint.adminResponses,
        createdAt: complaint.createdAt,
        updatedAt: complaint.updatedAt,
        orderReference: complaint.orderReference
      }
    };
  } catch (error) {
    return { success: false, error: 'Failed to retrieve complaint.' };
  }
}

// ── Admin: get all complaints ────────────────────────────────────────────────
export async function getAllComplaints(filters = {}) {
  try {
    let complaints = complaintsDB.findAll();

    if (filters.status) {
      complaints = complaints.filter(c => c.status === filters.status);
    }
    if (filters.category) {
      complaints = complaints.filter(c => c.category === filters.category);
    }
    if (filters.search) {
      const s = filters.search.toLowerCase();
      complaints = complaints.filter(c =>
        c.complaintReference.toLowerCase().includes(s) ||
        c.customerPhone.includes(s) ||
        c.customerName.toLowerCase().includes(s)
      );
    }

    complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { success: true, complaints };
  } catch (error) {
    return { success: false, error: 'Failed to retrieve complaints.' };
  }
}

// ── Admin: get single complaint ──────────────────────────────────────────────
export async function getComplaintByRef(complaintReference) {
  try {
    const complaint = complaintsDB.findOne({ complaintReference });
    if (!complaint) return { success: false, error: 'Complaint not found.' };
    return { success: true, complaint };
  } catch (error) {
    return { success: false, error: 'Failed to retrieve complaint.' };
  }
}

// ── Admin: update status ─────────────────────────────────────────────────────
export async function updateComplaintStatus(complaintReference, status, note) {
  try {
    const complaint = complaintsDB.findOne({ complaintReference });
    if (!complaint) return { success: false, error: 'Complaint not found.' };

    if (!Object.values(COMPLAINT_STATUSES).includes(status)) {
      return { success: false, error: 'Invalid status.' };
    }

    const statusHistory = [...complaint.statusHistory, {
      status,
      timestamp: new Date().toISOString(),
      note: note || `Status changed to ${status}`
    }];

    const updated = complaintsDB.update(complaint.id, {
      status,
      statusHistory,
      resolvedAt: status === COMPLAINT_STATUSES.RESOLVED ? new Date().toISOString() : complaint.resolvedAt
    });

    return { success: true, complaint: updated };
  } catch (error) {
    return { success: false, error: 'Failed to update status.' };
  }
}

// ── Admin: add response ──────────────────────────────────────────────────────
export async function addAdminResponse(complaintReference, responseText, adminNote) {
  try {
    const complaint = complaintsDB.findOne({ complaintReference });
    if (!complaint) return { success: false, error: 'Complaint not found.' };

    const adminResponses = [...complaint.adminResponses, {
      text: responseText,
      timestamp: new Date().toISOString(),
      respondedBy: 'admin'
    }];

    const updates = { adminResponses };
    if (adminNote) updates.internalNotes = complaint.internalNotes
      ? `${complaint.internalNotes}\n---\n${adminNote}`
      : adminNote;

    // Auto-advance status if still open
    if (complaint.status === COMPLAINT_STATUSES.OPEN) {
      updates.status = COMPLAINT_STATUSES.IN_REVIEW;
      updates.statusHistory = [...complaint.statusHistory, {
        status: COMPLAINT_STATUSES.IN_REVIEW,
        timestamp: new Date().toISOString(),
        note: 'Admin responded'
      }];
    }

    const updated = complaintsDB.update(complaint.id, updates);
    return { success: true, complaint: updated };
  } catch (error) {
    return { success: false, error: 'Failed to add response.' };
  }
}

// ── Complaint stats for admin dashboard ─────────────────────────────────────
export async function getComplaintStats() {
  try {
    const all = complaintsDB.findAll();
    return {
      success: true,
      stats: {
        total: all.length,
        open: all.filter(c => c.status === 'open').length,
        inReview: all.filter(c => c.status === 'in_review').length,
        waitingForCustomer: all.filter(c => c.status === 'waiting_for_customer').length,
        resolved: all.filter(c => c.status === 'resolved').length,
        closed: all.filter(c => c.status === 'closed').length
      }
    };
  } catch (error) {
    return { success: false, error: 'Failed to get stats.' };
  }
}
