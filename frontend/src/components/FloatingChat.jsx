import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, User, X, History, Trash2, Download } from 'lucide-react';
import api from '../services/api';
import { v4 as uuidv4 } from '../utils/uuid';
import ProductCard from './ProductCard';

function FloatingChat({ onClose, onViewProduct, onAddToCart, onFilterProducts, onNavigate }) {
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem('agazhe_session_id');
    if (stored) return stored;
    const newId = uuidv4();
    localStorage.setItem('agazhe_session_id', newId);
    return newId;
  });
  const [messages, setMessages] = useState(() => {
    // Load from localStorage
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
      return JSON.parse(saved);
    }
    return [
      {
        role: 'assistant',
        content: "👋 Hi! I'm your AI shopping assistant. I can help you find products, compare options, and answer questions. What are you looking for?",
        timestamp: new Date().toISOString(),
        products: []
      }
    ];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save to localStorage whenever messages change
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages));
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message
    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
      products: []
    }]);

    setIsLoading(true);

    try {
      const response = await api.sendMessage(userMessage, sessionId);

      // Show cart notification if cart was updated
      if (response.cart) {
        // Could add a toast notification here
        console.log('Cart updated:', response.cart);
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.message,
        timestamp: new Date().toISOString(),
        products: response.products || [],
        language: response.language,
        cart: response.cart
      }]);
      
      // If products were found, also filter the main page
      if (response.products && response.products.length > 0 && onFilterProducts) {
        onFilterProducts(response.products, userMessage);
        if (onNavigate) {
          onNavigate('products');
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting. Make sure the backend is running on port 5000.",
        timestamp: new Date().toISOString(),
        products: []
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (confirm('Clear all chat history?')) {
      const initialMessage = {
        role: 'assistant',
        content: "👋 Chat history cleared! How can I help you today?",
        timestamp: new Date().toISOString(),
        products: []
      };
      setMessages([initialMessage]);
      localStorage.removeItem('chatHistory');
    }
  };

  const exportHistory = () => {
    const dataStr = JSON.stringify(messages, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const suggestedQuestions = [
    "Show me smartphones under 50,000 ETB",
    "I need a laptop for programming",
    "What headphones do you recommend?",
    "Compare iPhone and Samsung"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200 animate-fadeIn">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold">AI Shopping Assistant</h3>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <p className="text-xs text-orange-50">Online</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {/* History Button */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 hover:bg-white/20 rounded-lg transition"
            title="Chat History"
          >
            <History className="w-5 h-5" />
          </button>
          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* History Panel */}
      {showHistory && (
        <div className="bg-orange-50 p-3 border-b border-orange-200">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-800">Chat History</p>
            <div className="flex space-x-2">
              <button
                onClick={exportHistory}
                className="text-xs bg-white hover:bg-gray-100 text-gray-700 px-3 py-1 rounded-lg transition flex items-center space-x-1"
                title="Export history"
              >
                <Download className="w-3 h-3" />
                <span>Export</span>
              </button>
              <button
                onClick={clearHistory}
                className="text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition flex items-center space-x-1"
                title="Clear history"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>
          <p className="text-xs text-gray-600">
            {messages.length} messages • Started: {new Date(messages[0]?.timestamp).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex space-x-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${message.role === 'user'
                ? 'bg-gradient-to-br from-orange-500 to-red-500'
                : 'bg-gradient-to-br from-gray-700 to-gray-900'
                }`}>
                {message.role === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className={`rounded-2xl ${message.role === 'user'
                  ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white p-3'
                  : 'bg-white text-gray-800 shadow border border-gray-100'
                  }`}>
                  {/* Text Content */}
                  <div className={message.role === 'assistant' ? 'p-3' : ''}>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                  </div>

                  {/* Inline Product Cards - Inside the same card for assistant messages */}
                  {message.role === 'assistant' && message.products && message.products.length > 0 && (
                    <div className="px-3 pb-3 space-y-2 pt-2">
                      <div className="flex items-center space-x-2">
                        <div className="h-px flex-1 bg-gray-200"></div>
                        <span className="text-xs text-gray-500 font-medium">
                          {message.products.length} {message.products.length === 1 ? 'Product' : 'Products'} Found
                        </span>
                        <div className="h-px flex-1 bg-gray-200"></div>
                      </div>
                      {/* Vertical list of all products */}
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {message.products.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            compact={true}
                            onViewDetails={onViewProduct}
                            onAddToCart={onAddToCart}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-400 mt-1 px-1">
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="flex space-x-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white rounded-2xl p-3 shadow border border-gray-100">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length === 1 && (
        <div className="p-3 bg-gray-50 border-t">
          <p className="text-xs text-gray-600 mb-2 font-medium">💡 Try asking:</p>
          <div className="grid grid-cols-2 gap-2">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => setInput(question)}
                className="text-left text-xs p-2 bg-white hover:bg-orange-50 rounded-lg border border-gray-200 hover:border-orange-300 transition"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={sendMessage} className="p-3 bg-white border-t rounded-b-2xl">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-300 disabled:to-gray-300 text-white p-2 rounded-lg transition shadow-md hover:shadow-lg"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default FloatingChat;
