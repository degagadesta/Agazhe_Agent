import { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import ProductGrid from './components/ProductGrid';
import Cart from './components/Cart';
import Header from './components/Header';
import WelcomeBanner from './components/WelcomeBanner';
import { mockProducts } from './data/mockData';

function App() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [showCart, setShowCart] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [showWelcome, setShowWelcome] = useState(true);

  const handleProductsRecommended = (products) => {
    setRecommendedProducts(products);
  };

  const handleAddToCart = (productId) => {
    const product = mockProducts.find(p => p.id === productId);
    if (!product) return;

    setCart(prevCart => {
      const existingItem = prevCart.items.find(item => item.productId === productId);

      let newItems;
      if (existingItem) {
        newItems = prevCart.items.map(item =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...prevCart.items, {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image
        }];
      }

      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return { items: newItems, total };
    });
  };

  const handleRemoveFromCart = (productId) => {
    setCart(prevCart => {
      const newItems = prevCart.items.filter(item => item.productId !== productId);
      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return { items: newItems, total };
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cartItemCount={cart.items.length}
        onCartClick={() => setShowCart(!showCart)}
      />

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            {showWelcome && <WelcomeBanner onDismiss={() => setShowWelcome(false)} />}

            <ChatInterface
              onProductsRecommended={handleProductsRecommended}
            />

            {/* Recommended Products */}
            {recommendedProducts.length > 0 && (
              <div className="mt-6">
                <h2 className="text-2xl font-bold mb-4">Recommended Products</h2>
                <ProductGrid
                  products={recommendedProducts}
                  onAddToCart={handleAddToCart}
                />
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
    </div>
  );
}

export default App;
