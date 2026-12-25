import express from 'express';
import { getActiveGeminiKey, isQuotaError, rotateGeminiKey } from '../services/geminiKeys.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const languageName = targetLanguage === 'am' ? 'Amharic (አማርኛ)' : 'English';
    const prompt = `Translate the following text to ${languageName}. Only provide the translation, nothing else:\n\n${text}`;

    // Use direct REST API call with the active (rotated) key
    const callTranslate = (apiKey) => fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    let response = await callTranslate(getActiveGeminiKey());
    let data = await response.json();

    // Quota exhausted on this key: rotate once and retry
    if (!response.ok && isQuotaError(new Error(data.error?.message || '')) && rotateGeminiKey('translate quota error')) {
      response = await callTranslate(getActiveGeminiKey());
      data = await response.json();
    }

    if (!response.ok) {
      throw new Error(data.error?.message || 'Translation request failed');
    }

    const translation = data.candidates?.[0]?.content?.parts?.[0]?.text || text;

    res.json({
      translation: translation.trim(),
      originalText: text,
      targetLanguage
    });

  } catch (error) {
    console.error('Translation Error:', error);
    res.status(500).json({
      error: 'Translation failed',
      translation: req.body.text // Fallback to original text
    });
  }
});

export default router;
