import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export const useCart = (sessionId) => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadCart = async () => {
      try {
        const data = await api.getCart(sessionId);
        setCart(data.cart || { items: [], total: 0 });
      } catch (err) {
        console.error('Failed to load cart:', err);
        setCart({ items: [], total: 0 });
      }
    };
    
    loadCart();
  }, [sessionId]);

  const addToCart = useCallback(async (productId, quantity = 1) => {
    if (isLoading) return false;

    setIsLoading(true);
    setError(null);

    try {
      const data = await api.addToCart(sessionId, productId, quantity);
      setCart(data.cart);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, isLoading]);

  const removeFromCart = useCallback(async (productId) => {
    if (isLoading) return false;

    setIsLoading(true);
    setError(null);

    try {
      const data = await api.removeFromCart(sessionId, productId);
      setCart(data.cart);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [sessionId, isLoading]);

  return {
    cart,
    isLoading,
    error,
    addToCart,
    removeFromCart,
  };
};

export default useCart;
