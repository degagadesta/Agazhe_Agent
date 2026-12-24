import { Sparkles, MessageSquare, ShoppingBag, Zap, X } from 'lucide-react';

function WelcomeBanner({ onDismiss }) {
  return (
    <div className="bg-gradient-to-r from-jiji-green via-jiji-green-dark to-jiji-green text-white p-6 rounded-xl shadow-2xl mb-6 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-32 h-32 bg-white rounded-full -translate-x-16 -translate-y-16"></div>
        <div className="absolute bottom-0 right-0 w-40 h-40 bg-white rounded-full translate-x-20 translate-y-20"></div>
      </div>

      <div className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
              <h2 className="text-2xl font-bold">Welcome to Agazhe!</h2>
            </div>

            <p className="text-orange-50 mb-4 text-lg">
              Your AI-powered shopping companion. Discover products through smart conversations!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4 hover:bg-white/25 transition">
                <MessageSquare className="w-5 h-5 mb-2" />
                <h3 className="font-semibold text-sm">Natural Chat</h3>
                <p className="text-xs text-orange-50">Talk naturally to find what you need</p>
              </div>

              <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4 hover:bg-white/25 transition">
                <Zap className="w-5 h-5 mb-2" />
                <h3 className="font-semibold text-sm">Smart Suggestions</h3>
                <p className="text-xs text-orange-50">Get personalized product recommendations</p>
              </div>

              <div className="bg-white/15 backdrop-blur-sm rounded-lg p-4 hover:bg-white/25 transition">
                <ShoppingBag className="w-5 h-5 mb-2" />
                <h3 className="font-semibold text-sm">Easy Shopping</h3>
                <p className="text-xs text-orange-50">Quick checkout, secure payments</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">12+ Products</span>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">AI-Powered</span>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">Secure Checkout</span>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">Fast Delivery</span>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="text-white/80 hover:text-white ml-4 hover:bg-white/10 p-2 rounded-lg transition"
            aria-label="Dismiss welcome banner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default WelcomeBanner;
