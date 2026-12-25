import React, { useState, useEffect } from 'react';
import { RefreshCw, Package, MessageSquare } from 'lucide-react';
import StatsCards from './StatsCards';
import OrdersTable from './OrdersTable';
import OrderDetailsModal from './OrderDetailsModal';
import ComplaintsTable from './ComplaintsTable';
import ComplaintDetailsModal from './ComplaintDetailsModal';
import {
  getDashboardStats, getAllOrders, updateOrderStatus, updatePaymentStatus,
  getAllComplaints, updateComplaintStatus, addComplaintResponse
} from '../services/adminApi';

const AdminDashboard = ({ onBack }) => {
  const [tab, setTab] = useState('orders'); // 'orders' | 'complaints'
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', paymentStatus: '', search: '' });
  const [complaintFilters, setComplaintFilters] = useState({ status: '', category: '', search: '' });

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsData, ordersData, complaintsData] = await Promise.all([
        getDashboardStats(),
        getAllOrders(),
        getAllComplaints()
      ]);
      setStats(statsData);
      setOrders(ordersData);
      setFilteredOrders(ordersData);
      setComplaints(complaintsData);
      setSelectedOrder(null);
      setSelectedComplaint(null);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadDashboardData(); }, []);

  // Order filters
  useEffect(() => {
    let result = [...orders];
    if (filters.status) result = result.filter(o => o.orderStatus === filters.status);
    if (filters.paymentStatus) result = result.filter(o => o.paymentStatus === filters.paymentStatus);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      result = result.filter(o =>
        o.orderReference.toLowerCase().includes(s) ||
        o.customerName.toLowerCase().includes(s) ||
        o.customerPhone.includes(s)
      );
    }
    setFilteredOrders(result);
  }, [filters, orders]);

  // Complaint filters (client-side)
  const filteredComplaints = (() => {
    let result = [...complaints];
    const f = complaintFilters;
    if (f.status) result = result.filter(c => c.status === f.status);
    if (f.category) result = result.filter(c => c.category === f.category);
    if (f.search) {
      const s = f.search.toLowerCase();
      result = result.filter(c =>
        c.complaintReference.toLowerCase().includes(s) ||
        c.customerPhone.includes(s) ||
        (c.customerName || '').toLowerCase().includes(s)
      );
    }
    return result;
  })();

  const handleUpdateStatus = async (orderReference, status, note) => {
    try {
      await updateOrderStatus(orderReference, status, note);
      await loadDashboardData();
    } catch (error) { throw error; }
  };

  const handleUpdatePayment = async (orderReference, paymentStatus) => {
    try {
      await updatePaymentStatus(orderReference, paymentStatus);
      await loadDashboardData();
    } catch (error) { throw error; }
  };

  const handleComplaintStatus = async (ref, status) => {
    try {
      await updateComplaintStatus(ref, status);
      await loadDashboardData();
    } catch (error) { console.error(error); }
  };

  const handleComplaintResponse = async (ref, responseText, internalNote) => {
    try {
      await addComplaintResponse(ref, responseText, internalNote);
      await loadDashboardData();
    } catch (error) { throw error; }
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
      {/* Admin Header — logo + tabs + refresh only */}
      <div className="bg-jiji-green text-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold">Jiji</span>
              <span className="text-xs opacity-70">Admin</span>
            </div>

            {/* Tabs */}
            <div className="flex gap-1">
              <button
                onClick={() => setTab('orders')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  tab === 'orders' ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
                }`}
              >
                <Package className="w-4 h-4" /> Orders ({filteredOrders.length})
              </button>
              <button
                onClick={() => setTab('complaints')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  tab === 'complaints' ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
                }`}
              >
                <MessageSquare className="w-4 h-4" /> Complaints ({complaints.filter(c => ['open','in_review'].includes(c.status)).length} open)
              </button>
            </div>

            {/* Refresh */}
            <button onClick={loadDashboardData} className="flex items-center gap-2 px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg text-sm transition">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'orders' && (
          <>
            <StatsCards stats={stats} />
            <OrdersTable
              orders={filteredOrders}
              onViewOrder={setSelectedOrder}
              onStatusFilter={(status) => setFilters(p => ({ ...p, status }))}
              onPaymentFilter={(paymentStatus) => setFilters(p => ({ ...p, paymentStatus }))}
              onSearch={(search) => setFilters(p => ({ ...p, search }))}
            />
          </>
        )}

        {tab === 'complaints' && (
          <ComplaintsTable
            complaints={filteredComplaints}
            onViewComplaint={setSelectedComplaint}
            onStatusFilter={(status) => setComplaintFilters(p => ({ ...p, status }))}
            onCategoryFilter={(category) => setComplaintFilters(p => ({ ...p, category }))}
            onSearch={(search) => setComplaintFilters(p => ({ ...p, search }))}
          />
        )}
      </div>

      {/* Modals */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdateStatus={handleUpdateStatus}
          onUpdatePayment={handleUpdatePayment}
        />
      )}

      {selectedComplaint && (
        <ComplaintDetailsModal
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
          onUpdateStatus={handleComplaintStatus}
          onResponse={handleComplaintResponse}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
