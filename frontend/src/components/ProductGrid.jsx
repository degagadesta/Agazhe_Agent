import { ShoppingCart, Package, Eye, Star } from 'lucide-react';

function ProductGrid({ products, onAddToCart, onViewDetail }) {
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 group">
          {/* Product Image */}
          <div className="relative h-56 bg-gray-100 overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x300?text=Product+Image';
              }}
            />
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                <span className="text-white font-semibold text-lg">Out of Stock</span>
              </div>
            )}
            {product.stock > 0 && product.stock <= 5 && (
              <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                Only {product.stock} left!
              </div>
            )}
            
            {/* Quick View Button */}
            <button
              onClick={() => onViewDetail(product.id)}
              className="absolute top-2 right-2 bg-white text-gray-700 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-gray-100"
            >
              <Eye className="w-5 h-5" />
            </button>
          </div>

          {/* Product Info */}
          <div className="p-4">
            <div className="mb-2">
              <span className="text-xs text-jiji-green font-semibold uppercase tracking-wide">
                {product.category}
              </span>
              <h3 className="font-bold text-lg text-gray-800 line-clamp-2 mt-1 hover:text-jiji-green cursor-pointer transition"
                  onClick={() => onViewDetail(product.id)}>
                {product.name}
              </h3>
            </div>

            <p className="text-sm text-gray-600 line-clamp-2 mb-3 leading-relaxed">
              {product.description}
            </p>

            {/* Rating (Mock) */}
            <div className="flex items-center mb-3">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="text-xs text-gray-500 ml-2">(127 reviews)</span>
            </div>

            {/* Specs Preview */}
            {product.specs && (
              <div className="mb-3 space-y-1">
                {Object.entries(product.specs).slice(0, 2).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-xs">
                    <span className="text-gray-500 capitalize">{key}:</span>
                    <span className="text-gray-700 font-medium">{value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Price and Stock */}
            <div className="flex items-center justify-between mb-4 pt-3 border-t border-gray-100">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {product.price.toLocaleString()}
                  <span className="text-sm text-gray-500 ml-1">ETB</span>
                </p>
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <Package className="w-4 h-4 mr-1" />
                <span className="font-medium">{product.stock}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => onAddToCart(product.id)}
                disabled={product.stock === 0}
                className="flex-1 bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2.5 rounded-lg transition-all font-medium flex items-center justify-center space-x-2 shadow-md hover:shadow-lg"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                onClick={() => onViewDetail(product.id)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2.5 rounded-lg transition"
              >
                <Eye className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductGrid;
