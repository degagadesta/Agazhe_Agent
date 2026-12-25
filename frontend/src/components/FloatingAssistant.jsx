import { useState } from 'react';
import { Bot } from 'lucide-react';
import FloatingChat from './FloatingChat';

function FloatingAssistant({
  onNavigate,
  onAddToCart,
  onViewProduct,
  onRemoveFromCart,
  onUpdateQuantity,
  onFilterProducts,
  onOrderComplete,
  onCheckoutSessionUpdate,
  cart,
  sessionId
}) {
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
          onOrderComplete={onOrderComplete}
          onCheckoutSessionUpdate={onCheckoutSessionUpdate}
          cart={cart}
        />
      )}

      {/* Floating Button */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-jiji-green hover:bg-jiji-green-dark text-white rounded-full shadow-lg flex items-center justify-center z-50 transition-all duration-200 hover:scale-105 group"
          aria-label="Open AI Shopping Assistant"
        >
          <Bot className="w-6 h-6" />
        </button>
      )}
    </>
  );
}

export default FloatingAssistant;
