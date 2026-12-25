import { useState } from 'react';
import { ShoppingCart, Bot, Search, Menu, X, Home, Grid, Settings } from 'lucide-react';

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
    <header className="bg-jiji-green shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">

        {/* ── Single unified row ── */}
        <div className="flex items-center gap-4 h-16">

          {/* Logo */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center space-x-2.5 flex-shrink-0 group"
          >
            
            <div className="text-left">
              <p className="text-xl font-bold text-white leading-none">Jiji</p>
              <p className="text-[10px] text-white/80 leading-none mt-0.5">Ethiopia</p>
            </div>
          </button>

          {/* Nav links — desktop */}
          <nav className="hidden md:flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => handleNav('home')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeNav === 'home'
                  ? 'bg-white/20 text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <button
              onClick={() => handleNav('products')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeNav === 'products'
                  ? 'bg-white/20 text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Grid className="w-4 h-4" />
              All Products
            </button>
            <button
              onClick={() => handleNav('trackOrder')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeNav === 'trackOrder'
                  ? 'bg-white/20 text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Search className="w-4 h-4" />
              Track Order
            </button>
            <button
              onClick={() => handleNav('admin')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeNav === 'admin'
                  ? 'bg-white/20 text-white'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
              Admin
            </button>
          </nav>

          {/* Search bar — grows to fill remaining space */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 min-w-0">
            <div className="flex w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="I am looking for..."
                className="flex-1 px-4 py-2 text-sm border-0 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-jiji-orange bg-white transition-all duration-200"
              />
              <button
                type="submit"
                className="bg-jiji-orange hover:bg-jiji-orange-hover text-white px-6 py-2 rounded-r-lg transition-all duration-200 flex-shrink-0 font-medium"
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
              className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 group"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-white transition-colors" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-jiji-orange text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium text-white transition-colors">
                Cart
              </span>
            </button>

            {/* Cart — mobile icon only */}
            <button
              onClick={onCartClick}
              className="md:hidden relative p-2 rounded-lg bg-jiji-orange hover:bg-jiji-orange-hover text-white transition"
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
              className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ── Mobile expanded menu ── */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t border-white/20 animate-fadeIn">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="pt-3 mb-3">
              <div className="flex">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="I am looking for..."
                  className="flex-1 px-4 py-2 text-sm border-0 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-jiji-orange bg-white"
                />
                <button type="submit" className="bg-jiji-orange hover:bg-jiji-orange-hover text-white px-4 py-2 rounded-r-lg transition">
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Mobile Nav */}
            <div className="space-y-1">
              <button
                onClick={() => handleNav('home')}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeNav === 'home' ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Home className="w-4 h-4" />
                Home
              </button>
              <button
                onClick={() => handleNav('products')}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeNav === 'products' ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Grid className="w-4 h-4" />
                All Products
              </button>
              <button
                onClick={() => handleNav('trackOrder')}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeNav === 'trackOrder' ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Search className="w-4 h-4" />
                Track Order
              </button>
              <button
                onClick={() => handleNav('admin')}
                className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  activeNav === 'admin' ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <Settings className="w-4 h-4" />
                Admin
              </button>
            </div>
          </div>
        )}

      </div>
    </header>
  );
}

export default Header;
