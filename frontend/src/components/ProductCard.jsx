import { ShoppingCart, Eye, Star } from 'lucide-react';

function ProductCard({ product, onAddToCart = () => { }, onViewDetails = () => { }, compact = false }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  if (compact) {
    // Compact horizontal chat version - small card
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg hover:border-orange-300 transition-all duration-200 overflow-hidden">
        <div className="flex items-center gap-2 p-2">
          {/* Small Image */}
          <div className="relative w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.stock === 0 && (
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                <span className="text-white text-[10px] font-semibold">Out</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-xs text-gray-900 line-clamp-1">
              {product.name}
            </h4>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-sm font-bold text-orange-600">
                {formatPrice(product.price)}
              </span>
              <span className="text-[10px] text-gray-500">ETB</span>
            </div>
            {product.stock > 0 && product.stock < 5 && (
              <span className="text-[10px] text-red-600 font-medium">Only {product.stock} left</span>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-1 flex-shrink-0">
            <button
              onClick={() => onViewDetails(product)}
              className="p-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded transition"
              title="View"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
              className="p-1.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-300 disabled:to-gray-300 text-white rounded transition"
              title="Add to Cart"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* AI Recommendation Reason - NEW */}
        {product.reason && (
          <div className="px-2 pb-2 pt-0">
            <div className="text-[10px] text-gray-600 bg-blue-50 rounded px-2 py-1 flex items-start gap-1">
              <Star className="w-3 h-3 text-blue-500 flex-shrink-0 mt-0.5" fill="currentColor" />
              <span className="line-clamp-2">{product.reason}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full product card (existing version)
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Image */}
      <div className="relative h-56 bg-gray-100 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <span className="text-white text-lg font-bold">Out of Stock</span>
          </div>
        )}
        {product.stock > 0 && product.stock < 5 && (
          <div className="absolute top-3 right-3 bg-red-500 text-white text-sm font-semibold px-3 py-1 rounded-full">
            Only {product.stock} left!
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        <div>
          <h3 className="font-bold text-lg text-gray-900 line-clamp-2 group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500 mt-1">{product.category}</p>
        </div>

        <p className="text-sm text-gray-600 line-clamp-2">
          {product.description}
        </p>

        {/* Price */}
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold text-orange-600">
            {formatPrice(product.price)}
          </span>
          <span className="text-sm text-gray-500">ETB</span>
        </div>

        {/* Stock */}
        {product.stock > 0 && (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">{product.stock} available</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-2 pt-2">
          <button
            onClick={() => onViewDetails(product)}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition"
          >
            <Eye className="w-4 h-4" />
            <span>View Details</span>
          </button>
          <button
            onClick={() => onAddToCart(product)}
            disabled={product.stock === 0}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-300 disabled:to-gray-300 text-white font-medium rounded-lg transition shadow-md hover:shadow-lg"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
