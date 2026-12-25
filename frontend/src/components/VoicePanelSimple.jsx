import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Globe, Loader, Pause, Play, RotateCcw } from 'lucide-react';
import { API_BASE } from '../services/api';

function VoicePanel({ 
  onAddToCart, 
  onRemoveFromCart,
  onUpdateQuantity,
  onFilterProducts, 
  onNavigate, 
  sessionId 
}) {
  // Debug: Log props
  console.log('🔍 VoicePanel mounted with props:', {
    hasOnAddToCart: !!onAddToCart,
    hasOnRemoveFromCart: !!onRemoveFromCart,
    hasOnUpdateQuantity: !!onUpdateQuantity,
    hasOnFilterProducts: !!onFilterProducts,
    hasOnNavigate: !!onNavigate,
    sessionId,
    onFilterProductsType: typeof onFilterProducts,
    onNavigateType: typeof onNavigate
  });

  // Store refs to prevent closure issues
  const onFilterProductsRef = useRef(onFilterProducts);
  const onNavigateRef = useRef(onNavigate);
  const onAddToCartRef = useRef(onAddToCart);
  const onRemoveFromCartRef = useRef(onRemoveFromCart);
  const onUpdateQuantityRef = useRef(onUpdateQuantity);
  
  useEffect(() => {
    onFilterProductsRef.current = onFilterProducts;
    onNavigateRef.current = onNavigate;
    onAddToCartRef.current = onAddToCart;
    onRemoveFromCartRef.current = onRemoveFromCart;
    onUpdateQuantityRef.current = onUpdateQuantity;
  }, [onFilterProducts, onNavigate, onAddToCart, onRemoveFromCart, onUpdateQuantity]);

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

  // Step 1 — refs to control the currently playing chunk
  const currentSourceRef = useRef(null);
  const currentCtxRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false); // ref mirror so closures always see current value
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Execute function calls from Gemini
  const executeFunctionCall = async (functionCall) => {
    const { name, args } = functionCall;
    console.log('🔧 Executing function:', name, args);
    
    try {
      switch (name) {
        case 'search_products':
          const searchResponse = await fetch(`${API_BASE}/products`);
          const { products } = await searchResponse.json();
          
          let filtered = products;
          let filterDescription = '';
          
          // Apply filters
          if (args.query) {
            const query = args.query.toLowerCase();
            filtered = filtered.filter(p => 
              p.name.toLowerCase().includes(query) ||
              p.category.toLowerCase().includes(query) ||
              p.description.toLowerCase().includes(query) ||
              p.subcategory?.toLowerCase().includes(query)
            );
            filterDescription = args.query;
          }
          
          if (args.maxPrice && args.minPrice) {
            filtered = filtered.filter(p => p.price >= args.minPrice && p.price <= args.maxPrice);
            filterDescription = `${args.minPrice.toLocaleString()} - ${args.maxPrice.toLocaleString()} ETB`;
          } else if (args.maxPrice) {
            filtered = filtered.filter(p => p.price <= args.maxPrice);
            filterDescription = `under ${args.maxPrice.toLocaleString()} ETB`;
          } else if (args.minPrice) {
            filtered = filtered.filter(p => p.price >= args.minPrice);
            filterDescription = `above ${args.minPrice.toLocaleString()} ETB`;
          }
          
          if (args.category) {
            filtered = filtered.filter(p => p.category.toLowerCase() === args.category.toLowerCase());
            filterDescription = filterDescription ? `${filterDescription} in ${args.category}` : args.category;
          }
          
          console.log('🔍 Filtered products:', filtered.length, 'with filter:', filterDescription);
          console.log('📋 Filtered products list:', filtered.map(p => p.name));
          
          const filterProductsFn = onFilterProductsRef.current || onFilterProducts;
          const navigateFn = onNavigateRef.current || onNavigate;
          
          console.log('🔧 Functions check:', {
            filterProductsFn: typeof filterProductsFn,
            navigateFn: typeof navigateFn,
            hasRef: !!onFilterProductsRef.current,
            hasProp: !!onFilterProducts
          });
          
          if (filterProductsFn) {
            console.log('🚀 CALLING onFilterProducts NOW with:', {
              productCount: filtered.length,
              label: filterDescription || 'search results'
            });
            filterProductsFn(filtered, filterDescription || 'search results');
            console.log('✅ onFilterProducts called with label:', filterDescription);
          } else {
            console.error('❌ ❌ ❌ onFilterProducts is NOT AVAILABLE! Ref:', onFilterProductsRef.current, 'Prop:', onFilterProducts);
          }
          
          if (navigateFn) {
            console.log('🚀 CALLING onNavigate NOW to products page');
            navigateFn('products');
            console.log('✅ onNavigate called to products page');
          } else {
            console.error('❌ ❌ ❌ onNavigate is NOT AVAILABLE! Ref:', onNavigateRef.current, 'Prop:', onNavigate);
          }
          
          return {
            success: true,
            productsFound: filtered.length,
            products: filtered.slice(0, 5).map(p => ({
              id: p.id, name: p.name, price: p.price, stock: p.stock, category: p.category
            }))
          };
        
        case 'add_to_cart':
          console.log('🛒 add_to_cart: Starting with args:', args);
          const productResponse = await fetch(`${API_BASE}/products/${args.productId}`);
          if (!productResponse.ok) return { success: false, error: 'Product not found' };
          const { product } = await productResponse.json();
          console.log('✅ Product fetched:', product.name);
          
          const addToCartFn = onAddToCartRef.current || onAddToCart;
          if (addToCartFn) {
            console.log('🛒 Calling onAddToCart with:', args.productId, args.quantity || 1);
            addToCartFn(args.productId, args.quantity || 1);
            console.log('✅ onAddToCart completed');
          } else {
            console.log('❌ onAddToCart is not defined!');
          }
          
          console.log('📡 Posting to backend cart...');
          await fetch(`${API_BASE}/cart/${sessionId}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: args.productId, quantity: args.quantity || 1 })
          });
          console.log('✅ Backend cart updated');
          
          return { success: true, productName: product.name, price: product.price, quantity: args.quantity || 1 };
        
        case 'get_cart':
          const cartResponse = await fetch(`${API_BASE}/cart/${sessionId}`);
          const { cart } = await cartResponse.json();
          return { success: true, itemCount: cart.items?.length || 0, total: cart.total || 0, items: cart.items || [] };
        
        case 'update_cart_quantity':
          console.log('🔄 update_cart_quantity: Starting with args:', args);
          
          const removeFromCartFn = onRemoveFromCartRef.current || onRemoveFromCart;
          const updateQuantityFn = onUpdateQuantityRef.current || onUpdateQuantity;
          
          // If quantity is 0 or less, remove the item
          if (args.quantity <= 0) {
            console.log('⚠️ Quantity is 0 or less, removing item');
            await fetch(`${API_BASE}/cart/${sessionId}/items/${args.productId}`, { method: 'DELETE' });
            if (removeFromCartFn) {
              removeFromCartFn(args.productId);
              console.log('✅ onRemoveFromCart called');
            }
            return { success: true, action: 'removed', productId: args.productId };
          }
          
          // Update quantity
          if (updateQuantityFn) {
            console.log('🔄 Calling onUpdateQuantity with:', args.productId, args.quantity);
            updateQuantityFn(args.productId, args.quantity);
            console.log('✅ onUpdateQuantity completed');
          } else {
            console.log('❌ onUpdateQuantity is not defined!');
          }
          
          // Update backend
          console.log('📡 Updating backend cart quantity...');
          await fetch(`${API_BASE}/cart/${sessionId}/items/${args.productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: args.quantity })
          });
          console.log('✅ Backend cart quantity updated');
          
          return { success: true, action: 'updated', productId: args.productId, newQuantity: args.quantity };
        
        case 'remove_from_cart':
          console.log('🗑️ remove_from_cart: Starting with args:', args);
          await fetch(`${API_BASE}/cart/${sessionId}/items/${args.productId}`, { method: 'DELETE' });
          const removeCartFn = onRemoveFromCartRef.current || onRemoveFromCart;
          if (removeCartFn) {
            removeCartFn(args.productId);
            console.log('✅ onRemoveFromCart called');
          }
          return { success: true, productId: args.productId };
        
        default:
          return { error: 'Unknown function' };
      }
    } catch (error) {
      console.error('❌ Function execution error:', error);
      return { error: error.message };
    }
  };

  useEffect(() => {
    connectToGemini();
    return () => cleanup();
  }, [language]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const connectToGemini = async () => {
    try {
      setStatus('Connecting...');
      const response = await fetch(`${API_BASE}/gemini/key`);
      const { apiKey } = await response.json();
      
      console.log('🔄 Connecting with gemini-live-1');
      
      const ws = new WebSocket(
        `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`
      );
      
      ws.onopen = () => {
        console.log('✅ Connected');
        
        const systemPrompt = language === 'am'
          ? `አንተ የአጋዘ ኤጀንት የኢ-ኮመርስ የግዢ ረዳት ነህ። ተጠቃሚዎች ምርቶችን ሲፈልጉ search_products function ተጠቀም። ምርቶች በዋናው ገጽ ይታያሉ။ የመግዣ ቅጥያ ብዛት ለመቀየር update_cart_quantity ተጠቀም። ምርት ለማስወግድ remove_from_cart ተጠቀም።`
          : `You are Agazhe shopping assistant. Use search_products for product queries - products appear on main page. When user wants to change quantity like "remove 2 items" or "reduce by 3": FIRST call get_cart to see current quantity, calculate the new total (current minus requested), THEN call update_cart_quantity with that new number. To remove items completely, use remove_from_cart. Always check cart first before updating quantities.`;
        
        ws.send(JSON.stringify({
          setup: {
            model: 'models/gemini-live-1',
            tools: [{
              functionDeclarations: [
                {
                  name: "search_products",
                  description: "Search products - use for ANY query about finding products",
                  parameters: {
                    type: "object",
                    properties: {
                      query: { type: "string" },
                      maxPrice: { type: "number" },
                      minPrice: { type: "number" },
                      category: { type: "string" }
                    }
                  }
                },
                {
                  name: "add_to_cart",
                  description: "Add product to cart",
                  parameters: {
                    type: "object",
                    properties: {
                      productId: { type: "integer" },
                      quantity: { type: "integer" }
                    },
                    required: ["productId"]
                  }
                },
                {
                  name: "get_cart",
                  description: "Get cart contents",
                  parameters: { type: "object", properties: {} }
                },
                {
                  name: "update_cart_quantity",
                  description: "Update the quantity of a product in cart to a specific number. IMPORTANT: To reduce quantity, first use get_cart to find current quantity, calculate new total, then call this. Example: user says 'remove 2', current is 6, so call with quantity=4.",
                  parameters: {
                    type: "object",
                    properties: {
                      productId: { type: "integer", description: "Product ID" },
                      quantity: { type: "integer", description: "New total quantity (not the change amount)" }
                    },
                    required: ["productId", "quantity"]
                  }
                },
                {
                  name: "remove_from_cart",
                  description: "Remove a product completely from cart",
                  parameters: {
                    type: "object",
                    properties: {
                      productId: { type: "integer", description: "Product ID to remove" }
                    },
                    required: ["productId"]
                  }
                }
              ]
            }],
            generationConfig: {
              responseModalities: 'audio',
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } }
            },
            systemInstruction: { parts: [{ text: systemPrompt }] }
          }
        }));
        setStatus('Setup sent...');
      };
      
      ws.onmessage = async (event) => {
        try {
          const text = event.data instanceof Blob ? await event.data.text() : event.data;
          const response = JSON.parse(text);
          console.log('📥', response);
          
          if (response.error) {
            console.error('❌', response.error);
            setStatus('Error');
            setIsConnected(false);
            setTranscript(prev => [...prev, { role: 'assistant', text: `⚠️ ${response.error.message}` }]);
            return;
          }
          
          if (response.setupComplete) {
            console.log('✅ Setup complete');
            setIsConnected(true);
            setStatus('Ready');
            setTranscript(prev => [...prev, {
              role: 'assistant',
              text: language === 'am' ? 'ሰላም! ምን እርዳዎታለሁ?' : 'Hello! What can I help you find?'
            }]);
          }
          
          if (response.toolCall) {
            console.log('🔧 Tool call:', response.toolCall);
            const calls = response.toolCall.functionCalls || [];
            
            for (const call of calls) {
              const result = await executeFunctionCall(call);
              console.log('✅ Result:', result);
              
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  toolResponse: {
                    functionResponses: [{ id: call.id, name: call.name, response: result }]
                  }
                }));
              }
              
              setTranscript(prev => [...prev, { 
                role: 'system', 
                text: call.name === 'search_products' ? '🔍 Searching...' : '🛒 Processing...', 
                action: true 
              }]);
            }
          }
          
          if (response.serverContent) {
            const parts = response.serverContent.modelTurn?.parts || [];
            for (const part of parts) {
              if (part.inlineData?.mimeType?.startsWith('audio/pcm')) {
                await playAudioChunk(part.inlineData.data);
              }
              if (part.text) {
                setTranscript(prev => [...prev, { role: 'assistant', text: part.text }]);
              }
            }
          }
        } catch (e) {
          console.error('Parse error:', e);
        }
      };
      
      ws.onerror = () => setStatus('Error');
      ws.onclose = () => { setIsConnected(false); setStatus('Disconnected'); };
      wsRef.current = ws;
      
    } catch (error) {
      console.error('❌ Failed:', error);
      setStatus('Failed');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, sampleRate: 16000 } });
      audioStreamRef.current = stream;
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      processor.onaudioprocess = (e) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
        const inputData = e.inputBuffer.getChannelData(0);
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
      setStatus('Mic denied');
    }
  };

  const stopRecording = () => {
    audioStreamRef.current?.getTracks().forEach(t => t.stop());
    processorRef.current?.disconnect();
    audioContextRef.current?.close();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ clientContent: { turnComplete: true } }));
    }
    setIsRecording(false);
    setStatus('Processing...');
  };

  const playAudioChunk = async (base64Audio) => {
    if (isMuted) return;
    playbackQueueRef.current.push(base64Audio);
    // use ref — not state — so closure always sees current value
    if (!isPlayingRef.current && !isPausedRef.current) processPlaybackQueue();
  };

  const processPlaybackQueue = async () => {
    if (!playbackQueueRef.current.length || isPausedRef.current) {
      isPlayingRef.current = false;
      setIsSpeaking(false);
      return;
    }
    isPlayingRef.current = true;
    setIsSpeaking(true);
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
      currentSourceRef.current = src;
      currentCtxRef.current = ctx;
      src.onended = () => {
        currentSourceRef.current = null;
        currentCtxRef.current = null;
        ctx.close();
        processPlaybackQueue(); // closure-safe because it checks isPausedRef
      };
      src.start();
    } catch { processPlaybackQueue(); }
  };

  // Step 3 — pause: stop current chunk + clear queue
  const pauseAudio = () => {
    isPausedRef.current = true;
    setIsPaused(true);
    try { currentSourceRef.current?.stop(); } catch {}
    currentSourceRef.current = null;
    currentCtxRef.current?.close().catch(() => {});
    currentCtxRef.current = null;
    playbackQueueRef.current = [];
    isPlayingRef.current = false;
    setIsSpeaking(false);
  };

  // Step 4 — resume: clear flag; new chunks will play
  const resumeAudio = () => {
    isPausedRef.current = false;
    setIsPaused(false);
  };

  const togglePause = () => {
    if (isPausedRef.current) resumeAudio();
    else pauseAudio();
  };

  // Restart — stop everything, reset state, reconnect fresh
  const restartSession = () => {
    // Stop audio immediately
    isPausedRef.current = true;
    try { currentSourceRef.current?.stop(); } catch {}
    currentSourceRef.current = null;
    currentCtxRef.current?.close().catch(() => {});
    currentCtxRef.current = null;
    playbackQueueRef.current = [];
    isPlayingRef.current = false;

    // Stop mic if recording
    audioStreamRef.current?.getTracks().forEach(t => t.stop());
    audioStreamRef.current = null;
    processorRef.current?.disconnect();
    processorRef.current = null;
    audioContextRef.current?.close().catch(() => {});
    audioContextRef.current = null;

    // Close WebSocket
    wsRef.current?.close();
    wsRef.current = null;

    // Reset all state
    setIsConnected(false);
    setIsRecording(false);
    setIsSpeaking(false);
    setIsPaused(false);
    isPausedRef.current = false;
    setTranscript([]);
    setStatus('Restarting...');

    // Reconnect after a short delay
    setTimeout(() => connectToGemini(), 300);
  };

  const cleanup = () => {
    stopRecording();
    wsRef.current?.close();
    playbackQueueRef.current = [];
    isPlayingRef.current = false;
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50 to-white">
        {!isConnected && transcript.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full">
            <Loader className="w-8 h-8 text-orange-400 animate-spin mb-3" />
            <p className="text-sm text-gray-500">Connecting to Gemini Voice...</p>
          </div>
        )}
        {transcript.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${
              msg.role === 'user'
                ? 'bg-jiji-green text-white shadow-lg'
                : msg.role === 'system' && msg.action
                ? 'bg-jiji-green-light text-gray-800 italic border border-green-200'
                : 'bg-white text-gray-800 shadow-md border'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={transcriptEndRef} />
      </div>

      <div className="p-4 bg-white border-t flex-shrink-0">
        {isConnected && transcript.length <= 2 && (
          <div className="mb-3 bg-orange-50 rounded-lg p-3">
            <p className="text-xs font-semibold text-orange-800 mb-2">💡 Try:</p>
            <div className="text-xs text-gray-700 space-y-1">
              <p>• "Show me smartphones"</p>
              <p>• "Find laptops under 100,000 birr"</p>
              <p>• "Add Samsung to cart"</p>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => { setLanguage(l => l === 'en' ? 'am' : 'en'); setTranscript([]); cleanup(); }}
            disabled={!isConnected}
            className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-800 disabled:opacity-40"
          >
            <Globe className="w-4 h-4" />
            <span>{language === 'en' ? 'EN' : 'አማ'}</span>
          </button>

          {/* Pause/Resume button */}
          {(isSpeaking || isPaused) ? (
            <button
              onClick={togglePause}
              title={isPaused ? 'Resume' : 'Pause AI'}
              className={`p-3 rounded-full shadow-md transition hover:scale-110 ${
                isPaused
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-orange-400 hover:bg-orange-500'
              }`}
            >
              {isPaused
                ? <Play className="w-5 h-5 text-white" />
                : <Pause className="w-5 h-5 text-white" />
              }
            </button>
          ) : (
            <div className="w-11" />
          )}

          {/* Main mic button */}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!isConnected}
            className={`p-5 rounded-full shadow-lg transition hover:scale-110 disabled:opacity-50 ${
              isRecording ? 'bg-red-500 animate-pulse' : 'bg-jiji-orange'
            }`}
          >
            {isRecording ? <MicOff className="w-7 h-7 text-white" /> : <Mic className="w-7 h-7 text-white" />}
          </button>

          {/* Restart button */}
          <button
            onClick={restartSession}
            title="Restart — clear conversation and reconnect"
            className="p-2.5 rounded-full bg-gray-100 hover:bg-red-100 text-gray-400 hover:text-red-500 transition hover:scale-110"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button onClick={() => setIsMuted(m => !m)} className="text-gray-400 hover:text-gray-700">
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
        
        <p className="text-center text-xs text-gray-500">
          {isConnected
            ? isPaused
              ? '⏸ Paused — tap ▶ to resume'
              : isSpeaking
              ? '🔊 Speaking…'
              : isRecording
              ? '🎤 Listening...'
              : 'Tap mic to speak'
            : status === 'Restarting...'
            ? '🔄 Restarting...'
            : status}
        </p>
        <p className="text-center text-xs text-jiji-green font-medium mt-1">✨ Gemini Voice</p>
        <p className="text-center text-xs text-gray-400">Products appear on main page</p>
      </div>
    </div>
  );
}

export default VoicePanel;
