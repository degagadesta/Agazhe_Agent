import { useState } from 'react';
import { Bot } from 'lucide-react';
import FloatingChat from './FloatingChat';

function FloatingAssistant({ onNavigate, onAddToCart, onViewProduct, onRemoveFromCart, onUpdateQuantity, onFilterProducts, sessionId }) {
  const [showChat, setShowChat] = useState(false);

  const handleViewProduct = (productIdOrProduct) => {
    if (onViewProduct) {
      const productId = typeof productIdOrProduct === 'object' ? productIdOrProduct.id : productIdOrProduct;
      onViewProduct(productId);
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
      {/* Chat window */}
      {showChat && (
        <FloatingChat
          onClose={() => setShowChat(false)}
          onNavigate={onNavigate}
          onViewProduct={handleViewProduct}
          onAddToCart={handleAddToCartFromChat}
          onRemoveFromCart={onRemoveFromCart}
          onUpdateQuantity={onUpdateQuantity}
          onFilterProducts={onFilterProducts}
        />
      )}

      {/* Floating Button */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-full shadow-2xl flex items-center justify-center z-50 transition-all duration-300 hover:scale-110 group"
        >
          <Bot className="w-7 h-7 group-hover:animate-bounce" />
        </button>
      )}
    </>
  );
}

export default FloatingAssistant;
