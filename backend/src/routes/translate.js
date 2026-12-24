import express from 'express';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const languageName = targetLanguage === 'am' ? 'Amharic (አማርኛ)' : 'English';
    const prompt = `Translate the following text to ${languageName}. Only provide the translation, nothing else:\n\n${text}`;

    // Use direct REST API call (supports AQ. keys)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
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

    const data = await response.json();
    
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
