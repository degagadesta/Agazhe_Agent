import express from 'express';

const router = express.Router();

// Endpoint to provide API key to frontend (secure in production!)
router.get('/key', (req, res) => {
  res.json({ apiKey: process.env.GEMINI_API_KEY });
});

export default router;
