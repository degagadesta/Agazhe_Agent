import { useState } from 'react';
import { Package, Phone, Search, CheckCircle, Clock, Truck, Home as HomeIcon, XCircle } from 'lucide-react';
import { api } from '../services/api';
import OrderSummary from './OrderSummary';

function OrderTracking({ onBack }) {
  const [orderRef, setOrderRef] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const response = await api.trackOrder(orderRef.trim(), phone.trim());
      setOrder(response.order);
    } catch (err) {
      setError(err.message || 'Order not found. Please check your order reference and phone number.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-6 h-6 text-yellow-600" />;
      case 'CONFIRMED':
        return <CheckCircle className="w-6 h-6 text-blue-600" />;
      case 'PROCESSING':
        return <Package className="w-6 h-6 text-purple-600" />;
      case 'SHIPPED':
        return <Truck className="w-6 h-6 text-indigo-600" />;
      case 'DELIVERED':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'CANCELLED':
        return <XCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Package className="w-6 h-6 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PROCESSING':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'SHIPPED':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'UNPAID':
        return 'bg-gray-100 text-gray-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-jiji-green-light rounded-full mb-4">
          <Package className="w-8 h-8 text-jiji-green" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Track Your Order
        </h1>
        <p className="text-gray-600">
          Enter your order reference and phone number to check your order status
        </p>
      </div>

      {/* Tracking Form */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 mb-6">
        <form onSubmit={handleTrack} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Order Reference <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value.toUpperCase())}
              placeholder="ORD-20241224-001"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <Phone className="w-4 h-4 inline mr-1" />
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912345678 or +251912345678"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-jiji-green transition"
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !orderRef.trim() || !phone.trim()}
            className="w-full bg-jiji-green hover:bg-jiji-green-dark disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Tracking...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Track Order
              </>
            )}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 animate-fadeIn">
          <p className="text-red-800 font-medium">⚠️ {error}</p>
        </div>
      )}

      {/* Order Details */}
      {order && (
        <div className="space-y-6 animate-fadeIn">
          {/* Status Card */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {getStatusIcon(order.orderStatus)}
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Order Status
                  </h2>
                  <p className="text-sm text-gray-600">
                    Order placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-full border font-semibold ${getStatusColor(order.orderStatus)}`}>
                {order.orderStatus}
              </div>
            </div>

            {/* Order Info */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Order Reference</p>
                <p className="font-semibold text-gray-900">{order.orderReference}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                <p className="font-semibold text-gray-900">{formatPrice(order.total)} ETB</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Method</p>
                <p className="font-semibold text-gray-900">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery' : order.paymentMethod}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Payment Status</p>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getPaymentStatusColor(order.paymentStatus)}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>

            {/* Status History Timeline */}
            <div className="border-t pt-4">
              <h3 className="font-semibold text-gray-900 mb-4">Order History</h3>
              <div className="space-y-3">
                {order.statusHistory.map((history, index) => (
                  <div key={index} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-jiji-green' : 'bg-gray-300'
                      }`} />
                      {index < order.statusHistory.length - 1 && (
                        <div className="w-0.5 h-8 bg-gray-200" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="font-medium text-gray-900">{history.status}</p>
                      <p className="text-sm text-gray-600">{history.note}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(history.timestamp).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Order Items</h3>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex gap-4 pb-4 border-b last:border-b-0">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{item.productName}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Quantity: {item.quantity}
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1">
                      {formatPrice(item.unitPrice)} ETB × {item.quantity} = {formatPrice(item.subtotal)} ETB
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mt-4 space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span className="font-medium">{formatPrice(order.subtotal)} ETB</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Delivery Fee</span>
                <span className="font-medium">{formatPrice(order.deliveryFee)} ETB</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total</span>
                <span className="text-jiji-green">{formatPrice(order.total)} ETB</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-4">Delivery Address</h3>
            <div className="space-y-2 text-gray-700">
              <p><span className="font-medium">Name:</span> {order.customerName}</p>
              <p><span className="font-medium">Phone:</span> {order.customerPhone}</p>
              <p><span className="font-medium">Address:</span></p>
              <p className="ml-4">
                {order.deliveryAddress.street}<br />
                {order.deliveryAddress.area}, {order.deliveryAddress.region}
              </p>
              {order.deliveryAddress.instructions && (
                <p className="mt-2 text-sm italic">
                  <span className="font-medium">Note:</span> {order.deliveryAddress.instructions}
                </p>
              )}
            </div>
          </div>

          {/* Back Button */}
          <button
            onClick={onBack}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
          >
            <HomeIcon className="w-5 h-5" />
            Back to Home
          </button>
        </div>
      )}
    </div>
  );
}

export default OrderTracking;
