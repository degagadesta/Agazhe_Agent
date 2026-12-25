import { CheckCircle, Package, Phone, Copy, Home, ArrowRight } from 'lucide-react';
import { useState } from 'react';

function OrderConfirmation({ order, onContinueShopping, onTrackOrder }) {
  const [copied, setCopied] = useState(false);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const copyOrderReference = () => {
    navigator.clipboard.writeText(order.orderReference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPaymentMethodName = (method) => {
    const methods = {
      'COD': 'Cash on Delivery',
      'BANK_TRANSFER': 'Bank Transfer',
      'TELEBIRR': 'Telebirr',
      'CHAPA': 'Chapa Payment'
    };
    return methods[method] || method;
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {/* Success Header */}
      <div className="text-center mb-8 animate-fadeIn">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Order Placed Successfully!
        </h1>
        <p className="text-gray-600">
          Thank you for your order. We'll process it shortly.
        </p>
      </div>

      {/* Order Reference Card */}
      <div className="bg-gradient-to-br from-jiji-green to-jiji-green-dark text-white rounded-lg p-6 mb-6 shadow-lg animate-slideUp">
        <p className="text-green-100 text-sm mb-2">Your Order Reference</p>
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-3xl font-bold tracking-wider">
              {order.orderReference}
            </p>
          </div>
          <button
            onClick={copyOrderReference}
            className="flex-shrink-0 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div className="mt-4 bg-white/10 rounded-lg p-4">
          <p className="text-green-100 text-sm flex items-center gap-2 mb-2">
            <Phone className="w-4 h-4" />
            Your Phone Number
          </p>
          <p className="font-semibold">{order.customerPhone}</p>
        </div>

        <div className="mt-4 bg-yellow-500/20 border border-yellow-300/30 rounded-lg p-3">
          <p className="text-sm font-medium flex items-center gap-2">
            <span>⚠️</span>
            <span>IMPORTANT: Save this information!</span>
          </p>
          <p className="text-xs text-green-100 mt-1">
            You'll need your order reference and phone number to track your order.
          </p>
        </div>
      </div>

      {/* Order Details */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 mb-6 animate-slideUp" style={{animationDelay: '0.1s'}}>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-jiji-green" />
          Order Details
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Order Number</span>
            <span className="font-medium">{order.orderReference}</span>
          </div>

          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Order Date</span>
            <span className="font-medium">
              {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>

          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Total Items</span>
            <span className="font-medium">{order.items.length}</span>
          </div>

          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Total Amount</span>
            <span className="font-bold text-lg text-jiji-green">
              {formatPrice(order.total)} ETB
            </span>
          </div>

          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Payment Method</span>
            <span className="font-medium">{getPaymentMethodName(order.paymentMethod)}</span>
          </div>

          <div className="flex justify-between py-2">
            <span className="text-gray-600">Status</span>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
              {order.orderStatus}
            </span>
          </div>
        </div>

        <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm font-medium text-gray-900 mb-2">
            📦 Estimated Delivery: 3-5 business days
          </p>
          <p className="text-xs text-gray-600">
            We'll contact you at {order.customerPhone} to confirm delivery details.
          </p>
        </div>
      </div>

      {/* Payment Info for Bank Transfer */}
      {order.paymentMethod === 'BANK_TRANSFER' && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 animate-slideUp" style={{animationDelay: '0.2s'}}>
          <p className="font-semibold text-gray-900 mb-2">⏳ Payment Verification Pending</p>
          <p className="text-sm text-gray-700">
            We'll verify your bank transfer within 1-2 business days. Your order will be processed once the payment is confirmed.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 animate-slideUp" style={{animationDelay: '0.3s'}}>
        <button
          onClick={onTrackOrder}
          className="flex-1 bg-jiji-green hover:bg-jiji-green-dark text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
        >
          <Package className="w-5 h-5" />
          Track My Order
        </button>

        <button
          onClick={onContinueShopping}
          className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-lg transition border border-gray-300 flex items-center justify-center gap-2"
        >
          <Home className="w-5 h-5" />
          Continue Shopping
        </button>
      </div>

      {/* Additional Info */}
      <div className="mt-8 text-center text-sm text-gray-600 animate-fadeIn" style={{animationDelay: '0.4s'}}>
        <p className="mb-2">Need help with your order?</p>
        <p>
          Contact us at <a href="tel:+251911000000" className="text-jiji-green hover:underline font-medium">+251 911 000 000</a>
        </p>
      </div>
    </div>
  );
}

export default OrderConfirmation;
