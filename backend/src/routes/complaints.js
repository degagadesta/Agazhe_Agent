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
});

export default router;
