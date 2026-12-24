import { useState, useEffect } from 'react';
import { Mic, MicOff, X, Volume2, VolumeX, Navigation, ShoppingCart, Package, Globe } from 'lucide-react';
import { useVoiceRecognition } from '../hooks/useVoiceRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { sendChatMessage } from '../services/api';

function FloatingVoice({ onClose, onNavigate, onAddToCart }) {
  const { isListening, transcript, interimTranscript, isSupported: voiceSupported, startListening, stopListening, resetTranscript } = useVoiceRecognition();
  const { speak, stop: stopSpeaking, isSpeaking, isSupported: speechSupported } = useSpeechSynthesis();
  
  const [messages, setMessages] = useState([]);
  const [isMuted, setIsMuted] = useState(false);
  const [currentCommand, setCurrentCommand] = useState('');
  const [language, setLanguage] = useState('en');
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    const welcomeMsg = language === 'am' 
      ? "ወደ ድምጽ ግብይት እንኳን በደህና መጡ! ምርቶችን ለማግኘት፣ ለመጓዝ ወይም ትዕዛዝ ለመስጠት እርዳዎታለሁ። ምን ማድረግ ይፈልጋሉ?"
      : "Welcome to voice shopping! I can help you find products, navigate, add items to cart, or place orders. What would you like to do?";
    setMessages([{ role: 'assistant', text: welcomeMsg }]);
    
    if (!isMuted) {
      speak(welcomeMsg);
      // Auto-start listening after welcome message finishes
      const welcomeDuration = (welcomeMsg.length / 15) * 1000;
      setTimeout(() => {
        startListening();
      }, welcomeDuration + 1000);
    } else {
      // If muted, start listening immediately
      setTimeout(() => {
        startListening();
      }, 500);
    }
  }, [language]);

  useEffect(() => {
    if (transcript && transcript !== currentCommand) {
      setCurrentCommand(transcript);
      processVoiceCommand(transcript);
      resetTranscript();
    }
  }, [transcript]);

  const processVoiceCommand = async (command) => {
    // Stop listening to prevent feedback loop
    if (isListening) {
      stopListening();
    }

    setMessages(prev => [...prev, { role: 'user', text: command }]);

    try {
      setIsTranslating(true);
      const apiResponse = await sendChatMessage(command, language);
      const response = apiResponse.message || 'I am here to help you shop!';
      setIsTranslating(false);
      
      setMessages(prev => [...prev, { role: 'assistant', text: response }]);
      
      // Speak response (voice recognition is already stopped)
      if (!isMuted) {
        speak(response);
        // Resume listening after speaking is done (add 2 second buffer)
        const speakDuration = (response.length / 15) * 1000; // Rough estimate: 15 chars per second
        setTimeout(() => {
          if (!isMuted) {
            startListening();
          }
        }, speakDuration + 2000);
      } else {
        // If muted, resume listening immediately
        startListening();
      }
      
      // Check navigation
      if (response.toLowerCase().includes('home') || command.toLowerCase().includes('home')) {
        setTimeout(() => onNavigate('home'), 2000);
      } else if (response.toLowerCase().includes('product') || command.toLowerCase().includes('product')) {
        setTimeout(() => onNavigate('products'), 2000);
      } else if (response.toLowerCase().includes('cart') || command.toLowerCase().includes('cart')) {
        setTimeout(() => onNavigate('cart'), 2000);
      }
      
    } catch (error) {
      console.error('AI Error:', error);
      setIsTranslating(false);
      
      const errorMsg = "⚠️ AI service error. Please check API key.";
      setMessages(prev => [...prev, { role: 'assistant', text: errorMsg }]);
      if (!isMuted) {
        speak(errorMsg);
      }
      startListening(); // Resume listening after error
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'am' : 'en');
    stopSpeaking();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) stopSpeaking();
  };

  if (!voiceSupported) {
    return (
      <div className="fixed bottom-6 right-6 z-50 w-96 bg-white rounded-2xl shadow-2xl border border-red-200 p-6">
        <div className="text-center">
          <MicOff className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-800 mb-2">Voice Not Supported</h3>
          <p className="text-sm text-gray-600 mb-4">
            Your browser doesn't support voice. Use Chrome, Edge, or Safari.
          </p>
          <button onClick={onClose} className="bg-gray-500 text-white px-4 py-2 rounded-lg">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] flex flex-col bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-2xl border border-blue-200 animate-fadeIn">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white p-4 rounded-t-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold">Voice Assistant</h3>
            <div className="flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full animate-pulse ${isListening ? 'bg-red-400' : 'bg-green-400'}`}></div>
              <p className="text-xs text-blue-50">{isListening ? 'Listening...' : 'Ready'}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={toggleLanguage} className="p-2 hover:bg-white/20 rounded-lg transition" title={language === 'en' ? 'Switch to አማርኛ' : 'Switch to English'}>
            <Globe className="w-5 h-5" />
            <span className="text-xs ml-1">{language === 'en' ? 'EN' : 'አማ'}</span>
          </button>
          <button onClick={toggleMute} className="p-2 hover:bg-white/20 rounded-lg transition">
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isTranslating && (
          <div className="flex justify-center">
            <div className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
              {language === 'am' ? 'እየተተረጎመ...' : 'Processing...'}
            </div>
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-3 ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white' 
                : 'bg-white text-gray-800 shadow'
            }`}>
              <p className="text-sm">{msg.text}</p>
            </div>
          </div>
        ))}
        
        {isListening && interimTranscript && (
          <div className="flex justify-end">
            <div className="max-w-[80%] rounded-2xl p-3 bg-blue-100 text-blue-900 border border-blue-300">
              <p className="text-sm italic">{interimTranscript}...</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 bg-white border-t rounded-b-2xl">
        <div className="flex items-center justify-center space-x-4 mb-3">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`${
              isListening 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600'
            } text-white p-6 rounded-full shadow-lg transition-all transform hover:scale-110`}
          >
            {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>
        </div>
        
        <p className="text-center text-xs text-gray-600">
          {isListening ? 'Listening... Speak now' : 'Tap microphone to speak'}
        </p>
        
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button onClick={() => processVoiceCommand('show me products')} className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg transition flex flex-col items-center">
            <Package className="w-4 h-4 mb-1" />
            <span>Products</span>
          </button>
          <button onClick={() => processVoiceCommand('go to cart')} className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg transition flex flex-col items-center">
            <ShoppingCart className="w-4 h-4 mb-1" />
            <span>Cart</span>
          </button>
          <button onClick={() => processVoiceCommand('help')} className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 rounded-lg transition flex flex-col items-center">
            <Navigation className="w-4 h-4 mb-1" />
            <span>Help</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default FloatingVoice;
