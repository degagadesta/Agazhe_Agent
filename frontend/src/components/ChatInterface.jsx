import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, User, Sparkles } from 'lucide-react';
import api from '../services/api';

function ChatInterface({ onProductsRecommended, sessionId }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "👋 Hi! I'm your AI shopping assistant. I can help you find products, compare options, check prices, and answer questions. What are you looking for today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sendAnim, setSendAnim] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setSendAnim(true);
    setTimeout(() => setSendAnim(false), 220);

    const userMessage = input.trim();
    setInput('');

    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    }]);

    setIsLoading(true);

    try {
      const response = await api.sendMessage(userMessage, sessionId);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.message,
        timestamp: new Date(response.timestamp)
      }]);

      if (response.products && response.products.length > 0) {
        onProductsRecommended(response.products);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please make sure the backend server is running on port 5000.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedQuestions = [
    "Show me smartphones under 50,000 ETB",
    "I need a laptop for programming",
    "What headphones do you recommend?",
    "Compare iPhone 15 Pro and Samsung S24"
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 animate-fadeIn">

      {/* Header */}
      <div className="header-shimmer text-white p-4">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm avatar-ring">
              <Bot className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h2 className="font-semibold tracking-wide">AI Shopping Assistant</h2>
              <Sparkles className="w-3.5 h-3.5 text-yellow-200 animate-pulse" />
            </div>
            <div className="flex items-center space-x-1 mt-0.5">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <p className="text-xs text-orange-50">Online · Ready to help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-orange-50/30 to-white">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} ${
              message.role === 'user' ? 'animate-msg-right' : 'animate-msg-left'
            }`}
          >
            <div className={`flex space-x-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${
                message.role === 'user'
                  ? 'bg-gradient-to-br from-orange-500 to-red-500'
                  : 'bg-gradient-to-br from-gray-700 to-gray-900'
              }`}>
                {message.role === 'user'
                  ? <User className="w-4 h-4 text-white" />
                  : <Bot className="w-4 h-4 text-white" />
                }
              </div>
              <div>
                <div className={`rounded-2xl px-3.5 py-2.5 ${
                  message.role === 'user'
                    ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                    : 'bg-white text-gray-800 shadow-md border border-gray-100'
                }`}>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </div>
                <p className="text-xs text-gray-400 mt-1 px-1">
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex justify-start animate-msg-left">
            <div className="flex space-x-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center shadow-md">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white rounded-2xl px-4 py-3 shadow-md border border-gray-100">
                <div className="flex space-x-1.5 items-center h-4">
                  <div className="typing-dot w-2.5 h-2.5 bg-gradient-to-br from-orange-400 to-red-500 rounded-full"></div>
                  <div className="typing-dot w-2.5 h-2.5 bg-gradient-to-br from-orange-400 to-red-500 rounded-full"></div>
                  <div className="typing-dot w-2.5 h-2.5 bg-gradient-to-br from-orange-400 to-red-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length === 1 && (
        <div className="p-4 bg-white border-t border-gray-100 animate-slideUp">
          <p className="text-sm text-gray-500 mb-3 font-medium flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span>Try asking:</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {suggestedQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => setInput(question)}
                style={{ animationDelay: `${index * 60}ms` }}
                className="chip-hover text-left text-sm p-3 bg-orange-50 hover:bg-orange-100 text-orange-800 rounded-xl border border-orange-200 hover:border-orange-400 transition-all duration-200 hover:scale-[1.02] shadow-sm animate-fadeIn"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 bg-white border-t border-gray-100">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about products..."
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-300 disabled:to-gray-300 text-white px-5 py-3 rounded-xl transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-orange-300 hover:scale-105 disabled:scale-100 ${sendAnim ? 'animate-send-pop' : ''}`}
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

export default ChatInterface;
