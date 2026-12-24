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

  const handleViewProduct = (product) => {
    if (onViewProduct) {
      onViewProduct(product.id);
      setShowChat(false); // Close chat when viewing product
    }
  };

  const handleAddToCartFromChat = (product) => {
    if (onAddToCart) {
      onAddToCart(product.id, 1);
    }
  };

  return (
    <>
      {/* Floating Chat Window */}
      {showChat && (
        <FloatingChat
          onClose={() => setShowChat(false)}
          onViewProduct={handleViewProduct}
          onAddToCart={handleAddToCartFromChat}
          onFilterProducts={onFilterProducts}
          onNavigate={onNavigate}
        />
      )}

      {/* Floating Gemini Voice Window */}
      {showVoice && (
        <GeminiVoiceAssistant 
          onClose={() => setShowVoice(false)}
          onAddToCart={onAddToCart}
          onRemoveFromCart={onRemoveFromCart}
          onFilterProducts={onFilterProducts}
          onNavigate={onNavigate}
          sessionId={sessionId}
        />
      )}

      {/* Floating Menu */}
      {showMenu && !showChat && (
        <div className="fixed bottom-24 right-6 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl p-2 border border-gray-200">
            {/* Chat Option */}
            <button
              onClick={handleChatClick}
              className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl hover:bg-orange-50 transition group"
            >
              <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2.5 rounded-lg group-hover:scale-110 transition">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Chat Assistant</p>
                <p className="text-xs text-gray-500">Text-based help</p>
              </div>
            </button>

            {/* Voice Option */}
            <button
              onClick={handleVoiceClick}
              className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl hover:bg-purple-50 transition group mt-1"
            >
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-2.5 rounded-lg group-hover:scale-110 transition">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-gray-800">Voice Assistant</p>
                <p className="text-xs text-purple-600">✨ Gemini 2.0 Voice</p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Main Floating Button */}
      {!showChat && !showVoice && (
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="fixed bottom-6 right-6 z-50 group"
        >
          <div className="relative">
            {/* Button */}
            <div className="bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 p-4 rounded-full shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 group-hover:scale-110">
              {showMenu ? (
                <X className="w-6 h-6 text-white" />
              ) : (
                <Bot className="w-6 h-6 text-white" />
              )}
            </div>

            {/* Pulse Animation */}
            {!showMenu && (
              <div className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-20"></div>
            )}

            {/* Notification Badge (optional) */}
            <div className="absolute -top-1 -right-1 bg-green-500 w-3 h-3 rounded-full border-2 border-white animate-pulse"></div>
          </div>

          {/* Tooltip */}
          {!showMenu && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="bg-gray-900 text-white text-xs py-1 px-3 rounded-lg whitespace-nowrap">
                AI Assistant
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          )}
        </button>
      )}
    </>
  );
}

export default FloatingAssistant;
