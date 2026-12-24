import { Trash2, ShoppingBag } from 'lucide-react';

function Cart({ cart, onRemoveItem }) {
  if (!cart || cart.items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <ShoppingBag className="w-6 h-6 text-gray-600" />
          <h2 className="text-xl font-bold">Shopping Cart</h2>
        </div>
        <div className="text-center py-8">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Your cart is empty</p>
          <p className="text-sm text-gray-400 mt-2">Start chatting with the AI to find products!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
      <div className="flex items-center space-x-2 mb-4">
        <ShoppingBag className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-bold">Shopping Cart</h2>
        <span className="bg-blue-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
          {cart.items.length}
        </span>
      </div>

      {/* Cart Items */}
      <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
        {cart.items.map((item) => (
          <div key={item.productId} className="flex space-x-3 pb-4 border-b">
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 object-cover rounded"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/80?text=Product';
              }}
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm text-gray-800 line-clamp-2">
                {item.name}
              </h3>
              <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
              <p className="text-blue-600 font-semibold">
                {(item.price * item.quantity).toLocaleString()} ETB
              </p>
            </div>
            <button
              onClick={() => onRemoveItem(item.productId)}
              className="text-red-500 hover:text-red-700 transition"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-semibold">Total:</span>
          <span className="text-2xl font-bold text-blue-600">
            {cart.total.toLocaleString()} ETB
          </span>
        </div>

        <button className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold py-3 rounded-lg transition">
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;
