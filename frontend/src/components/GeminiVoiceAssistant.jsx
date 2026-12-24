import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Volume2, VolumeX, Globe, Loader } from 'lucide-react';

function GeminiVoiceAssistant({ onClose }) {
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
      
      // Try multiple Live API models
      const liveModels = [
        'models/gemini-live-1',
        'models/gemini-3.8-live',
        'models/gemini-4-live',
        'models/gemini-3.8-flash' // Fallback to regular model
      ];
      
      let modelToUse = liveModels[0]; // Start with gemini-live-1
      
      // Connect to Gemini Live API WebSocket (v1beta for Live models)
      const ws = new WebSocket(
        `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`
      );
      
      ws.onopen = () => {
        console.log('✅ Connected to Gemini Live API WebSocket');
        
        // Send setup message
        const systemPrompt = language === 'am' 
          ? 'You are a helpful Ethiopian e-commerce shopping assistant. Respond in Amharic (አማርኛ). Help users find products, navigate the store, and place orders. Be friendly and conversational in Amharic.'
          : 'You are a helpful e-commerce shopping assistant. Help users find products, navigate the store, and place orders. Be friendly, conversational, and concise.';
        
        const setupMessage = {
          setup: {
            model: modelToUse,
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
        
        // Handle error responses
        if (response.error) {
          console.error('❌ Gemini error:', response.error);
          setStatus(`Error: ${response.error.message || 'Unknown error'}`);
          setIsConnected(false);
          
          // Show error in transcript
          setTranscript(prev => [...prev, { 
            role: 'assistant', 
            text: `⚠️ Connection error: ${response.error.message}. Your API key may not support Live API models.`
          }]);
          return;
        }
        
        if (response.setupComplete) {
          console.log('✅ Setup complete');
          setIsConnected(true);
          setStatus('Ready to listen');
          
          // Add welcome message
          const welcomeMsg = language === 'am' 
            ? 'ሰላም! ምን እርዳዎታለሁ?' 
            : 'Hello! How can I help you today?';
          setTranscript(prev => [...prev, { role: 'assistant', text: welcomeMsg }]);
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
        
        if (response.toolCall) {
          console.log('Tool call received:', response.toolCall);
        }
      };
      
      ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setStatus('Connection error');
      };
      
      ws.onclose = () => {
        console.log('🔌 Disconnected from Gemini');
        setIsConnected(false);
        setStatus('Disconnected');
      };
      
      wsRef.current = ws;
      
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
        </div>
      </div>
    </div>
  );
}

export default GeminiVoiceAssistant;
