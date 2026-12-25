// API Configuration
// Normalize the configured URL so both "https://host" and "https://host/api" work
function normalizeApiBase(url) {
  const base = String(url).replace(/\/+$/, '');
  return base.endsWith('/api') ? base : `${base}/api`;
}

const API_BASE_URL = normalizeApiBase(import.meta.env.VITE_API_URL || 'http://localhost:5000/api');

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;
const REQUEST_TIMEOUT = 30000;

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// Utility: Sleep function for retries
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Utility: Fetch with timeout
const fetchWithTimeout = async (url, options, timeout = REQUEST_TIMEOUT) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new ApiError('Request timeout', 408);
    }
    throw error;
  }
};

// Generic API request handler with retry logic
const apiRequest = async (endpoint, options = {}, retries = MAX_RETRIES) => {
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, config);

      // Handle non-JSON responses
      const contentType = response.headers.get('content-type');
      const data = contentType?.includes('application/json')
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        throw new ApiError(
          data.error || data.message || 'Request failed',
          response.status,
          data
        );
      }

      return data;
    } catch (error) {
      // Don't retry on client errors (4xx) except 408 (timeout)
      if (error.status >= 400 && error.status < 500 && error.status !== 408) {
        throw error;
      }

      // Last attempt - throw error
      if (attempt === retries) {
        throw error;
      }

      // Exponential backoff
      const delay = RETRY_DELAY * Math.pow(2, attempt);
      console.warn(`Request failed, retrying in ${delay}ms... (${attempt + 1}/${retries})`);
      await sleep(delay);
    }
  }
};

// Chat API
export const chatWithAI = async (message, sessionId) => {
  if (!message || !message.trim()) {
    throw new ApiError('Message is required', 400);
  }

  try {
    const response = await apiRequest('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ message, sessionId }),
    });

    return {
      message: response.message,
      products: response.products || [],
      timestamp: response.timestamp || new Date().toISOString(),
    };
  } catch (error) {
    console.error('Chat API error:', error);

    // Fallback to mock data if backend is unavailable
    if (error.status === undefined || error.status >= 500) {
      console.warn('Backend unavailable, using fallback');
      return getFallbackResponse(message);
    }

    throw error;
  }
};

// Products API
export const getProducts = async () => {
  try {
    const response = await apiRequest('/products');
    return response.products || [];
  } catch (error) {
    console.error('Products API error:', error);
    throw error;
  }
};

export const getProductById = async (id) => {
  try {
    const response = await apiRequest(`/products/${id}`);
    return response.product;
  } catch (error) {
    console.error('Product API error:', error);
    throw error;
  }
};

// Cart API
export const getCart = async (sessionId) => {
  try {
    const response = await apiRequest(`/cart/${sessionId}`);
    return response.cart || { items: [], total: 0 };
  } catch (error) {
    console.error('Get cart error:', error);
    return { items: [], total: 0 };
  }
};

export const addToCart = async (sessionId, productId, quantity = 1) => {
  try {
    const response = await apiRequest(`/cart/${sessionId}/items`, {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
    return response.cart;
  } catch (error) {
    console.error('Add to cart error:', error);
    throw error;
  }
};

export const removeFromCart = async (sessionId, productId) => {
  try {
    const response = await apiRequest(`/cart/${sessionId}/items/${productId}`, {
      method: 'DELETE',
    });
    return response.cart;
  } catch (error) {
    console.error('Remove from cart error:', error);
    throw error;
  }
};

export const clearCart = async (sessionId) => {
  try {
    await apiRequest(`/cart/${sessionId}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    throw error;
  }
};

// Health check
export const checkBackendHealth = async () => {
  try {
    const response = await apiRequest('/health');
    return response.status === 'ok';
  } catch (error) {
    return false;
  }
};

// Fallback response when backend is unavailable
const getFallbackResponse = (message) => {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes('smartphone') || lowerMessage.includes('phone')) {
    return {
      message: "I found some great smartphones for you! However, I'm currently having trouble connecting to the product database. Please try again in a moment for the latest prices and availability.",
      products: [],
      timestamp: new Date().toISOString(),
    };
  }

  return {
    message: "I'm your AI shopping assistant! I can help you find products, compare options, and answer questions. However, I'm currently experiencing connectivity issues. Please try again in a moment.",
    products: [],
    timestamp: new Date().toISOString(),
  };
};

export default {
  chatWithAI,
  getProducts,
  getProductById,
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
  checkBackendHealth,
};
