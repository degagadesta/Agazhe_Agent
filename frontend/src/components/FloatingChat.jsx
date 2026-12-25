import { useState, useRef, useEffect } from 'react';
import {
  Send, Loader2, Bot, User, X, History, Trash2, Download,
  Sparkles, Mic, MicOff, Volume2, VolumeX, Globe, Loader, MessageSquare
} from 'lucide-react';
import api from '../services/api';
import { v4 as uuidv4 } from '../utils/uuid';
import ProductCard from './ProductCard';

/* ─────────────────────────────────────────────
   VOICE PANEL
───────────────────────────────────────────── */
function VoicePanel() {
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [language, setLanguage] = useState('en');
  const [transcript, setTranscript] = useState([]);
  const [status, setStatus] = useState('Initializing...');
  const wsRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioStreamRef = useRef(null);
  const processorRef = useRef(null);
  const playbackQueueRef = useRef([]);
  const isPlayingRef = useRef(false);
  const transcriptEndRef = useRef(null);

  useEffect(() => {
    connectToGemini();
    return () => cleanup();
  }, [language]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const connectToGemini = async () => {
    try {
      setStatus('Connecting to Gemini...');
      const response = await fetch('http://localhost:5000/api/gemini/key');
      const { apiKey } = await response.json();
      const ws = new WebSocket(
        `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`
      );
      ws.onopen = () => {
        const systemPrompt = language === 'am'
          ? 'You are a helpful Ethiopian e-commerce shopping assistant. Respond in Amharic (አማርኛ). Help users find products, navigate the store, and place orders. Be friendly and conversational in Amharic.'
          : 'You are a helpful e-commerce shopping assistant. Help users find products, navigate the store, and place orders. Be friendly, conversational, and concise.';
        ws.send(JSON.stringify({
          setup: {
            model: 'models/gemini-live-1',
            generationConfig: {
              responseModalities: 'audio',
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } }
            },
            systemInstruction: { parts: [{ text: systemPrompt }] }
          }
        }));
        setStatus('Sent setup request...');
      };
      ws.onmessage = async (event) => {
        let response;
        try {
          const text = event.data instanceof Blob ? await event.data.text() : event.data;
          response = JSON.parse(text);
        } catch { return; }
        if (response.error) {
          setStatus(`Error: ${response.error.message || 'Unknown error'}`);
          setIsConnected(false);
          setTranscript(prev => [...prev, { role: 'assistant', text: `⚠ ${response.error.message}` }]);
          return;
        }
        if (response.setupComplete) {
          setIsConnected(true);
          setStatus('Ready to listen');
          setTranscript(prev => [...prev, {
            role: 'assistant',
            text: language === 'am' ? 'ሰላም! ምን እርዳዎታለሁ?' : 'Hello! How can I help you today?'
          }]);
        }
        if (response.serverContent) {
          for (const part of (response.serverContent.modelTurn?.parts || [])) {
            if (part.inlineData?.mimeType?.startsWith('audio/pcm')) await playAudioChunk(part.inlineData.data);
            if (part.text) setTranscript(prev => [...prev, { role: 'assistant', text: part.text }]);
          }
        }
      };
      ws.onerror = () => setStatus('Connection error');
      ws.onclose = () => { setIsConnected(false); setStatus('Disconnected'); };
      wsRef.current = ws;
    } catch {
      setStatus('Failed to connect');
    }
  };

  const startRecording = async () => {
    try {
      setStatus('Requesting microphone...');
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, sampleRate: 16000, echoCancellation: true, noiseSuppression: true }
      });
      audioStreamRef.current = stream;
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      let chunkCount = 0;
      processor.onaudioprocess = (e) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
        const inputData = e.inputBuffer.getChannelData(0);
        const hasAudio = inputData.some(s => Math.abs(s) > 0.01);
        if (!hasAudio && chunkCount < 5) return;
        chunkCount++;
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        const bytes = new Uint8Array(pcm16.buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
        wsRef.current.send(JSON.stringify({
          realtimeInput: { mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: btoa(binary) }] }
        }));
      };
      source.connect(processor);
      processor.connect(audioContextRef.current.destination);
      processorRef.current = processor;
      setIsRecording(true);
      setStatus('Listening...');
    } catch {
      setStatus('Microphone access denied');
    }
  };

  const stopRecording = () => {
    audioStreamRef.current?.getTracks().forEach(t => t.stop());
    audioStreamRef.current = null;
    processorRef.current?.disconnect();
    processorRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ clientContent: { turnComplete: true } }));
    }
    setIsRecording(false);
    setStatus('Processing...');
  };

  const playAudioChunk = async (base64Audio) => {
    if (isMuted) return;
    playbackQueueRef.current.push(base64Audio);
    if (!isPlayingRef.current) processPlaybackQueue();
  };

  const processPlaybackQueue = async () => {
    if (!playbackQueueRef.current.length) { isPlayingRef.current = false; return; }
    isPlayingRef.current = true;
    const base64Audio = playbackQueueRef.current.shift();
    try {
      const binary = atob(base64Audio);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const pcm16 = new Int16Array(bytes.buffer);
      const ctx = new AudioContext({ sampleRate: 24000 });
      const buf = ctx.createBuffer(1, pcm16.length, 24000);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < pcm16.length; i++) ch[i] = pcm16[i] / 32768;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.onended = () => { ctx.close(); processPlaybackQueue(); };
      src.start();
    } catch { processPlaybackQueue(); }
  };

  const cleanup = () => {
    stopRecording();
    wsRef.current?.close();
    wsRef.current = null;
    playbackQueueRef.current = [];
    isPlayingRef.current = false;
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 animate-fadeIn">
      {/* Transcript */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-orange-50/30 to-white min-h-0">
        {!isConnected && transcript.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Loader className="w-8 h-8 text-orange-400 animate-spin mb-3" />
            <p className="text-sm text-gray-500">Connecting to Gemini Voice...</p>
          </div>
        )}
        {transcript.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end animate-msg-right' : 'justify-start animate-msg-left'}`}>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${msg.role === 'user'
              ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
              : 'bg-white text-gray-800 shadow-md border border-gray-100'
              }`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={transcriptEndRef} />
      </div>

      {/* Voice Controls */}
      <div className="p-4 bg-white border-t border-gray-100 rounded-b-2xl flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => { setLanguage(l => l === 'en' ? 'am' : 'en'); setTranscript([]); cleanup(); }}
            disabled={!isConnected}
            className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-800 disabled:opacity-40 transition"
          >
            <Globe className="w-4 h-4" />
            <span>{language === 'en' ? 'EN' : 'አማ'}</span>
          </button>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!isConnected}
            className={`p-5 rounded-full shadow-lg transition-all duration-200 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed ${isRecording
              ? 'bg-red-500 hover:bg-red-600 animate-pulse'
              : 'bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'
              }`}
          >
            {isRecording ? <MicOff className="w-7 h-7 text-white" /> : <Mic className="w-7 h-7 text-white" />}
          </button>

          <button onClick={() => setIsMuted(m => !m)} className="text-gray-400 hover:text-gray-700 transition">
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-center text-xs text-gray-500">
          {isConnected ? (isRecording ? '🎤 Listening… speak naturally' : 'Tap the mic to speak') : status}
        </p>
        <p className="text-center text-xs text-orange-500 font-medium mt-1">✨ Gemini 2.0 Voice</p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN FLOATING CHAT WINDOW
───────────────────────────────────────────── */
function FloatingChat({ onClose, onNavigate, onSelectProduct, onAddToCart }) {
  const [mode, setMode] = useState('chat');
  const [selectedProduct, setSelectedProduct] = useState(null);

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

  const handleViewDetails = (product) => {
    console.log('handleViewDetails called with:', product);
    // Use the existing navigation system
    if (onSelectProduct) {
      console.log('Calling onSelectProduct with product.id:', product.id);
      onSelectProduct(product.id);
    }
    // Close the chat
    onClose();
  };

  const handleAddToCart = (product) => {
    // Use the existing add to cart function
    if (onAddToCart) {
      onAddToCart(product.id, 1);
    }
    // Show confirmation in chat
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `✅ Added ${product.name} to your cart!`,
      timestamp: new Date().toISOString()
    }]);
  };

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
      const response = await api.sendMessage(userMessage, sessionId);

      // Show cart notification if cart was updated
      if (response.cart) {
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

      setIsLoading(false);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm having trouble connecting. Make sure the backend is running on port 5000.",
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
      <div className="header-shimmer text-white p-4 rounded-t-2xl flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm avatar-ring">
            {mode === 'voice' ? <Mic className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h3 className="font-semibold tracking-wide">
                {mode === 'voice' ? 'Voice Assistant' : 'AI Shopping Assistant'}
              </h3>
              <Sparkles className="w-3.5 h-3.5 text-yellow-200 animate-pulse" />
            </div>
            <div className="flex items-center space-x-1 mt-0.5">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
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
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 text-xs font-medium transition-all duration-200 ${mode === 'chat' ? 'text-orange-600 border-b-2 border-orange-500' : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat</span>
        </button>
        <button
          onClick={() => setMode('voice')}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2.5 text-xs font-medium transition-all duration-200 ${mode === 'voice' ? 'text-orange-600 border-b-2 border-orange-500' : 'text-gray-400 hover:text-gray-600'
            }`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Voice</span>
        </button>
      </div>

      {/* History panel */}
      {mode === 'chat' && showHistory && (
        <div className="bg-orange-50 p-3 border-b border-orange-100 animate-fadeIn flex-shrink-0">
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
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-orange-50/30 to-white min-h-0">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end animate-msg-right' : 'justify-start animate-msg-left'}`}
              >
                <div className={`flex space-x-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${message.role === 'user' ? 'bg-gradient-to-br from-orange-500 to-red-500' : 'bg-gradient-to-br from-gray-700 to-gray-900'
                    }`}>
                    {message.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                  </div>
                  <div>
                    <div className={`rounded-2xl px-3.5 py-2.5 ${message.role === 'user'
                      ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                      : 'bg-white text-gray-800 shadow-md border border-gray-100'
                      }`}>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                    </div>

                    {/* Display product cards if present */}
                    {message.products && message.products.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {message.products.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            compact={true}
                            onViewDetails={handleViewDetails}
                            onAddToCart={handleAddToCart}
                          />
                        ))}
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

          {messages.length === 1 && (
            <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0 animate-slideUp">
              <p className="text-xs text-gray-400 mb-2 font-medium flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-orange-400" /><span>Try asking:</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {suggestedQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(q)}
                    style={{ animationDelay: `${i * 60}ms` }}
                    className="chip-hover text-left text-xs p-2 bg-orange-50 hover:bg-orange-100 text-orange-800 rounded-xl border border-orange-200 hover:border-orange-400 transition-all duration-200 hover:scale-[1.02] animate-fadeIn"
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
                className="flex-1 px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white placeholder-gray-400"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setMode('voice')}
                title="Switch to Voice"
                className="p-2.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-500 hover:text-orange-700 border border-orange-200 hover:border-orange-400 transition-all duration-200 hover:scale-105"
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className={`bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-300 disabled:to-gray-300 text-white p-2.5 rounded-xl transition-all duration-200 shadow-md hover:shadow-orange-300 hover:scale-105 disabled:scale-100 ${sendAnim ? 'animate-send-pop' : ''}`}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </form>
        </>
      )}

      {/* Voice panel */}
      {mode === 'voice' && <VoicePanel />}
    </div>
  );
}

export default FloatingChat;
