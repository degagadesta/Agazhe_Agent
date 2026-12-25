import React, { useState } from 'react';
import { X, MapPin, Phone, Mail, Package, CreditCard, Clock } from 'lucide-react';

const OrderDetailsModal = ({ order, onClose, onUpdateStatus, onUpdatePayment }) => {
  const [selectedStatus, setSelectedStatus] = useState(order.orderStatus);
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState(order.paymentStatus);
  const [statusNote, setStatusNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateStatus = async () => {
    setIsUpdating(true);
    try {
      await onUpdateStatus(order.orderReference, selectedStatus, statusNote);
      setStatusNote('');
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdatePayment = async () => {
    setIsUpdating(true);
    try {
      await onUpdatePayment(order.orderReference, selectedPaymentStatus);
    } catch (error) {
      console.error('Failed to update payment:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
            <p className="text-sm text-gray-600 mt-1">{order.orderReference}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Customer Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="text-sm font-medium text-gray-900">{order.customerName}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-sm font-medium text-gray-900">{order.customerPhone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-900">{order.customerEmail || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Delivery Address</p>
                  <p className="text-sm font-medium text-gray-900">
                    {order.deliveryAddress.region}, {order.deliveryAddress.area}
                  </p>
                  <p className="text-sm text-gray-600">{order.deliveryAddress.street}</p>
                  {order.deliveryAddress.instructions && (
                    <p className="text-sm text-gray-500 italic mt-1">{order.deliveryAddress.instructions}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Order Items</h3>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Price</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {order.items.map((item, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 text-sm text-gray-900">{item.productName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 text-right">{item.unitPrice.toLocaleString()} ETB</td>
                      <td className="px-4 py-3 text-sm text-gray-600 text-center">{item.quantity}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{item.subtotal.toLocaleString()} ETB</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan="3" className="px-4 py-3 text-sm font-medium text-gray-900 text-right">Subtotal:</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{order.subtotal.toLocaleString()} ETB</td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="px-4 py-3 text-sm font-medium text-gray-900 text-right">Delivery Fee:</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">{order.deliveryFee.toLocaleString()} ETB</td>
                  </tr>
                  <tr>
                    <td colSpan="3" className="px-4 py-3 text-base font-bold text-gray-900 text-right">Total:</td>
                    <td className="px-4 py-3 text-base font-bold text-jiji-green text-right">{order.total.toLocaleString()} ETB</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Payment Information</h3>
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Payment Method</p>
                <p className="text-sm font-medium text-gray-900">{order.paymentMethod}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Update Payment Status</span>
                <select
                  value={selectedPaymentStatus}
                  onChange={(e) => setSelectedPaymentStatus(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jiji-green focus:border-transparent"
                >
                  <option value="UNPAID">Unpaid</option>
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="FAILED">Failed</option>
                </select>
              </label>
              {selectedPaymentStatus !== order.paymentStatus && (
                <button
                  onClick={handleUpdatePayment}
                  disabled={isUpdating}
                  className="w-full bg-jiji-green text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isUpdating ? 'Updating...' : 'Update Payment Status'}
                </button>
              )}
            </div>
          </div>

          {/* Order Status */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Order Status</h3>
            
            <div className="space-y-3 mb-4">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Update Order Status</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jiji-green focus:border-transparent"
                >
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </label>

              {selectedStatus !== order.orderStatus && (
                <>
                  <label className="block">
                    <span className="text-sm font-medium text-gray-700">Note (Optional)</span>
                    <textarea
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Add a note about this status change..."
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jiji-green focus:border-transparent"
                      rows="3"
                    />
                  </label>
                  <button
                    onClick={handleUpdateStatus}
                    disabled={isUpdating}
                    className="w-full bg-jiji-green text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isUpdating ? 'Updating...' : 'Update Order Status'}
                  </button>
                </>
              )}
            </div>

            {/* Status History */}
            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Status History</h4>
                <div className="space-y-2">
                  {order.statusHistory.map((history, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm">
                      <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 capitalize">{history.status}</span>
                          <span className="text-gray-500">
                            {new Date(history.timestamp).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        {history.note && (
                          <p className="text-gray-600 mt-1">{history.note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;
