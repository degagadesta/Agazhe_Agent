import { useState, useRef, useEffect } from 'react';
import {
  Send, Loader2, Bot, User, X, History, Trash2, Download,
  Sparkles, Mic, MessageSquare, AlertCircle, CheckCircle
} from 'lucide-react';
import api, { API_BASE } from '../services/api';
import { v4 as uuidv4 } from '../utils/uuid';
import ProductCard from './ProductCard';
import VoicePanel from './VoicePanelSimple';

function FloatingChat({
  onClose,
  onViewProduct,
  onAddToCart,
  onRemoveFromCart,
  onUpdateQuantity,
  onFilterProducts,
  onNavigate,
  onOrderComplete,
  onCheckoutSessionUpdate,
  cart
}) {
  // Debug: Log props on mount
  useEffect(() => {
    console.log('🔍 FloatingChat props:', {
      onAddToCart: !!onAddToCart,
      onRemoveFromCart: !!onRemoveFromCart,
      onUpdateQuantity: !!onUpdateQuantity,
      onFilterProducts: !!onFilterProducts,
      onNavigate: !!onNavigate
    });
  }, []);
  const [mode, setMode] = useState('chat');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // ── Complaint state ──────────────────────────────────────────────────────
  const [complaintStep, setComplaintStep] = useState('category'); // 'category' | 'details' | 'contact' | 'submitted'
  const [complaintCategory, setComplaintCategory] = useState('');
  const [complaintText, setComplaintText] = useState('');
  const [complaintPhone, setComplaintPhone] = useState('');
  const [complaintName, setComplaintName] = useState('');
  const [complaintOrderRef, setComplaintOrderRef] = useState('');
  const [complaintRef, setComplaintRef] = useState('');
  const [complaintError, setComplaintError] = useState('');
  const [complaintLoading, setComplaintLoading] = useState(false);

  const COMPLAINT_CATEGORIES = [
    { id: 'DELIVERY_PROBLEM', label: '🚚 Delivery Problem' },
    { id: 'MISSING_ORDER', label: '📦 Missing Order' },
    { id: 'DAMAGED_PRODUCT', label: '💔 Damaged Product' },
    { id: 'INCORRECT_PRODUCT', label: '❌ Wrong Item Received' },
    { id: 'PAYMENT_PROBLEM', label: '💳 Payment Issue' },
    { id: 'REFUND_REQUEST', label: '💸 Refund Request' },
    { id: 'PRODUCT_QUALITY', label: '⭐ Product Quality' },
    { id: 'OTHER', label: '💬 Other' },
  ];

  const submitComplaint = async () => {
    setComplaintError('');
    if (!complaintPhone.trim()) { setComplaintError('Phone number is required'); return; }
    if (!complaintText.trim()) { setComplaintError('Please describe your complaint'); return; }
    setComplaintLoading(true);
    try {
      const res = await fetch(`${API_BASE}/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: complaintName.trim(),
          customerPhone: complaintPhone.trim(),
          orderReference: complaintOrderRef.trim(),
          category: complaintCategory || 'OTHER',
          complaintText: complaintText.trim(),
          escalationReason: 'Customer submitted via complaint form'
        })
      });
      const data = await res.json();
      if (!res.ok) { setComplaintError(data.error || 'Failed to submit'); return; }
      setComplaintRef(data.complaint?.complaintReference || '');
      setComplaintStep('submitted');
    } catch (e) {
      setComplaintError('Could not connect to server. Make sure the backend is running.');
    } finally {
      setComplaintLoading(false);
    }
  };

  const resetComplaint = () => {
    setComplaintStep('category');
    setComplaintCategory('');
    setComplaintText('');
    setComplaintPhone('');
    setComplaintName('');
    setComplaintOrderRef('');
    setComplaintRef('');
    setComplaintError('');
  };

  const [sessionId] = useState(() => {
    const stored = localStorage.getItem('agazhe_session_id');
    if (stored) return stored;
    const newId = uuidv4();
    localStorage.setItem('agazhe_session_id', newId);
    return newId;
  });

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('chatHistory');
    if (saved) return JSON.parse(saved);
    return [{
      role: 'assistant',
      content: "👋 Hi! I'm your AI shopping assistant. I can help you find products, compare options, and answer questions. What are you looking for?",
      timestamp: new Date().toISOString()
    }];
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [sendAnim, setSendAnim] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(messages));
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    setSendAnim(true);
    setTimeout(() => setSendAnim(false), 220);
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage, timestamp: new Date().toISOString() }]);
    setIsLoading(true);

    try {
      const response = await api.sendMessage(userMessage, sessionId, cart);

      // Handle checkout result — order placed successfully
      if (response.checkoutResult?.action === 'order_complete') {
        const order = response.checkoutResult.order;
        if (onOrderComplete) onOrderComplete(order);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: response.message,
          timestamp: new Date().toISOString(),
          products: [],
          orderConfirmation: order
        }]);
        setIsLoading(false);
        return;
      }

      // Navigate to checkout page when AI starts collecting checkout info
      if (response.checkoutSession && response.checkoutSession.step !== 'idle') {
        if (onNavigate) onNavigate('checkout');
        // Pass collected info to parent so Checkout form can be pre-filled
        if (onCheckoutSessionUpdate) onCheckoutSessionUpdate(response.checkoutSession);
      }

      const hasContent = (response.message && response.message.trim().length > 0) || (response.products && response.products.length > 0);
      if (hasContent) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: response.message || '',
          timestamp: new Date().toISOString(),
          products: response.products || []
        }]);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "Something went wrong on our end. Please try again shortly. 🙏",
        timestamp: new Date().toISOString(),
        products: []
      }]);
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (confirm('Clear all chat history?')) {
      setMessages([{ role: 'assistant', content: "👋 Chat history cleared! How can I help you today?", timestamp: new Date().toISOString() }]);
      localStorage.removeItem('chatHistory');
    }
  };

  const exportHistory = () => {
    const blob = new Blob([JSON.stringify(messages, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const suggestedQuestions = [
    "Show me smartphones under 50,000 ETB",
    "I need a laptop for programming",
    "What headphones do you recommend?",
    "Compare iPhone and Samsung"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200 animate-chat-window overflow-hidden">

      {/* Header */}
      <div className="bg-jiji-green text-white p-4 rounded-t-2xl flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
            {mode === 'voice' ? <Mic className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h3 className="font-semibold tracking-wide">

                {mode === 'voice' ? 'አጋዥ Voice Assistant' : 'አጋዥ AI Assistant'}
              </h3>
              <Sparkles className="w-3.5 h-3.5 text-yellow-200 animate-pulse" />
            </div>
            <div className="flex items-center space-x-1 mt-0.5">
              <div className="w-2 h-2 bg-green-200 rounded-full animate-pulse"></div>
              <p className="text-xs opacity-80">Online · Ready to help</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          {mode === 'chat' && (
            <button
              onClick={() => setShowHistory(h => !h)}
              className="p-2 hover:bg-white/25 rounded-lg transition-all duration-200 hover:scale-110"
              title="History"
            >
              <History className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/25 rounded-lg transition-all duration-200 hover:scale-110 hover:rotate-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode tab bar */}
      <div className="flex border-b border-gray-100 bg-white flex-shrink-0">
        <button
          onClick={() => setMode('chat')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 text-xs font-medium transition-all duration-200 ${mode === 'chat' ? 'text-jiji-green border-b-2 border-jiji-green' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat</span>
        </button>
        <button
          onClick={() => setMode('voice')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 text-xs font-medium transition-all duration-200 ${mode === 'voice' ? 'text-jiji-green border-b-2 border-jiji-green' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Voice</span>
        </button>
        <button
          onClick={() => { setMode('complaint'); resetComplaint(); }}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 text-xs font-medium transition-all duration-200 ${mode === 'complaint' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Complaint</span>
        </button>
      </div>

      {/* History panel */}
      {mode === 'chat' && showHistory && (
        <div className="bg-jiji-green-light p-3 border-b border-green-100 animate-fadeIn flex-shrink-0">
          <div className="flex items-center justify-between mb-1.5">
            <p className="text-sm font-semibold text-gray-800">Chat History</p>
            <div className="flex space-x-2">
              <button onClick={exportHistory} className="text-xs bg-white hover:bg-gray-50 text-gray-700 px-3 py-1 rounded-lg border shadow-sm flex items-center space-x-1 transition">
                <Download className="w-3 h-3" /><span>Export</span>
              </button>
              <button onClick={clearHistory} className="text-xs bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg flex items-center space-x-1 transition">
                <Trash2 className="w-3 h-3" /><span>Clear</span>
              </button>
            </div>
          </div>
          <p className="text-xs text-gray-400">{messages.length} messages · Started {new Date(messages[0]?.timestamp).toLocaleDateString()}</p>
        </div>
      )}

      {/* Chat panel */}
      {mode === 'chat' && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white min-h-0">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex space-x-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${message.role === 'user' ? 'bg-jiji-green' : 'bg-gradient-to-br from-gray-700 to-gray-900'
                    }`}>
                    {message.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                  </div>
                  <div>

                    {/* Only show text bubble when there are no product cards */}
                    {(!message.products || message.products.length === 0) && (
                      <div className={`rounded-2xl px-3.5 py-2.5 ${message.role === 'user'
                        ? 'bg-jiji-green text-white shadow-lg'
                        : 'bg-white text-gray-800 shadow-md border border-gray-100'
                        }`}>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                      </div>
                    )}

                    {/* Display product cards if present */}
                    {message.products && message.products.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {message.products.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            compact={true}
                            onViewDetails={() => {
                              console.log('View button clicked, product:', product.id);
                              console.log('onViewProduct exists?', !!onViewProduct);
                              if (onViewProduct) {
                                onViewProduct(product.id);
                                onClose();
                              }
                            }}
                            onAddToCart={() => {
                              console.log('Add to cart clicked, product:', product.id);
                              console.log('onAddToCart exists?', !!onAddToCart);
                              if (onAddToCart) {
                                onAddToCart(product.id, 1);
                              }
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Order confirmation card */}
                    {message.orderConfirmation && (
                      <div className="mt-2 bg-green-50 border border-green-200 rounded-xl p-3 text-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-green-600 font-bold">✅ Order Placed!</span>
                        </div>
                        <div className="space-y-1 text-gray-700">
                          <p><span className="font-semibold">Reference:</span> {message.orderConfirmation.orderReference}</p>
                          <p><span className="font-semibold">Total:</span> {message.orderConfirmation.total?.toLocaleString()} ETB</p>
                          <p><span className="font-semibold">Payment:</span> Cash on Delivery</p>
                          <p><span className="font-semibold">Delivery to:</span> {message.orderConfirmation.deliveryAddress?.area}, {message.orderConfirmation.deliveryAddress?.region}</p>
                        </div>
                        <button
                          onClick={() => onNavigate && onNavigate('trackOrder')}
                          className="mt-2 w-full bg-jiji-green text-white text-xs py-1.5 rounded-lg hover:bg-green-700 transition"
                        >
                          Track Your Order
                        </button>
                      </div>
                    )}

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
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center shadow-md">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white rounded-2xl px-4 py-3 shadow-md border border-gray-100 flex items-center space-x-2">
                    <div className="flex space-x-1 items-center">
                      <div className="w-2.5 h-2.5 bg-jiji-green rounded-full animate-bounce"></div>
                      <div className="w-2.5 h-2.5 bg-jiji-green rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                      <div className="w-2.5 h-2.5 bg-jiji-green rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                    </div>
                    <span className="text-xs text-gray-400">Searching products…</span>
                  </div>
t                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0">
              <p className="text-xs text-gray-400 mb-2 font-medium flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-orange-400" /><span>Try asking:</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q)}
                    className="text-left text-xs p-2 bg-jiji-green-light hover:bg-green-100 text-gray-800 rounded-xl border border-green-200 hover:border-jiji-green transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-100 rounded-b-2xl flex-shrink-0">
            <div className="flex space-x-2 items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-jiji-green focus:border-transparent transition bg-gray-50 focus:bg-white placeholder-gray-400"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setMode('voice')}
                title="Switch to Voice"
                className="p-2.5 rounded-xl bg-jiji-green-light hover:bg-green-100 text-jiji-green hover:text-jiji-green-dark border border-green-200 hover:border-jiji-green transition hover:scale-105"
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className={`bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-2.5 rounded-xl transition shadow-md hover:scale-105 disabled:scale-100 ${sendAnim ? 'animate-pulse' : ''}`}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </form>
        </>
      )}

      {/* Complaint panel */}
      {mode === 'complaint' && (
        <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-gray-50 to-white min-h-0">

          {/* Step: submitted */}
          {complaintStep === 'submitted' && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-8">
              <div className="bg-green-100 p-4 rounded-full">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Complaint Submitted!</h3>
              <p className="text-gray-600 text-sm">Your complaint has been forwarded to our support team.</p>
              <div className="bg-jiji-green text-white rounded-lg px-4 py-3 w-full">
                <p className="text-xs opacity-80">Your complaint reference</p>
                <p className="text-xl font-bold tracking-wide">{complaintRef}</p>
              </div>
              <p className="text-xs text-gray-500">Save this reference. You can ask the AI: <span className="italic">"Check my complaint {complaintRef}"</span></p>
              <button onClick={resetComplaint} className="text-sm text-jiji-green hover:underline">Submit another complaint</button>
            </div>
          )}

          {/* Step: category */}
          {complaintStep === 'category' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-1">File a Complaint</h3>
                <p className="text-sm text-gray-500">Select the category that best describes your issue:</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COMPLAINT_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => { setComplaintCategory(cat.id); setComplaintStep('details'); }}
                    className="text-left px-3 py-2.5 rounded-xl border border-gray-200 bg-white hover:border-jiji-green hover:bg-green-50 text-sm text-gray-700 transition-all duration-150"
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step: details */}
          {complaintStep === 'details' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <button onClick={() => setComplaintStep('category')} className="text-gray-400 hover:text-gray-700 text-xs">← Back</button>
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                  {COMPLAINT_CATEGORIES.find(c => c.id === complaintCategory)?.label}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Describe your issue <span className="text-red-500">*</span></label>
                <textarea
                  value={complaintText}
                  onChange={e => setComplaintText(e.target.value)}
                  placeholder="Tell us exactly what happened..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-jiji-green focus:border-transparent resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Reference (optional)</label>
                <input
                  type="text"
                  value={complaintOrderRef}
                  onChange={e => setComplaintOrderRef(e.target.value)}
                  placeholder="e.g. ORD-20261225-001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-jiji-green"
                />
              </div>
              <button
                onClick={() => { if (complaintText.trim()) setComplaintStep('contact'); else setComplaintError('Please describe your complaint'); }}
                className="w-full bg-jiji-green text-white py-2.5 rounded-lg font-medium text-sm hover:bg-green-700 transition"
              >
                Continue →
              </button>
              {complaintError && <p className="text-red-500 text-xs">{complaintError}</p>}
            </div>
          )}

          {/* Step: contact */}
          {complaintStep === 'contact' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <button onClick={() => setComplaintStep('details')} className="text-gray-400 hover:text-gray-700 text-xs">← Back</button>
                <span className="text-xs text-gray-500">Almost done — we need your contact info</span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input
                  type="text"
                  value={complaintName}
                  onChange={e => setComplaintName(e.target.value)}
                  placeholder="Abebe Kebede"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-jiji-green"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="tel"
                  value={complaintPhone}
                  onChange={e => setComplaintPhone(e.target.value)}
                  placeholder="0912345678"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-jiji-green"
                />
                <p className="text-xs text-gray-500 mt-1">Used to verify your complaint and send updates</p>
              </div>
              {complaintError && <p className="text-red-500 text-xs">{complaintError}</p>}
              <button
                onClick={submitComplaint}
                disabled={complaintLoading}
                className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white py-2.5 rounded-lg font-medium text-sm transition flex items-center justify-center gap-2"
              >
                {complaintLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : '📨 Submit Complaint'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Voice panel */}
      {mode === 'voice' && (
        <VoicePanel
          onAddToCart={onAddToCart}
          onRemoveFromCart={onRemoveFromCart}
          onUpdateQuantity={onUpdateQuantity}
          onFilterProducts={onFilterProducts}
          onNavigate={onNavigate}
          onOrderComplete={onOrderComplete}
          cart={cart}
          sessionId={sessionId}
        />
      )}
    </div>
  );
}

export default FloatingChat;
