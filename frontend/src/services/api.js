const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TIMEOUT = 30000;
const MAX_RETRIES = 2;

class APIClient {
  constructor() {
    this.baseURL = API_BASE;
  }

  async request(endpoint, options = {}, retries = MAX_RETRIES) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
    };

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      
      if (retries > 0 && error.name !== 'AbortError') {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return this.request(endpoint, options, retries - 1);
      }

      throw error;
    }
  }

  // Chat
  async sendMessage(message, sessionId) {
    return this.request('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ message, sessionId }),
    });
  }

  // Products
  async getProducts() {
    return this.request('/products');
  }

  async getProduct(id) {
    return this.request(`/products/${id}`);
  }

  // Cart
  async getCart(sessionId) {
    return this.request(`/cart/${sessionId}`);
  }

  async addToCart(sessionId, productId, quantity) {
    return this.request(`/cart/${sessionId}/items`, {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  async removeFromCart(sessionId, productId) {
    return this.request(`/cart/${sessionId}/items/${productId}`, {
      method: 'DELETE',
    });
  }

  async health() {
    return this.request('/health');
  }
}

export const api = new APIClient();
export default api;
