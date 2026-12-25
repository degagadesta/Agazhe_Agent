import React, { useState } from 'react';
import { Eye, Search, Filter } from 'lucide-react';

const ComplaintsTable = ({ complaints, onViewComplaint, onStatusFilter, onCategoryFilter, onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const statusBadge = (status) => {
    const classes = {
      open: 'bg-yellow-100 text-yellow-800',
      in_review: 'bg-blue-100 text-blue-800',
      waiting_for_customer: 'bg-purple-100 text-purple-800',
      resolved: 'bg-green-100 text-green-800',
      closed: 'bg-gray-200 text-gray-700'
    };
    const label = status.replace(/_/g, ' ');
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${classes[status] || 'bg-gray-100 text-gray-800'}`}>
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>;
  };

  const categoryLabel = (cat) => (cat || 'OTHER').replace(/_/g, ' ').toLowerCase();

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Filters */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by complaint reference or phone..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); onSearch(e.target.value); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jiji-green focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); onStatusFilter(e.target.value === 'all' ? '' : e.target.value); }}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="in_review">In Review</option>
            <option value="waiting_for_customer">Waiting for Customer</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); onCategoryFilter(e.target.value === 'all' ? '' : e.target.value); }}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="DELIVERY_PROBLEM">Delivery Problem</option>
            <option value="MISSING_ORDER">Missing Order</option>
            <option value="DAMAGED_PRODUCT">Damaged Product</option>
            <option value="INCORRECT_PRODUCT">Incorrect Product</option>
            <option value="PAYMENT_PROBLEM">Payment Problem</option>
            <option value="REFUND_REQUEST">Refund Request</option>
            <option value="PRODUCT_QUALITY">Product Quality</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Reference', 'Customer', 'Phone', 'Category', 'Order', 'Status', 'Date', 'Actions'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {complaints.length === 0 ? (
              <tr><td colSpan="8" className="px-6 py-8 text-center text-gray-500">No complaints found</td></tr>
            ) : (
              complaints.map(c => (
                <tr key={c.complaintReference} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{c.complaintReference}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{c.customerName || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{c.customerPhone}</td>
                  <td className="px-6 py-4 text-sm text-gray-600 capitalize">{categoryLabel(c.category)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{c.orderReference || '—'}</td>
                  <td className="px-6 py-4">{statusBadge(c.status)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => onViewComplaint(c)}
                      className="text-jiji-green hover:text-green-700 font-medium text-sm flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" /> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComplaintsTable;
