import { Sparkles, MessageSquare, ShoppingBag, Zap } from 'lucide-react';

function WelcomeBanner({ onDismiss }) {
  return (
    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-6 rounded-lg shadow-xl mb-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-3">
            <Sparkles className="w-6 h-6 animate-pulse" />
            <h2 className="text-2xl font-bold">Welcome to Agazhe Agent!</h2>
          </div>

          <p className="text-blue-100 mb-4">
            Shop smarter with AI-powered assistance. Just tell me what you're looking for!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <MessageSquare className="w-5 h-5 mb-2" />
              <h3 className="font-semibold text-sm">Natural Conversations</h3>
              <p className="text-xs text-blue-100">Chat naturally to find products</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <Zap className="w-5 h-5 mb-2" />
              <h3 className="font-semibold text-sm">Smart Recommendations</h3>
              <p className="text-xs text-blue-100">Get personalized suggestions</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <ShoppingBag className="w-5 h-5 mb-2" />
              <h3 className="font-semibold text-sm">Easy Shopping</h3>
              <p className="text-xs text-blue-100">Add to cart in one click</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">12+ Products</span>
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">AI-Powered</span>
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full">DevFest Addis 2026</span>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="text-white/80 hover:text-white ml-4"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default WelcomeBanner;
