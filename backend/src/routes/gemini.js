import express from 'express';
import { getActiveGeminiKey } from '../services/geminiKeys.js';

const router = express.Router();

// Endpoint to provide the currently active API key to the frontend voice assistant.
// The next reconnect after a rotation automatically picks up the new key.
router.get('/key', (req, res) => {
  res.json({ apiKey: getActiveGeminiKey() });
});

export default router;
