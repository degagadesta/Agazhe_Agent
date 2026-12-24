const API_URL = 'http://localhost:5000/api';

export async function sendChatMessage(message, language = 'en') {
  try {
    const response = await fetch(`${API_URL}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        message,
        language,
        sessionId: 'voice-session-' + Date.now()
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

export async function translateToAmharic(text) {
  try {
    const response = await fetch(`${API_URL}/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        text,
        targetLanguage: 'am' 
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to translate');
    }

    return await response.json();
  } catch (error) {
    console.error('Translation Error:', error);
    return { translation: text }; // Fallback to original
  }
}
