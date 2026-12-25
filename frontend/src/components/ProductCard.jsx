import { ShoppingCart, Eye, Star } from 'lucide-react';

function ProductCard({ product, onAddToCart = () => { }, onViewDetails = () => { }, compact = false }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  if (compact) {
    // Compact horizontal chat version - Jiji style
    return (
      <div className="bg-white border border-gray-200 rounded-lg hover:border-jiji-green transition-all duration-200 overflow-hidden shadow-sm">
        <div className="flex items-center gap-2 p-2">
          {/* Small Image */}
          <div className="relative w-16 h-16 bg-gray-50 rounded overflow-hidden flex-shrink-0">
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
              <span className="text-sm font-bold text-gray-900">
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
              className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition"
              title="View"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
              className="p-1.5 bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded transition"
              title="Add to Cart"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* AI Recommendation Reason */}
        {product.reason && (
          <div className="px-2 pb-2 pt-0">
            <div className="text-[10px] text-gray-600 bg-jiji-green-light rounded px-2 py-1 flex items-start gap-1">
              <Star className="w-3 h-3 text-jiji-green flex-shrink-0 mt-0.5" fill="currentColor" />
              <span className="line-clamp-2">{product.reason}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full product card - Jiji style
  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden group border border-gray-100">
      {/* Image */}
      <div className="relative h-48 bg-gray-50 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <span className="text-white text-sm font-semibold">Out of Stock</span>
          </div>
        )}
        {product.stock > 0 && product.stock < 5 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
            Only {product.stock} left
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        <div>
          <h3 className="font-semibold text-base text-gray-900 line-clamp-2 group-hover:text-jiji-green transition-colors">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1">{product.category}</p>
        </div>

        <p className="text-sm text-gray-600 line-clamp-2">
          {product.description}
        </p>

        {/* Price */}
        <div className="flex items-baseline space-x-1 pt-1">
          <span className="text-xl font-bold text-gray-900">
            {formatPrice(product.price)}
          </span>
          <span className="text-xs text-gray-500">ETB</span>
        </div>

        {/* Stock */}
        {product.stock > 0 && (
          <div className="flex items-center space-x-1.5">
            <div className="w-2 h-2 bg-jiji-green rounded-full"></div>
            <span className="text-xs text-gray-600">{product.stock} in stock</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-2 pt-2">
          <button
            onClick={() => onViewDetails(product)}
            className="flex-1 flex items-center justify-center space-x-1.5 px-3 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium text-sm rounded transition"
          >
            <Eye className="w-4 h-4" />
            <span>View</span>
          </button>
          <button
            onClick={() => onAddToCart(product)}
            disabled={product.stock === 0}
            className="flex-1 flex items-center justify-center space-x-1.5 px-3 py-2 bg-jiji-orange hover:bg-jiji-orange-hover disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium text-sm rounded transition"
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
