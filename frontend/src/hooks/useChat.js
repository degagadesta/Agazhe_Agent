import { useState, useCallback } from 'react';
import api from '../services/api';

export const useChat = (sessionId) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (message) => {
    if (!message.trim()) return null;

    setIsLoading(true);
    setError(null);

    const userMsg = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);

    try {
      const response = await api.sendMessage(message, sessionId);

      const aiMsg = {
        role: 'assistant',
        content: response.message,
        timestamp: new Date(response.timestamp),
        products: response.products || [],
      };

      setMessages(prev => [...prev, aiMsg]);
      return response;
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: 'Sorry, I\'m having trouble connecting. Please try again.',
        timestamp: new Date(),
        isError: true,
      };

      setMessages(prev => [...prev, errorMsg]);
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
  };
};

export default useChat;
