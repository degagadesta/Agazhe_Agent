import { Package, MapPin, User, Phone, Mail, Truck } from 'lucide-react';

function OrderSummary({ cart, customerInfo, deliveryFee = 500, compact = false }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + deliveryFee;

  if (compact) {
    // Compact version for checkout steps
    return (
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 sticky top-24">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Package className="w-4 h-4 text-jiji-green" />
          Order Summary
        </h3>

        <div className="space-y-2 mb-4">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex justify-between text-sm">
              <span className="text-gray-600">
                {item.name.substring(0, 25)}... × {item.quantity}
              </span>
              <span className="font-medium text-gray-900">
                {formatPrice(item.price * item.quantity)} ETB
              </span>
            </div>
          ))}
        </div>

        <div className="border-t pt-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{formatPrice(subtotal)} ETB</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600 flex items-center gap-1">
              <Truck className="w-3 h-3" />
              Delivery
            </span>
            <span className="font-medium">{formatPrice(deliveryFee)} ETB</span>
          </div>
          <div className="flex justify-between text-base font-bold border-t pt-2">
            <span>Total</span>
            <span className="text-jiji-green">{formatPrice(total)} ETB</span>
          </div>
        </div>
      </div>
    );
  }

  // Full version for review
  return (
    <div className="space-y-6">
      {/* Order Items */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-jiji-green" />
          Order Items
        </h3>

        <div className="space-y-4">
          {cart.items.map((item) => (
            <div key={item.productId} className="flex gap-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-20 h-20 object-cover rounded-lg bg-gray-100"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/80?text=Product';
                }}
              />
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 line-clamp-2">{item.name}</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Quantity: {item.quantity}
                </p>
                <p className="text-sm font-bold text-gray-900 mt-1">
                  {formatPrice(item.price)} ETB × {item.quantity} = {formatPrice(item.price * item.quantity)} ETB
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Information */}
      {customerInfo && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-jiji-green" />
            Customer Information
          </h3>

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-gray-600">Name</p>
                <p className="font-medium text-gray-900">{customerInfo.customerName}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-gray-600">Phone</p>
                <p className="font-medium text-gray-900">{customerInfo.customerPhone}</p>
              </div>
            </div>

            {customerInfo.customerEmail && (
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{customerInfo.customerEmail}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 pt-2 border-t">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-gray-600 mb-1">Delivery Address</p>
                <p className="font-medium text-gray-900">
                  {customerInfo.deliveryAddress.street}<br />
                  {customerInfo.deliveryAddress.area}, {customerInfo.deliveryAddress.region}
                </p>
                {customerInfo.deliveryAddress.instructions && (
                  <p className="text-gray-600 mt-2 text-xs italic">
                    Note: {customerInfo.deliveryAddress.instructions}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Price Summary */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Price Summary
        </h3>

        <div className="space-y-3">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal ({cart.items.length} items)</span>
            <span className="font-medium">{formatPrice(subtotal)} ETB</span>
          </div>

          <div className="flex justify-between text-gray-700">
            <span className="flex items-center gap-1">
              <Truck className="w-4 h-4" />
              Delivery Fee
            </span>
            <span className="font-medium">{formatPrice(deliveryFee)} ETB</span>
          </div>

          <div className="border-t pt-3 flex justify-between text-lg font-bold">
            <span>Total Amount</span>
            <span className="text-jiji-green">{formatPrice(total)} ETB</span>
          </div>

          <div className="bg-jiji-green-light rounded-lg p-3 text-sm text-gray-700">
            <p className="font-medium mb-1">Estimated Delivery: 3-5 business days</p>
            <p className="text-xs text-gray-600">
              Delivery time may vary depending on your location
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderSummary;
