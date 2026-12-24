import { useState } from 'react';
import { ShoppingCart, Bot, Search, Menu, X, Home, Grid } from 'lucide-react';

function Header({ cartItemCount, onCartClick, onSearch, onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery);
      setMobileMenuOpen(false);
    }
  };

  const handleNav = (view) => {
    setActiveNav(view);
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">

        {/* ── Single unified row ── */}
        <div className="flex items-center gap-4 h-16">

          {/* Logo */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center space-x-2.5 flex-shrink-0 group"
          >
            <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2 rounded-lg group-hover:shadow-orange-300 group-hover:shadow-md transition-all duration-200">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-lg font-bold text-gray-800 leading-none">Agazhe</p>
              <p className="text-[10px] text-gray-400 leading-none mt-0.5">AI Shopping</p>
            </div>
          </button>

          {/* Nav links — desktop */}
          <nav className="hidden md:flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => handleNav('home')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeNav === 'home'
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <button
              onClick={() => handleNav('products')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeNav === 'products'
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4" />
              All Products
            </button>
          </nav>

          {/* Search bar — grows to fill remaining space */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 min-w-0">
            <div className="flex w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products..."
                className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-l-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-gray-50 focus:bg-white transition-all duration-200"
              />
              <button
                type="submit"
                className="bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-4 py-2 rounded-r-xl transition-all duration-200 flex-shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
            {/* Cart — desktop */}
            <button
              onClick={onCartClick}
              className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 group"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-gray-600 group-hover:text-orange-500 transition-colors" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium text-gray-600 group-hover:text-orange-500 transition-colors">
                Cart
              </span>
            </button>

            {/* Cart — mobile icon only */}
            <button
              onClick={onCartClick}
              className="md:hidden relative p-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white transition"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* Hamburger — mobile */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ── Mobile expanded menu ── */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 animate-fadeIn">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="pt-3 mb-3">
              <div className="flex">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-l-xl focus:outline-none focus:ring-2 focus:ring-orange-400 bg-gray-50"
                />
                <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-r-xl transition">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Mobile Nav */}
            <div className="space-y-1">
              <button
                onClick={() => handleNav('home')}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeNav === 'home' ? 'bg-orange-50 text-orange-600' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Home className="w-4 h-4" />
                Home
              </button>
              <button
                onClick={() => handleNav('products')}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeNav === 'products' ? 'bg-orange-50 text-orange-600' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Grid className="w-4 h-4" />
                All Products
              </button>
            </div>
          </div>
        )}

      </div>
    </header>
  );
}

export default Header;
