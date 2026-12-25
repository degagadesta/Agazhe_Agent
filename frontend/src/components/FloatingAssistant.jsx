import { useState } from 'react';
import { Bot } from 'lucide-react';
import FloatingChat from './FloatingChat';

function FloatingAssistant({ onNavigate, onAddToCart, onViewProduct, onRemoveFromCart, onUpdateQuantity, onFilterProducts, sessionId }) {
  const [showChat, setShowChat] = useState(false);

  const handleViewProduct = (product) => {
    if (onViewProduct) {
      onViewProduct(product.id);
      setShowChat(false);
    }
  };

  const handleAddToCartFromChat = (productIdOrProduct, quantity = 1) => {
    if (onAddToCart) {
      // Handle both cases: direct productId (from voice) or product object (from chat)
      const productId = typeof productIdOrProduct === 'object' ? productIdOrProduct.id : productIdOrProduct;
      console.log('🛒 FloatingAssistant: Adding to cart:', productId, quantity);
      onAddToCart(productId, quantity);
    }
  };

  return (
    <>
      {/* Chat / Voice window */}
      {showChat && (
        <FloatingChat
          onClose={() => setShowChat(false)}
          onViewProduct={handleViewProduct}
          onAddToCart={handleAddToCartFromChat}
          onRemoveFromCart={onRemoveFromCart}
          onUpdateQuantity={onUpdateQuantity}
          onFilterProducts={onFilterProducts}
          onNavigate={onNavigate}
        />
      )}

      {/* Floating Button — opens chat directly on click */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="fixed bottom-6 right-6 z-50 group"
        >
          <div className="relative">
            {/* Orbit rings */}
            <div className="absolute inset-0 bg-orange-500 rounded-full orbit-ring"></div>
            <div className="absolute inset-0 bg-orange-400 rounded-full orbit-ring-delay"></div>

            {/* Button */}
            <div className="relative bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 p-4 rounded-full shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 group-hover:scale-110">
              <Bot className="w-6 h-6 text-white" />
            </div>

            {/* Online badge */}
            <div className="absolute -top-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-white animate-pulse"></div>
          </div>

          {/* Tooltip */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-gray-900 text-white text-xs py-1 px-3 rounded-lg whitespace-nowrap">
              AI Assistant
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
            </div>
          </div>
        </button>
      )}
    </>
  );
}

export default FloatingAssistant;
