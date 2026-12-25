import React, { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import StatsCards from './StatsCards';
import OrdersTable from './OrdersTable';
import OrderDetailsModal from './OrderDetailsModal';
import { getDashboardStats, getAllOrders, updateOrderStatus, updatePaymentStatus } from '../services/adminApi';

const AdminDashboard = ({ onBack }) => {
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    paymentStatus: '',
    search: ''
  });

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsData, ordersData] = await Promise.all([
        getDashboardStats(),
        getAllOrders()
      ]);
      setStats(statsData);
      setOrders(ordersData);
      setFilteredOrders(ordersData);
      // Close modal after reload so user sees fresh data
      setSelectedOrder(null);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Apply filters to orders
  useEffect(() => {
    let result = [...orders];

    // Status filter
    if (filters.status) {
      result = result.filter(order => order.orderStatus === filters.status);
    }

    // Payment filter
    if (filters.paymentStatus) {
      result = result.filter(order => order.paymentStatus === filters.paymentStatus);
    }

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(order =>
        order.orderReference.toLowerCase().includes(searchLower) ||
        order.customerName.toLowerCase().includes(searchLower) ||
        order.customerPhone.includes(searchLower)
      );
    }

    setFilteredOrders(result);
  }, [filters, orders]);

  const handleStatusFilter = (status) => {
    setFilters(prev => ({ ...prev, status }));
  };

  const handlePaymentFilter = (paymentStatus) => {
    setFilters(prev => ({ ...prev, paymentStatus }));
  };

  const handleSearch = (search) => {
    setFilters(prev => ({ ...prev, search }));
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
  };

  const handleCloseModal = () => {
    setSelectedOrder(null);
  };

  const handleUpdateStatus = async (orderReference, status, note) => {
    try {
      await updateOrderStatus(orderReference, status, note);
      await loadDashboardData();
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  };

  const handleUpdatePayment = async (orderReference, paymentStatus) => {
    try {
      await updatePaymentStatus(orderReference, paymentStatus);
      await loadDashboardData();
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-jiji-green animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="text-gray-600 hover:text-gray-900 p-2 rounded-full hover:bg-gray-100"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600 mt-1">Manage orders and monitor performance</p>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-jiji-green text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Orders Table */}
        <OrdersTable
          orders={filteredOrders}
          onViewOrder={handleViewOrder}
          onStatusFilter={handleStatusFilter}
          onPaymentFilter={handlePaymentFilter}
          onSearch={handleSearch}
        />
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={handleCloseModal}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePayment={handleUpdatePayment}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
