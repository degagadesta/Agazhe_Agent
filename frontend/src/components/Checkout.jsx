import { useState, useEffect } from 'react';
import { ChevronRight, ShoppingCart } from 'lucide-react';
import CheckoutForm from './CheckoutForm';
import PaymentMethodSelector from './PaymentMethodSelector';
import OrderSummary from './OrderSummary';
import OrderConfirmation from './OrderConfirmation';
import { api } from '../services/api';

function Checkout({ cart, onBack, onOrderComplete, prefill }) {
  const [step, setStep] = useState(1);
  const [customerInfo, setCustomerInfo] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [order, setOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // When prefill arrives from AI checkout session, auto-advance if all fields collected
  useEffect(() => {
    if (!prefill) return;
    const { customerName, customerPhone, deliveryAddress } = prefill;
    if (
      customerName &&
      customerPhone &&
      deliveryAddress?.area &&
      deliveryAddress?.street
    ) {
      // All required fields collected — set customerInfo and jump to payment step
      setCustomerInfo({
        customerName,
        customerPhone,
        customerEmail: prefill.customerEmail || '',
        deliveryAddress
      });
      setStep(2);
    }
  }, [prefill]);

  const steps = [
    { number: 1, name: 'Information', active: step >= 1 },
    { number: 2, name: 'Payment', active: step >= 2 },
    { number: 3, name: 'Confirmation', active: step >= 3 }
  ];

  const handleCustomerInfoSubmit = (info) => {
    setCustomerInfo(info);
    setStep(2);
    setError('');
  };

  const handlePaymentSelect = async (payment) => {
    setPaymentInfo(payment);
    setIsSubmitting(true);
    setError('');

    try {
      // Prepare order data
      const orderData = {
        ...customerInfo,
        items: cart.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        paymentMethod: payment.paymentMethod,
        deliveryFee: 500
      };

      // Add payment info if bank transfer
      if (payment.paymentInfo) {
        orderData.paymentInfo = payment.paymentInfo;
      }

      // Create order
      const response = await api.createOrder(orderData);

      setOrder(response.order);
      setStep(3);

      // Clear cart (call parent's callback)
      if (onOrderComplete) {
        onOrderComplete(response.order);
      }

    } catch (err) {
      console.error('Order creation error:', err);
      setError(err.message || 'Failed to create order. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleBackToInfo = () => {
    setStep(1);
    setPaymentInfo(null);
    setError('');
  };

  if (cart.items.length === 0 && !order) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-600 mb-6">Add some products before checking out</p>
        <button
          onClick={onBack}
          className="bg-jiji-green hover:bg-jiji-green-dark text-white font-semibold py-3 px-8 rounded-lg transition"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  if (step === 3 && order) {
    return (
      <OrderConfirmation
        order={order}
        onContinueShopping={() => {
          onBack();
        }}
        onTrackOrder={() => {
          // Will navigate to track order page
          if (window.trackOrder) {
            window.trackOrder(order.orderReference, order.customerPhone);
          }
        }}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center gap-4">
          {steps.map((s, index) => (
            <div key={s.number} className="flex items-center">
              <div className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold transition ${
                    s.active
                      ? 'bg-jiji-green text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {s.number}
                </div>
                <span
                  className={`ml-2 font-medium hidden sm:inline ${
                    s.active ? 'text-gray-900' : 'text-gray-500'
                  }`}
                >
                  {s.name}
                </span>
              </div>
              {index < steps.length - 1 && (
                <ChevronRight className="w-5 h-5 text-gray-400 mx-2" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 animate-fadeIn">
          <p className="text-red-800 font-medium">⚠️ {error}</p>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2">
          {step === 1 && (
            <div className="animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Customer Information
              </h2>
              <CheckoutForm
                onSubmit={handleCustomerInfoSubmit}
                isSubmitting={isSubmitting}
                prefill={prefill}
              />
            </div>
          )}

          {step === 2 && (
            <div className="animate-fadeIn">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Payment Method
              </h2>
              <PaymentMethodSelector
                onSelect={handlePaymentSelect}
                onBack={handleBackToInfo}
                isSubmitting={isSubmitting}
              />
            </div>
          )}
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <OrderSummary
            cart={cart}
            customerInfo={step >= 2 ? customerInfo : null}
            compact={true}
          />
        </div>
      </div>
    </div>
  );
}

export default Checkout;
