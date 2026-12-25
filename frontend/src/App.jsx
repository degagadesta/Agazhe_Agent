import { useState, useMemo } from 'react';
import ProductGrid from './components/ProductGrid';
import Cart from './components/Cart';
import Header from './components/Header';
import FloatingAssistant from './components/FloatingAssistant';
import Checkout from './components/Checkout';
import OrderTracking from './components/OrderTracking';
import AdminDashboard from './components/AdminDashboard';
import ComplaintModal from './components/ComplaintModal';
import AdminPanel from './components/AdminPanel';
import { mockProducts } from './data/mockData';
import { shuffleArray } from './utils/uuid';

function App() {
  const [cart, setCart] = useState({ items: [], total: 0, subtotal: 0, tax: 0 });
  const [showCart, setShowCart] = useState(false);
  const [view, setView] = useState(() => {
    // Support direct URL access: /admin, /track
    const path = window.location.pathname;
    if (path === '/admin') return 'admin';
    if (path === '/track') return 'trackOrder';
    return 'home';
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filteredProductsList, setFilteredProductsList] = useState(mockProducts);
  const [filterLabel, setFilterLabel] = useState('');

  // Shuffled once per page load — keeps display order random without touching data
  const shuffledProducts = useMemo(() => shuffleArray(mockProducts), []);
  const [sessionId] = useState(() => {
    const stored = localStorage.getItem('agazhe_session_id');
    if (stored) return stored;
    const newId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('agazhe_session_id', newId);
    return newId;
  });

  const [showComplaint, setShowComplaint] = useState(false);

  const TAX_RATE = 0.15; // 15% tax

  const handleAddToCart = (productId, quantity = 1) => {
    console.log('🛒 App.jsx handleAddToCart called:', productId, quantity);
    const product = mockProducts.find(p => p.id === productId);
    if (!product) {
      console.log('❌ Product not found:', productId);
      return;
    }
    console.log('✅ Product found:', product.name);

    setCart(prevCart => {
      const existingItem = prevCart.items.find(item => item.productId === productId);

      let newItems;
      if (existingItem) {
        newItems = prevCart.items.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        newItems = [...prevCart.items, {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: quantity,
          image: product.image
        }];
      }

      const subtotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const tax = subtotal * TAX_RATE;
      const total = subtotal + tax;

      return { items: newItems, total, subtotal, tax };
    });
  };

  const handleUpdateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    setCart(prevCart => {
      const newItems = prevCart.items.map(item =>
        item.productId === productId
          ? { ...item, quantity: quantity }
          : item
      );

      const subtotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const tax = subtotal * TAX_RATE;
      const total = subtotal + tax;

      return { items: newItems, total, subtotal, tax };
    });
  };

  const handleRemoveFromCart = (productId) => {
    setCart(prevCart => {
      const newItems = prevCart.items.filter(item => item.productId !== productId);
      const subtotal = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const tax = subtotal * TAX_RATE;
      const total = subtotal + tax;

      return { items: newItems, total, subtotal, tax };
    });
  };

  const handleViewProductDetail = (productId) => {
    const product = mockProducts.find(p => p.id === productId);
    setSelectedProduct(product);
    navigate('productDetail');
  };

  const handleCheckout = () => {
    if (cart.items.length > 0) {
      setShowCart(false);
      navigate('checkout');
    }
  };

  const handleOrderComplete = (order) => {
    // Clear cart after successful order (voice or form checkout)
    setCart({ items: [], total: 0, subtotal: 0, tax: 0 });
    // If order came from AI voice/chat (has orderReference), store it for display
    if (order?.orderReference) {
      setLastOrder(order);
    }
  };

  const [lastOrder, setLastOrder] = useState(null);
  const [checkoutPrefill, setCheckoutPrefill] = useState(null);

  const handleCheckoutSessionUpdate = (session) => {
    // Map AI checkout session into the prefill shape Checkout.jsx expects
    setCheckoutPrefill({
      customerName: session.customerName || '',
      customerPhone: session.customerPhone || '',
      customerEmail: session.customerEmail || '',
      deliveryAddress: session.deliveryAddress || { region: 'Addis Ababa', area: '', street: '', instructions: '' }
    });
  };

  const handleBackFromCheckout = () => {
    navigate('home');
  };

  const navigate = (newView) => {
    setView(newView);
    if (newView === 'admin') window.history.pushState({}, '', '/admin');
    else if (newView === 'adminComplaints') window.history.pushState({}, '', '/admin/complaints');
    else if (newView === 'trackOrder') window.history.pushState({}, '', '/track');
    else window.history.pushState({}, '', '/');
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    navigate('products');
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    setFilterLabel('');
    setFilteredProductsList(mockProducts);
    navigate('products');
  };

  // Handle filtering products from voice/chat assistant
  const handleFilterProducts = (products, label) => {
    console.log('🎯 🎯 🎯 App.jsx handleFilterProducts CALLED!', {
      productsCount: products.length,
      label: label,
      firstProduct: products[0]?.name,
      allProducts: products.map(p => p.name)
    });

    console.log('⚙️ Current state before update:', {
      currentView: view,
      currentFilterLabel: filterLabel,
      currentFilteredCount: filteredProductsList.length
    });

    setFilteredProductsList(products);
    setFilterLabel(label);
    setSelectedCategory('All');
    setSearchQuery('');
    navigate('products');

    console.log('✅ ✅ ✅ State updated! New values:', {
      newView: 'products',
      newLabel: label,
      newProductCount: products.length
    });

    // Force a re-render check
    setTimeout(() => {
      console.log('🔄 After state update - checking view:', view);
    }, 100);
  };

  // Filter products based on search and category
  const getFilteredProducts = () => {
    // If voice assistant has set filtered list, use that
    if (filteredProductsList !== mockProducts && filterLabel) {
      return filteredProductsList;
    }

    let filtered = shuffledProducts;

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

  const categories = ['All', ...new Set(mockProducts.map(p => p.category))];
  const filteredProducts = getFilteredProducts();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cartItemCount={cart.items.reduce((sum, item) => sum + item.quantity, 0)}
        onCartClick={() => setShowCart(!showCart)}
        onSearch={handleSearch}
        onNavigate={navigate}
      />

      {/* Full-width views — outside the grid */}
      {view === 'checkout' && (
        <div className="container mx-auto px-4 py-6">
          <Checkout
            cart={cart}
            onBack={handleBackFromCheckout}
            onOrderComplete={handleOrderComplete}
            prefill={checkoutPrefill}
          />
        </div>
      )}

      {view === 'trackOrder' && (
        <div className="container mx-auto px-4 py-6">
          <OrderTracking onBack={() => navigate('home')} />
        </div>
      )}

      {view === 'admin' && (
        <AdminDashboard onBack={() => navigate('home')} />
      )}

      {view === 'adminComplaints' && (
        <AdminPanel onBack={() => navigate('home')} />
      )}

      {/* Normal grid layout for home / products / productDetail */}
      {view !== 'checkout' && view !== 'trackOrder' && view !== 'admin' && view !== 'adminComplaints' && (
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {view === 'home' && (
                <>
                  {/* Featured Products */}
                  <div>
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">Featured Products</h2>
                    <ProductGrid
                      products={shuffledProducts.slice(0, 6)}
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
                      <h2 className="text-xl font-bold text-gray-800">
                        {filterLabel ? `Showing: ${filterLabel}` : 'All Products'}
                      </h2>
                      <span className="text-sm text-gray-500">
                        {filteredProducts.length} products found
                      </span>
                    </div>

                    {filterLabel && (
                      <div className="mb-3 p-3 bg-jiji-green-light border border-jiji-green rounded-lg flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-jiji-green">🎤</span>
                          <span className="text-sm text-gray-800 font-medium">
                            Voice search applied: "{filterLabel}"
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setFilterLabel('');
                            setFilteredProductsList(mockProducts);
                          }}
                          className="text-xs text-jiji-green hover:text-jiji-green-dark font-medium"
                        >
                          Clear filter
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {categories.map(category => (
                        <button
                          key={category}
                          onClick={() => setSelectedCategory(category)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${selectedCategory === category
                            ? 'bg-jiji-green text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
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
                        className="mt-4 text-jiji-green hover:text-jiji-green-dark font-medium"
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
                    onClick={() => navigate('products')}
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
                      <span className="text-sm text-jiji-green font-medium uppercase">
                        {selectedProduct.category}
                      </span>
                      <h1 className="text-3xl font-bold text-gray-800 mt-2 mb-4">
                        {selectedProduct.name}
                      </h1>

                      <div className="flex items-baseline mb-4">
                        <span className="text-4xl font-bold text-gray-900">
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
                        className="w-full bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-lg transition"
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
                  onUpdateQuantity={handleUpdateQuantity}
                  onCheckout={handleCheckout}
                />
              </div>
            </div>
          </div>
        </div>
      )} {/* end normal grid */}

      {/* Floating AI Assistant */}
      {/* Complaint button */}
      <button
        onClick={() => setShowComplaint(true)}
        className="fixed bottom-24 right-6 z-40 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium px-3 py-2 rounded-full shadow-lg transition-all duration-200 hover:scale-105"
        title="File a complaint"
      >
        Complaint
      </button>

      {showComplaint && (
        <ComplaintModal
          onClose={() => setShowComplaint(false)}
          sessionId={sessionId}
        />
      )}

      {/* Floating AI Assistant */}
      <FloatingAssistant
        onNavigate={navigate}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
        onViewProduct={handleViewProductDetail}
        onFilterProducts={handleFilterProducts}
        onOrderComplete={handleOrderComplete}
        onCheckoutSessionUpdate={handleCheckoutSessionUpdate}
        cart={cart}
      />
    </div>
  );
}

export default App;
