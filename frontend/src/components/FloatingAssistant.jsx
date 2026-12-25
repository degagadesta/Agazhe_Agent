import { useState } from 'react';
import { Bot, MessageSquare, Mic, X } from 'lucide-react';
import FloatingChat from './FloatingChat';
import GeminiVoiceAssistant from './GeminiVoiceAssistant';

function FloatingAssistant({ onNavigate, onAddToCart, onViewProduct, onRemoveFromCart, onFilterProducts, sessionId }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showVoice, setShowVoice] = useState(false);

  const handleChatClick = () => {
    setShowMenu(false);
    setShowChat(true);
  };

  const handleVoiceClick = () => {
    setShowMenu(false);
    setShowVoice(true);
  };

  const handleViewProduct = (productIdOrProduct) => {
    if (onViewProduct) {
      // Check if it's a product object or just an ID
      const productId = typeof productIdOrProduct === 'object' ? productIdOrProduct.id : productIdOrProduct;
      onViewProduct(productId);
      setShowChat(false);
    }
  };

  const handleAddToCartFromChat = (productId, quantity) => {
    if (onAddToCart) onAddToCart(productId, quantity);
  };

  return (
    <>
      {!showChat && !showVoice && (
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-full shadow-2xl flex items-center justify-center z-50 transition-all duration-300 hover:scale-110 group"
        >
          {showMenu ? <X className="w-7 h-7" /> : <Bot className="w-7 h-7 group-hover:animate-bounce" />}
        </button>
      )}

      {showMenu && (
        <div className="fixed bottom-24 right-6 bg-white rounded-2xl shadow-2xl p-4 z-50 animate-slideUp border border-gray-200">
          <button
            onClick={handleChatClick}
            className="flex items-center space-x-3 w-full px-4 py-3 hover:bg-orange-50 rounded-xl transition-all duration-200 group"
          >
            <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-gray-800">Chat Assistant</p>
              <p className="text-xs text-gray-500">Text-based help</p>
            </div>
          </button>
          <button
            onClick={handleVoiceClick}
            className="flex items-center space-x-3 w-full px-4 py-3 hover:bg-orange-50 rounded-xl transition-all duration-200 group mt-2"
          >
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-lg group-hover:scale-110 transition-transform">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-semibold text-gray-800">Voice Assistant</p>
              <p className="text-xs text-gray-500">Speak naturally</p>
            </div>
          </button>
        </div>
      )}

      {showChat && (
        <FloatingChat
          onClose={() => setShowChat(false)}
          onNavigate={onNavigate}
          onSelectProduct={handleViewProduct}
          onAddToCart={handleAddToCartFromChat}
        />
      )}
      {showVoice && <GeminiVoiceAssistant onClose={() => setShowVoice(false)} />}
    </>
  );
}

export default FloatingAssistant;
