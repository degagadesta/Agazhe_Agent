import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Volume2, VolumeX, Globe, Loader } from 'lucide-react';

function GeminiVoiceAssistant({ 
  onClose, 
  onAddToCart, 
  onRemoveFromCart,
  onFilterProducts,
  onNavigate,
  sessionId 
}) {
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

  // Helper to execute function calls from Gemini
  const executeFunctionCall = async (functionCall) => {
    const { name, args } = functionCall;
    
    console.log('🔧 Executing function:', name, args);
    
    try {
      switch (name) {
        case 'search_products':
          // Fetch all products
          const searchResponse = await fetch('http://localhost:5000/api/products');
          const { products } = await searchResponse.json();
          
          // Filter products based on args
          let filtered = products;
          
          if (args.query) {
            const query = args.query.toLowerCase();
            filtered = filtered.filter(p => 
              p.name.toLowerCase().includes(query) ||
              p.category.toLowerCase().includes(query) ||
              p.description.toLowerCase().includes(query) ||
              p.subcategory?.toLowerCase().includes(query)
            );
          }
          
          if (args.maxPrice) {
            filtered = filtered.filter(p => p.price <= args.maxPrice);
          }
          
          if (args.minPrice) {
            filtered = filtered.filter(p => p.price >= args.minPrice);
          }
          
          if (args.category) {
            filtered = filtered.filter(p => 
              p.category.toLowerCase() === args.category.toLowerCase()
            );
          }
          
          // Update main UI with filtered products
          if (onFilterProducts) {
            onFilterProducts(filtered, args.query || args.category || 'search results');
          }
          
          // Navigate to products view
          if (onNavigate) {
            onNavigate('products');
          }
          
          return {
            success: true,
            productsFound: filtered.length,
            products: filtered.slice(0, 5).map(p => ({
              id: p.id,
              name: p.name,
              price: p.price,
              stock: p.stock,
              category: p.category
            }))
          };
        
        case 'add_to_cart':
          // Fetch product details to validate
          const productResponse = await fetch(`http://localhost:5000/api/products/${args.productId}`);
          if (!productResponse.ok) {
            return { success: false, error: 'Product not found' };
          }
          const { product } = await productResponse.json();
          
          // Add to cart via parent component
          if (onAddToCart) {
            onAddToCart(args.productId, args.quantity || 1);
          }
          
          // Also update backend cart
          await fetch(`http://localhost:5000/api/cart/${sessionId}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId: args.productId,
              quantity: args.quantity || 1
            })
          });
          
          return { 
            success: true, 
            productName: product.name,
            price: product.price,
            quantity: args.quantity || 1
          };
        
        case 'get_cart':
          const cartResponse = await fetch(`http://localhost:5000/api/cart/${sessionId}`);
          const { cart } = await cartResponse.json();
          
          return {
            success: true,
            itemCount: cart.items?.length || 0,
            total: cart.total || 0,
            items: cart.items || []
          };
        
        case 'remove_from_cart':
          await fetch(`http://localhost:5000/api/cart/${sessionId}/items/${args.productId}`, {
            method: 'DELETE'
          });
          
          if (onRemoveFromCart) {
            onRemoveFromCart(args.productId);
          }
          
          return { success: true };
        
        case 'compare_products':
          const compareResponse = await fetch('http://localhost:5000/api/products');
          const allProducts = await compareResponse.json();
          const compared = allProducts.products.filter(p => 
            args.productIds.includes(p.id)
          );
          
          return { 
            success: true,
            products: compared.map(p => ({
              id: p.id,
              name: p.name,
              price: p.price,
              specs: p.specs,
              stock: p.stock
            }))
          };
        
        case 'show_all_products':
          // Reset filters and show all products
          const allProductsResponse = await fetch('http://localhost:5000/api/products');
          const { products: allProds } = await allProductsResponse.json();
          
          if (onFilterProducts) {
            onFilterProducts(allProds, 'all products');
          }
          
          if (onNavigate) {
            onNavigate('products');
          }
          
          return {
            success: true,
            productsFound: allProds.length
          };
        
        default:
          return { error: 'Unknown function' };
      }
    } catch (error) {
      console.error('Function execution error:', error);
      return { error: error.message };
    }
  };

  // Initialize WebSocket connection to Gemini Live API
  useEffect(() => {
    connectToGemini();
    
    return () => {
      cleanup();
    };
  }, [language]);

  const connectToGemini = async () => {
    try {
      setStatus('Connecting to Gemini...');
      
      // Get API key from backend
      const response = await fetch('http://localhost:5000/api/gemini/key');
      const { apiKey } = await response.json();
      
      // Try multiple Live API models with fallback strategy
      const liveModels = [
        'models/gemini-live-1',
        'models/gemini-2.0-flash-exp',  // Primary: Latest Gemini 2.0 Flash Experimental
        'models/gemini-3.8-live',        // Fallback 2: Gemini Live 1
        'models/gemini-4-live'          // Fallback 3: Gemini 4 Live
      ];
      
      let modelToUse = liveModels[0]; // Start with gemini-2.0-flash-exp
      let modelIndex = 0;
      
      const tryConnectWithModel = (model) => {
        console.log(`🔄 Attempting connection with model: ${model}`);
        
        // Connect to Gemini Live API WebSocket (v1beta for Live models)
        const ws = new WebSocket(
          `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`
        );
        
        ws.onopen = () => {
          console.log(`✅ Connected to Gemini Live API WebSocket with ${model}`);
          
          // Send setup message with function declarations
          const systemPrompt = language === 'am' 
            ? `አንተ የአጋዘ ኤጀንት የኢ-ኮመርስ የግዢ ረዳት ነህ። 

የሚገኙ ምርቶች: ስማርትፎኖች፣ ላፕቶፖች፣ ጆሮ ማዳመጫዎች፣ ልብሶች፣ የቤት እቃዎች።

ተጠቃሚዎች ምርቶችን ሲፈልጉ:
1. search_products function ተጠቀም
2. ምርቶች በዋናው ገጽ ይታያሉ
3. ስለተገኙት ምርቶች ንገራቸው
4. ወደ ጋሪ ለመጨመር የተገኙትን ምርቶች አስታውሳቸው

በአማርኛ መልስ ስጥ። ተግባራዊ እና አጭር ሁን።`
            : `You are a shopping assistant for Agazhe Agent e-commerce platform.

Available product categories: Electronics (smartphones, laptops, headphones, TVs), Fashion, Home & Kitchen, Books.

IMPORTANT INSTRUCTIONS:
1. When users ask to search/filter/show products, ALWAYS use the search_products function
2. Products will appear on the main page (not in this chat)
3. After searching, tell users what products were found and that they can see them on the main page
4. If users ask to list/tell about products, still use search_products and describe what was found
5. For price-based queries, use maxPrice or minPrice parameters
6. When adding to cart, use product IDs from search results
7. Always confirm actions taken (added to cart, searched, etc.)

RESPONSE STYLE:
- Be conversational and helpful
- Mention prices in Ethiopian Birr (ETB)
- Keep responses concise (2-3 sentences)
- Always confirm when you've filtered products

Examples:
User: "Show me smartphones"
You: [Call search_products(query="smartphone")] "I found 5 smartphones and they're now displayed on the main page. We have Samsung, iPhone, and other options available."

User: "Add Samsung to my cart"
You: [Call add_to_cart(productId=1)] "Samsung Galaxy S24 Ultra (85,000 ETB) has been added to your cart!"

User: "Tell me about laptops under 100,000 birr"
You: [Call search_products(query="laptop", maxPrice=100000)] "I found 2 laptops under 100,000 ETB. Check them out on the main page - there's a Dell XPS available."`;
          
          const setupMessage = {
            setup: {
              model: model,
              
              // Function declarations for shopping actions
              tools: [{
                functionDeclarations: [
                  {
                    name: "search_products",
                    description: "Search and filter products in the catalog. Products will be displayed on the main page. Use this for ANY query about finding, showing, listing, or telling about products.",
                    parameters: {
                      type: "object",
                      properties: {
                        query: { 
                          type: "string", 
                          description: "Search query - product name, type, or keyword (e.g., 'smartphone', 'laptop', 'headphone')" 
                        },
                        category: { 
                          type: "string", 
                          description: "Product category - Electronics, Fashion, Home & Kitchen, Books" 
                        },
                        maxPrice: { 
                          type: "number", 
                          description: "Maximum price in Ethiopian Birr (ETB)" 
                        },
                        minPrice: { 
                          type: "number", 
                          description: "Minimum price in Ethiopian Birr (ETB)" 
                        }
                      }
                    }
                  },
                  {
                    name: "add_to_cart",
                    description: "Add a product to the shopping cart. Use product ID from search results.",
                    parameters: {
                      type: "object",
                      properties: {
                        productId: { 
                          type: "integer", 
                          description: "Product ID to add to cart" 
                        },
                        quantity: { 
                          type: "integer", 
                          description: "Quantity to add (default: 1)" 
                        }
                      },
                      required: ["productId"]
                    }
                  },
                  {
                    name: "get_cart",
                    description: "Get current shopping cart contents and total",
                    parameters: {
                      type: "object",
                      properties: {}
                    }
                  },
                  {
                    name: "remove_from_cart",
                    description: "Remove an item from the shopping cart",
                    parameters: {
                      type: "object",
                      properties: {
                        productId: { 
                          type: "integer", 
                          description: "Product ID to remove" 
                        }
                      },
                      required: ["productId"]
                    }
                  },
                  {
                    name: "compare_products",
                    description: "Compare specifications and prices of multiple products",
                    parameters: {
                      type: "object",
                      properties: {
                        productIds: { 
                          type: "array", 
                          items: { type: "integer" },
                          description: "Array of product IDs to compare"
                        }
                      },
                      required: ["productIds"]
                    }
                  },
                  {
                    name: "show_all_products",
                    description: "Display all available products on the main page",
                    parameters: {
                      type: "object",
                      properties: {}
                    }
                  }
                ]
              }],
              
              generationConfig: {
                responseModalities: 'audio',
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: 'Aoede' // Female voice
                    }
                  }
                }
              },
              systemInstruction: {
                parts: [{ text: systemPrompt }]
              }
            }
          };
          
          console.log('📤 Sending setup:', setupMessage);
          ws.send(JSON.stringify(setupMessage));
          
          setStatus('Sent setup request...');
        };
        
        ws.onmessage = async (event) => {
          // Handle both text and binary messages
          let response;
          
          if (event.data instanceof Blob) {
            // Binary data - convert to text
            const text = await event.data.text();
            console.log('📥 Received Blob, converted to text:', text);
            try {
              response = JSON.parse(text);
            } catch (e) {
              console.error('❌ Failed to parse Blob as JSON:', e);
              return;
            }
          } else {
            // Text data
            try {
              response = JSON.parse(event.data);
              console.log('📥 Received from Gemini:', response);
            } catch (e) {
              console.error('❌ Failed to parse message:', e, event.data);
              return;
            }
          }
          
          // Handle error responses with model fallback
          if (response.error) {
            console.error('❌ Gemini error:', response.error);
            
            // Check for rate limit or quota errors
            const errorMsg = response.error.message || '';
            const isRateLimit = errorMsg.includes('quota') || 
                                errorMsg.includes('rate') || 
                                errorMsg.includes('limit') ||
                                errorMsg.includes('RESOURCE_EXHAUSTED');
            
            if (isRateLimit && modelIndex < liveModels.length - 1) {
              // Try next model in fallback list
              modelIndex++;
              const nextModel = liveModels[modelIndex];
              console.log(`⚠️ Rate limit hit on ${model}, switching to ${nextModel}...`);
              
              setStatus(`Switching to ${nextModel}...`);
              ws.close();
              
              // Try with next model
              setTimeout(() => tryConnectWithModel(nextModel), 1000);
              return;
            }
            
            setStatus(`Error: ${errorMsg.substring(0, 50)}...`);
            setIsConnected(false);
            
            // Show error in transcript
            setTranscript(prev => [...prev, { 
              role: 'assistant', 
              text: `⚠️ ${isRateLimit ? 'Rate limit reached. ' : ''}Connection error: ${errorMsg}${isRateLimit && modelIndex >= liveModels.length - 1 ? ' All models exhausted.' : ''}`
            }]);
            return;
          }
          
          if (response.setupComplete) {
            console.log(`✅ Setup complete with ${model}`);
            setIsConnected(true);
            setStatus(`Ready (${model})`);
            
            // Add welcome message
            const welcomeMsg = language === 'am' 
              ? 'ሰላም! ምርቶችን ለመፈለግ ወይም ወደ ጋሪ ለመጨመር ንገረኝ።' 
              : 'Hello! Tell me what products you\'re looking for or ask me to add items to your cart.';
            setTranscript(prev => [...prev, { role: 'assistant', text: welcomeMsg }]);
          }
          
          // Handle function/tool calls
          if (response.toolCall) {
            console.log('🔧 Tool call received:', response.toolCall);
            const functionCalls = response.toolCall.functionCalls || [];
            
            for (const call of functionCalls) {
              // Execute the function
              const result = await executeFunctionCall(call);
              
              console.log('✅ Function result:', result);
              
              // Send result back to Gemini
              if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                wsRef.current.send(JSON.stringify({
                  toolResponse: {
                    functionResponses: [{
                      id: call.id,
                      name: call.name,
                      response: result
                    }]
                  }
                }));
              }
              
              // Show action in transcript
              let actionText = '';
              if (call.name === 'search_products') {
                actionText = `🔍 Searching for products...`;
              } else if (call.name === 'add_to_cart') {
                actionText = `🛒 Adding to cart...`;
              } else if (call.name === 'get_cart') {
                actionText = `📦 Checking cart...`;
              } else {
                actionText = `⚙️ ${call.name}...`;
              }
              
              setTranscript(prev => [...prev, {
                role: 'system',
                text: actionText,
                action: true
              }]);
            }
          }
          
          if (response.serverContent) {
            console.log('🎧 Received server content:', response.serverContent);
            const parts = response.serverContent.modelTurn?.parts || [];
            
            for (const part of parts) {
              // Handle audio response
              if (part.inlineData && part.inlineData.mimeType.startsWith('audio/pcm')) {
                console.log('🔊 Received audio chunk');
                const audioData = part.inlineData.data;
                await playAudioChunk(audioData);
              }
              
              // Handle text response (for transcript)
              if (part.text) {
                console.log('📝 Received text:', part.text);
                setTranscript(prev => [...prev, { role: 'assistant', text: part.text }]);
              }
            }
          }
        };
        
        ws.onerror = (error) => {
          console.error('❌ WebSocket error:', error);
          setStatus('Connection error');
          
          // Try fallback model if available
          if (modelIndex < liveModels.length - 1) {
            modelIndex++;
            const nextModel = liveModels[modelIndex];
            console.log(`⚠️ Connection error, trying ${nextModel}...`);
            setTimeout(() => tryConnectWithModel(nextModel), 1000);
          }
        };
        
        ws.onclose = () => {
          console.log(`🔌 Disconnected from Gemini (${model})`);
          setIsConnected(false);
          if (wsRef.current === ws) {
            setStatus('Disconnected');
          }
        };
        
        wsRef.current = ws;
      };
      
      // Start connection with first model
      tryConnectWithModel(modelToUse);
      
    } catch (error) {
      console.error('❌ Connection failed:', error);
      setStatus('Failed to connect');
    }
  };

  const startRecording = async () => {
    try {
      setStatus('Requesting microphone...');
      console.log('🎤 Starting recording...');
      
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true
        } 
      });
      
      console.log('✅ Microphone access granted');
      audioStreamRef.current = stream;
      
      // Create audio context
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 16000
      });
      
      console.log('✅ Audio context created, sample rate:', audioContextRef.current.sampleRate);
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      
      // Create script processor to capture audio chunks
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      let chunkCount = 0;
      processor.onaudioprocess = (e) => {
        // Use refs instead of state to avoid closure issues
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
          if (chunkCount === 0) {
            console.warn('⚠️ WebSocket not ready, state:', wsRef.current?.readyState);
          }
          return;
        }
        
        const inputData = e.inputBuffer.getChannelData(0);
        
        // Check if there's actual audio (not silence)
        const hasAudio = inputData.some(sample => Math.abs(sample) > 0.01);
        
        if (!hasAudio && chunkCount < 5) {
          // Skip silent chunks at start
          return;
        }
        
        const pcm16Data = convertFloat32ToPCM16(inputData);
        const base64Audio = arrayBufferToBase64(pcm16Data.buffer);
        
        // Log first few chunks
        if (chunkCount < 3) {
          console.log(`🎤 Sending audio chunk #${chunkCount}, length: ${base64Audio.length}, hasAudio: ${hasAudio}`);
        }
        chunkCount++;
        
        // Send audio chunk to Gemini
        try {
          wsRef.current.send(JSON.stringify({
            realtimeInput: {
              mediaChunks: [{
                mimeType: 'audio/pcm;rate=16000',
                data: base64Audio
              }]
            }
          }));
        } catch (error) {
          console.error('❌ Error sending audio:', error);
        }
      };
      
      source.connect(processor);
      processor.connect(audioContextRef.current.destination);
      
      processorRef.current = processor;
      setIsRecording(true);
      setStatus('Listening...');
      console.log('✅ Recording started, processor connected');
      
    } catch (error) {
      console.error('❌ Microphone error:', error);
      setStatus('Microphone access denied');
    }
  };

  const stopRecording = () => {
    console.log('🛑 Stopping recording...');
    
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
      audioStreamRef.current = null;
      console.log('✅ Microphone stream stopped');
    }
    
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
      console.log('✅ Processor disconnected');
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
      console.log('✅ Audio context closed');
    }
    
    // Signal end of turn to Gemini
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      console.log('📡 Sending turn complete signal');
      wsRef.current.send(JSON.stringify({
        clientContent: {
          turnComplete: true
        }
      }));
    }
    
    setIsRecording(false);
    setStatus('Processing...');
  };

  const playAudioChunk = async (base64Audio) => {
    if (isMuted) return;
    
    try {
      // Add to playback queue
      playbackQueueRef.current.push(base64Audio);
      
      // Start playback if not already playing
      if (!isPlayingRef.current) {
        await processPlaybackQueue();
      }
    } catch (error) {
      console.error('❌ Audio playback error:', error);
    }
  };

  const processPlaybackQueue = async () => {
    if (playbackQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }
    
    isPlayingRef.current = true;
    const base64Audio = playbackQueueRef.current.shift();
    
    try {
      // Decode base64 to ArrayBuffer
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Convert PCM16 to AudioBuffer
      const pcm16Array = new Int16Array(bytes.buffer);
      const audioCtx = new AudioContext({ sampleRate: 24000 });
      const audioBuffer = audioCtx.createBuffer(1, pcm16Array.length, 24000);
      const channelData = audioBuffer.getChannelData(0);
      
      for (let i = 0; i < pcm16Array.length; i++) {
        channelData[i] = pcm16Array[i] / 32768.0;
      }
      
      // Play audio
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      
      source.onended = () => {
        audioCtx.close();
        processPlaybackQueue(); // Play next chunk
      };
      
      source.start();
      
    } catch (error) {
      console.error('❌ Error playing audio chunk:', error);
      processPlaybackQueue(); // Try next chunk
    }
  };

  // Helper: Convert Float32 audio to PCM16
  const convertFloat32ToPCM16 = (float32Array) => {
    const pcm16 = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return pcm16;
  };

  // Helper: Convert ArrayBuffer to Base64
  const arrayBufferToBase64 = (buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const cleanup = () => {
    stopRecording();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    playbackQueueRef.current = [];
    isPlayingRef.current = false;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'am' : 'en');
    setTranscript([]);
    cleanup();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] flex flex-col bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl shadow-2xl border border-purple-200 animate-fadeIn">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold">Gemini Voice</h3>
            <div className="flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
              <p className="text-xs text-purple-50">{status}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={toggleLanguage} 
            disabled={!isConnected}
            className="p-2 hover:bg-white/20 rounded-lg transition disabled:opacity-50"
          >
            <Globe className="w-5 h-5" />
            <span className="text-xs ml-1">{language === 'en' ? 'EN' : 'አማ'}</span>
          </button>
          <button 
            onClick={toggleMute} 
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Transcript */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {transcript.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-3 ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white' 
                : msg.role === 'system' && msg.action
                ? 'bg-orange-100 text-orange-800 text-sm italic border border-orange-200'
                : 'bg-white text-gray-800 shadow'
            }`}>
              <p className="text-sm">{msg.text}</p>
            </div>
          </div>
        ))}
        
        {!isConnected && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Loader className="w-8 h-8 text-purple-600 animate-spin mb-3" />
            <p className="text-sm text-gray-600">Connecting to Gemini...</p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 bg-white border-t rounded-b-2xl">
        {/* Voice command suggestions */}
        {isConnected && transcript.length <= 2 && (
          <div className="mb-3 bg-purple-50 rounded-lg p-3">
            <p className="text-xs font-semibold text-purple-800 mb-2">💡 Try saying:</p>
            <div className="space-y-1 text-xs text-gray-700">
              {language === 'en' ? (
                <>
                  <p>• "Show me smartphones"</p>
                  <p>• "Find laptops under 100,000 birr"</p>
                  <p>• "Add Samsung Galaxy to my cart"</p>
                  <p>• "What's in my cart?"</p>
                </>
              ) : (
                <>
                  <p>• "ስማርትፎን አሳየኝ"</p>
                  <p>• "100,000 ብር በታች ላፕቶፕ አግኝልኝ"</p>
                  <p>• "ሳምሰንግ ጋላክሲ ወደ ጋሪ ጨምር"</p>
                  <p>• "በጋሪዬ ውስጥ ምን አለ?"</p>
                </>
              )}
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-center space-x-4 mb-3">
          <button
            onClick={toggleRecording}
            disabled={!isConnected}
            className={`${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
            } text-white p-6 rounded-full shadow-lg transition-all transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>
        </div>
        
        <p className="text-center text-xs text-gray-600">
          {isConnected 
            ? (isRecording ? '🎤 Listening... Speak naturally' : 'Tap microphone to speak') 
            : 'Connecting to Gemini...'}
        </p>
        
        <div className="mt-3 text-center">
          <p className="text-xs text-purple-600 font-medium">
            ✨ Real-time Gemini 2.0 Voice AI
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Products appear on the main page
          </p>
        </div>
      </div>
    </div>
  );
}

export default GeminiVoiceAssistant;
