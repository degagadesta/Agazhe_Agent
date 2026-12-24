import { ShoppingCart, Bot } from 'lucide-react';

function Header({ cartItemCount, onCartClick }) {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Bot className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">Agazhe Agent</h1>
              <p className="text-sm text-blue-100">Shop smarter with AI</p>
            </div>
          </div>

          <button
            onClick={onCartClick}
            className="lg:hidden relative bg-white/20 hover:bg-white/30 p-3 rounded-full transition"
          >
            <ShoppingCart className="w-6 h-6" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
