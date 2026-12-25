import { Trash2, ShoppingBag, Plus, Minus } from 'lucide-react';

function Cart({ cart, onRemoveItem, onUpdateQuantity, onCheckout }) {
  if (!cart || cart.items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 sticky top-24">
        <div className="flex items-center space-x-2 mb-4">
          <ShoppingBag className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-800">Shopping Cart</h2>
        </div>
        <div className="text-center py-8">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Your cart is empty</p>
          <p className="text-sm text-gray-400 mt-2">Start shopping to add items!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 sticky top-24">
      <div className="flex items-center space-x-2 mb-4">
        <ShoppingBag className="w-5 h-5 text-jiji-green" />
        <h2 className="text-lg font-semibold text-gray-800">Shopping Cart</h2>
        <span className="bg-jiji-green text-white text-xs font-semibold px-2 py-1 rounded-full">
          {cart.items.reduce((sum, item) => sum + item.quantity, 0)}
        </span>
      </div>

      {/* Cart Items */}
      <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
        {cart.items.map((item) => (
          <div key={item.productId} className="flex space-x-3 pb-3 border-b border-gray-100 last:border-b-0">
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 object-cover rounded"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/64?text=Product';
              }}
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-1">
                {item.name}
              </h3>
              <p className="text-gray-900 font-bold text-sm mb-2">
                {item.price.toLocaleString()} ETB
              </p>
              
              {/* Quantity Controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                  className="w-6 h-6 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded transition"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-sm font-semibold w-8 text-center">{item.quantity}</span>
                <button
                  onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                  className="w-6 h-6 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded transition"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
            <div className="flex flex-col items-end justify-between">
              <button
                onClick={() => onRemoveItem(item.productId)}
                className="text-red-500 hover:text-red-700 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <p className="text-sm font-bold text-gray-800">
                {(item.price * item.quantity).toLocaleString()} ETB
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary */}
      <div className="border-t pt-4 space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal:</span>
          <span className="font-semibold">{cart.subtotal.toLocaleString()} ETB</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>Tax (15%):</span>
          <span className="font-semibold">{cart.tax.toFixed(2).toLocaleString()} ETB</span>
        </div>
        <div className="flex justify-between items-center pt-2 border-t">
          <span className="text-base font-semibold text-gray-800">Total:</span>
          <span className="text-xl font-bold text-gray-900">
            {cart.total.toFixed(2).toLocaleString()} ETB
          </span>
        </div>

        <button 
          onClick={onCheckout}
          className="w-full bg-jiji-orange hover:bg-jiji-orange-hover text-white font-semibold py-3 rounded-lg transition mt-4">
          Proceed to Checkout
        </button>
        
        <button className="w-full bg-white hover:bg-gray-50 text-gray-700 font-medium py-2 rounded-lg transition border border-gray-300">
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

export default Cart;
