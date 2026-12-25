const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Get dashboard statistics
export const getDashboardStats = async () => {
  const response = await fetch(`${API_BASE_URL}/admin/stats`);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json(); // backend returns stats object directly
};

// Get all orders with optional filters
export const getAllOrders = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status) params.append('orderStatus', filters.status);
  if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
  if (filters.search) params.append('search', filters.search);

  const response = await fetch(`${API_BASE_URL}/admin/orders?${params.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  const data = await response.json();
  return data.orders || [];
};

// Update order status
export const updateOrderStatus = async (orderReference, status, note = '') => {
  const response = await fetch(`${API_BASE_URL}/admin/orders/${orderReference}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, note })
  });
  if (!response.ok) throw new Error('Failed to update order status');
  return response.json();
};

// Update payment status
export const updatePaymentStatus = async (orderReference, paymentStatus) => {
  const response = await fetch(`${API_BASE_URL}/admin/orders/${orderReference}/payment`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentStatus })
  });
  if (!response.ok) throw new Error('Failed to update payment status');
  return response.json();
};
