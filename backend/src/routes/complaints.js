import express from 'express';
import {
  createComplaint,
  getComplaintForCustomer,
  getAllComplaints,
  getComplaintByRef,
  updateComplaintStatus,
  addAdminResponse,
  getComplaintStats
} from '../services/complaintService.js';

const router = express.Router();

// ── Customer: track complaint ─────────────────────────────────────────────────
// GET /api/complaints/track?ref=CMP-xxx&phone=09xxx
router.get('/track', async (req, res) => {
  try {
    const { ref, phone } = req.query;
    if (!ref || !phone) {
      return res.status(400).json({ error: 'ref and phone are required' });
    }
    const result = await getComplaintForCustomer(ref, phone);
    if (!result.success) return res.status(404).json({ error: result.error });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve complaint' });
  }
});

// ── Customer: submit complaint ────────────────────────────────────────────────
// POST /api/complaints
router.post('/', async (req, res) => {
  try {
    const result = await createComplaint(req.body);
    if (!result.success) return res.status(400).json({ error: result.error });
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create complaint' });
  }
});

// ── Admin: get stats ──────────────────────────────────────────────────────────
// GET /api/complaints/admin/stats
router.get('/admin/stats', async (req, res) => {
  try {
    const result = await getComplaintStats();
    res.json(result.stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

// ── Admin: get all complaints ────────────────────────────────────────────────
// GET /api/complaints/admin?status=open&category=...&search=...
router.get('/admin', async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      category: req.query.category,
      search: req.query.search
    };
    const result = await getAllComplaints(filters);
    if (!result.success) return res.status(500).json({ error: result.error });
    res.json({ complaints: result.complaints, count: result.complaints.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve complaints' });
  }
});

// ── Admin: get single complaint ──────────────────────────────────────────────
// GET /api/complaints/admin/:ref
router.get('/admin/:ref', async (req, res) => {
  try {
    const result = await getComplaintByRef(req.params.ref);
    if (!result.success) return res.status(404).json({ error: result.error });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve complaint' });
  }
});

// ── Admin: update status ─────────────────────────────────────────────────────
// PUT /api/complaints/admin/:ref/status
router.put('/admin/:ref/status', async (req, res) => {
  try {
    const { status, note } = req.body;
    if (!status) return res.status(400).json({ error: 'status is required' });
    const result = await updateComplaintStatus(req.params.ref, status, note);
    if (!result.success) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// ── Admin: add response ──────────────────────────────────────────────────────
// POST /api/complaints/admin/:ref/response
router.post('/admin/:ref/response', async (req, res) => {
  try {
    const { responseText, internalNote } = req.body;
    if (!responseText) return res.status(400).json({ error: 'responseText is required' });
    const result = await addAdminResponse(req.params.ref, responseText, internalNote);
    if (!result.success) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add response' });
  }
=======
import { getActiveGeminiKey, isGeminiConfigured } from '../services/geminiKeys.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = express.Router();

// ── In-memory store (persists for the lifetime of the Render service) ──
const complaints = new Map();
let nextId = 1;

// Keywords that mean the AI cannot resolve — escalate to admin
const ESCALATE_KEYWORDS = [
  'refund', 'money back', 'scam', 'fraud', 'broken', 'damaged', 'fake',
  'stolen', 'illegal', 'lawsuit', 'lawyer', 'police', 'speak to human',
  'talk to agent', 'talk to person', 'real person', 'manager', 'supervisor',
  'escalate', 'not satisfied', 'terrible', 'worst', 'unacceptable',
];

function shouldEscalate(text) {
  const lower = text.toLowerCase();
  return ESCALATE_KEYWORDS.some(kw => lower.includes(kw));
}

// Try to answer the complaint with AI
async function aiResolveComplaint(text) {
  if (!isGeminiConfigured()) return null;

  try {
    const genAI = new GoogleGenerativeAI(getActiveGeminiKey());
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.6-flash',
      generationConfig: { temperature: 0.5, maxOutputTokens: 400 },
    });

    const prompt = `You are a customer support agent for Agazhe Agent, an Ethiopian e-commerce platform selling electronics and vehicles.
A customer filed the following complaint:
"${text}"

If you can resolve this complaint with a helpful, specific answer (refund policy, product info, process guidance), reply with RESOLVED: followed by your answer.
If the issue requires human intervention (refund approval, account access, legal matter, damaged goods), reply with ESCALATE: followed by a brief reason why.
Keep the reply under 3 sentences.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch {
    return null;
  }
}

// ── POST /api/complaints — submit a complaint ──
router.post('/', async (req, res) => {
  try {
    const { message, category = 'General', sessionId = 'anonymous' } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Decide: escalate immediately on keywords, or try AI first
    let status = 'pending';
    let aiResponse = null;
    let resolvedByAI = false;

    if (!shouldEscalate(message)) {
      const raw = await aiResolveComplaint(message);
      if (raw) {
        if (raw.startsWith('RESOLVED:')) {
          aiResponse = raw.replace('RESOLVED:', '').trim();
          status = 'resolved';
          resolvedByAI = true;
        } else if (raw.startsWith('ESCALATE:')) {
          aiResponse = null; // escalate silently
        } else {
          // AI gave an answer but didn't use the prefix — treat as resolved
          aiResponse = raw;
          status = 'resolved';
          resolvedByAI = true;
        }
      }
    }

    const id = String(nextId++);
    complaints.set(id, {
      id,
      sessionId,
      message,
      category,
      aiResponse,
      adminReply: null,
      status,
      resolvedByAI,
      timestamp: new Date().toISOString(),
    });

    if (resolvedByAI) {
      return res.json({
        id,
        resolved: true,
        message: aiResponse,
      });
    }

    return res.json({
      id,
      resolved: false,
      message: 'Your complaint has been submitted to our support team. We will get back to you as soon as possible.',
    });
  } catch (error) {
    console.error('Complaint error:', error);
    res.status(500).json({ error: 'Failed to submit complaint' });
  }
});

// ── GET /api/complaints — admin: list all ──
router.get('/', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'agazhe-admin-2024')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const list = Array.from(complaints.values()).sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );
  res.json({ complaints: list, total: list.length });
});

// ── PATCH /api/complaints/:id — admin: reply & resolve ──
router.patch('/:id', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'agazhe-admin-2024')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const complaint = complaints.get(req.params.id);
  if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

  const { adminReply, status } = req.body;
  if (adminReply !== undefined) complaint.adminReply = adminReply;
  if (status) complaint.status = status;
  complaint.resolvedAt = new Date().toISOString();

  complaints.set(req.params.id, complaint);
  res.json({ complaint });
});

// ── DELETE /api/complaints/:id — admin: delete ──
router.delete('/:id', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'agazhe-admin-2024')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  if (!complaints.has(req.params.id)) {
    return res.status(404).json({ error: 'Complaint not found' });
  }
  complaints.delete(req.params.id);
  res.json({ success: true });
});

export default router;
