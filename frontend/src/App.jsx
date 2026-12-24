import { useState, useEffect } from 'react';
import ProductGrid from './components/ProductGrid';
import Cart from './components/Cart';
import Header from './components/Header';
import WelcomeBanner from './components/WelcomeBanner';
import FloatingAssistant from './components/FloatingAssistant';
import { v4 as uuidv4 } from './utils/uuid';
import api from './services/api';

function App() {
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem('agazhe_session_id');
    if (stored) return stored;
    const newId = uuidv4();
    localStorage.setItem('agazhe_session_id', newId);
    return newId;
  });

  const [cart, setCart] = useState({ items: [], total: 0, subtotal: 0, tax: 0 });
  const [showCart, setShowCart] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [view, setView] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const TAX_RATE = 0.15;

  // Load products on mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await api.getProducts();
        setProducts(data.products || []);
      } catch (error) {
        console.error('Failed to load products:', error);
      }
    };
    loadProducts();
  }, []);

  // Load cart on mount
  useEffect(() => {
    const loadCart = async () => {
      try {
        const data = await api.getCart(sessionId);
        if (data.cart) {
          setCart(data.cart);
        }
      } catch (error) {
        console.error('Failed to load cart:', error);
      }
    };
    loadCart();
  }, [sessionId]);

  const handleAddToCart = async (productId, quantity = 1) => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      const data = await api.addToCart(sessionId, productId, quantity);
      setCart(data.cart);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add item. Make sure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFromCart = async (productId) => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      const data = await api.removeFromCart(sessionId, productId);
      setCart(data.cart);
    } catch (error) {
      console.error('Failed to remove item:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewProductDetail = (productId) => {
    const product = products.find(p => p.id === productId);
    setSelectedProduct(product);
    setView('productDetail');
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setView('products');
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    setView('products');
  };

  // Filter products based on search and category
  const getFilteredProducts = () => {
    let filtered = products;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    return filtered;
  };

  const categories = ['All', ...new Set(products.map(p => p.category))];
  const filteredProducts = getFilteredProducts();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cartItemCount={cart.items.reduce((sum, item) => sum + item.quantity, 0)}
        onCartClick={() => setShowCart(!showCart)}
        onSearch={handleSearch}
        onNavigate={setView}
      />

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {view === 'home' && (
              <>
                {showWelcome && <WelcomeBanner onDismiss={() => setShowWelcome(false)} />}

                {/* Featured Products */}
                <div>
                  <h2 className="text-2xl font-bold mb-4 text-gray-800">Featured Products</h2>
                  <ProductGrid
                    products={products.slice(0, 6)}
                    onAddToCart={handleAddToCart}
                    onViewDetail={handleViewProductDetail}
                  />
                </div>
              </>
            )}

            {view === 'products' && (
              <div>
                {/* Category Filter */}
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-800">All Products</h2>
                    <span className="text-sm text-gray-500">
                      {filteredProducts.length} products found
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition ${selectedCategory === category
                          ? 'bg-orange-500 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Products Grid */}
                {filteredProducts.length > 0 ? (
                  <ProductGrid
                    products={filteredProducts}
                    onAddToCart={handleAddToCart}
                    onViewDetail={handleViewProductDetail}
                  />
                ) : (
                  <div className="bg-white rounded-lg shadow p-12 text-center">
                    <p className="text-gray-500 text-lg">No products found</p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                      }}
                      className="mt-4 text-orange-500 hover:text-orange-600 font-medium"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            )}

            {view === 'productDetail' && selectedProduct && (
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <button
                  onClick={() => setView('products')}
                  className="m-4 text-gray-600 hover:text-gray-800 flex items-center"
                >
                  <span className="mr-2">←</span> Back to products
                </button>

                <div className="grid md:grid-cols-2 gap-6 p-6">
                  {/* Product Image */}
                  <div>
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-96 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/600x400?text=Product+Image';
                      }}
                    />
                  </div>

                  {/* Product Details */}
                  <div>
                    <span className="text-sm text-orange-500 font-medium uppercase">
                      {selectedProduct.category}
                    </span>
                    <h1 className="text-3xl font-bold text-gray-800 mt-2 mb-4">
                      {selectedProduct.name}
                    </h1>

                    <div className="flex items-baseline mb-4">
                      <span className="text-4xl font-bold text-orange-500">
                        {selectedProduct.price.toLocaleString()} ETB
                      </span>
                    </div>

                    <div className="mb-6">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${selectedProduct.stock > 10
                        ? 'bg-green-100 text-green-800'
                        : selectedProduct.stock > 0
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                        }`}>
                        {selectedProduct.stock > 0 ? `${selectedProduct.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>

                    <p className="text-gray-700 mb-6 leading-relaxed">
                      {selectedProduct.description}
                    </p>

                    {/* Specifications */}
                    {selectedProduct.specs && (
                      <div className="mb-6">
                        <h3 className="font-semibold text-gray-800 mb-3">Specifications</h3>
                        <div className="grid grid-cols-2 gap-3">
                          {Object.entries(selectedProduct.specs).map(([key, value]) => (
                            <div key={key} className="bg-gray-50 p-3 rounded">
                              <p className="text-xs text-gray-500 capitalize">{key}</p>
                              <p className="font-medium text-gray-800">{value}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Add to Cart */}
                    <button
                      onClick={() => handleAddToCart(selectedProduct.id)}
                      disabled={selectedProduct.stock === 0}
                      className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white font-semibold py-4 rounded-lg transition"
                    >
                      {selectedProduct.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            <div className={`lg:block ${showCart ? 'block' : 'hidden'}`}>
              <Cart
                cart={cart}
                onRemoveItem={handleRemoveFromCart}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating AI Assistant */}
      <FloatingAssistant sessionId={sessionId} />
    </div>
  );
}

export default App;
