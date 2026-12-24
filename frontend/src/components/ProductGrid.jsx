import { ShoppingCart, Package } from 'lucide-react';

function ProductGrid({ products, onAddToCart }) {
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => (
        <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
          {/* Product Image */}
          <div className="relative h-48 bg-gray-200">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x300?text=Product+Image';
              }}
            />
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <span className="text-white font-semibold">Out of Stock</span>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4">
            <div className="mb-2">
              <span className="text-xs text-gray-500 uppercase">{product.category}</span>
              <h3 className="font-semibold text-lg text-gray-800 line-clamp-2">
                {product.name}
              </h3>
            </div>

            <p className="text-sm text-gray-600 line-clamp-2 mb-3">
              {product.description}
            </p>

            {/* Specs */}
            {product.specs && (
              <div className="mb-3 text-xs text-gray-500">
                {Object.entries(product.specs).slice(0, 2).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="capitalize">{key}:</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Price and Stock */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {product.price.toLocaleString()} ETB
                </p>
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <Package className="w-4 h-4 mr-1" />
                <span>{product.stock} in stock</span>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={() => onAddToCart(product.id)}
              disabled={product.stock === 0}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white py-2 rounded-lg transition flex items-center justify-center space-x-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductGrid;
