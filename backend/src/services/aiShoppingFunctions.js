/**
 * Gemini Function Calling Definitions for Shopping Assistant
 * These functions enable structured AI interactions with the shopping system
 */

import { 
  products, 
  searchProducts, 
  getProductsByCategory, 
  getProductsInPriceRange, 
  getProductById 
} from '../data/products.js';

// Function declarations for Gemini AI
export const functionDeclarations = [
  {
    name: 'search_products',
    description: 'Search for products by keyword, category, brand, or specifications. Use this when users ask to find, show, or search for products.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (product name, brand, category, or keywords)'
        },
        minPrice: {
          type: 'number',
          description: 'Minimum price in ETB (optional)'
        },
        maxPrice: {
          type: 'number',
          description: 'Maximum price in ETB (optional)'
        },
        category: {
          type: 'string',
          description: 'Product category (Electronics, Fashion, Home & Kitchen, Books, Sports & Outdoors)'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'get_product_details',
    description: 'Get detailed information about a specific product by ID',
    parameters: {
      type: 'object',
      properties: {
        productId: {
          type: 'number',
          description: 'The unique product ID'
        }
      },
      required: ['productId']
    }
  },
  {
    name: 'recommend_products',
    description: 'Get personalized product recommendations based on user preferences, budget, or use case',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Product category to recommend from'
        },
        budget: {
          type: 'number',
          description: 'Maximum budget in ETB'
        },
        useCase: {
          type: 'string',
          description: 'Intended use or purpose (e.g., "programming", "gaming", "photography")'
        },
        limit: {
          type: 'number',
          description: 'Maximum number of recommendations (default: 3)'
        }
      }
    }
  },
  {
    name: 'compare_products',
    description: 'Compare two or more products by their specifications and features',
    parameters: {
      type: 'object',
      properties: {
        productIds: {
          type: 'array',
          items: { type: 'number' },
          description: 'Array of product IDs to compare (2-4 products)'
        }
      },
      required: ['productIds']
    }
  },
  {
    name: 'add_to_cart',
    description: 'Add a product to the user\'s shopping cart',
    parameters: {
      type: 'object',
      properties: {
        productId: {
          type: 'number',
          description: 'Product ID to add to cart'
        },
        quantity: {
          type: 'number',
          description: 'Quantity to add (default: 1)'
        }
      },
      required: ['productId']
    }
  },
  {
    name: 'get_cart_contents',
    description: 'Get the current contents of the user\'s shopping cart',
    parameters: {
      type: 'object',
      properties: {}
    }
  }
];

// Function implementations
export const functionHandlers = {
  search_products: ({ query, minPrice, maxPrice, category }) => {
    console.log('🔍 Function: search_products', { query, minPrice, maxPrice, category });
    
    let results = [];
    
    // Search by query
    if (query) {
      results = searchProducts(query);
    }
    
    // Filter by category
    if (category && results.length > 0) {
      results = results.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      results = results.filter(p => {
        const matchMin = minPrice === undefined || p.price >= minPrice;
        const matchMax = maxPrice === undefined || p.price <= maxPrice;
        return matchMin && matchMax;
      });
    }
    
    // If no results from query, try category-based search
    if (results.length === 0 && category) {
      results = getProductsByCategory(category);
      
      // Apply price filter
      if (minPrice !== undefined || maxPrice !== undefined) {
        results = results.filter(p => {
          const matchMin = minPrice === undefined || p.price >= minPrice;
          const matchMax = maxPrice === undefined || p.price <= maxPrice;
          return matchMin && matchMax;
        });
      }
    }
    
    return {
      success: true,
      products: results,
      count: results.length
    };
  },

  get_product_details: ({ productId }) => {
    console.log('📦 Function: get_product_details', { productId });
    
    const product = getProductById(productId);
    
    if (!product) {
      return {
        success: false,
        error: 'Product not found'
      };
    }
    
    return {
      success: true,
      product
    };
  },

  recommend_products: ({ category, budget, useCase, limit = 3 }) => {
    console.log('💡 Function: recommend_products', { category, budget, useCase, limit });
    
    let candidates = category ? getProductsByCategory(category) : products;
    
    // Filter by budget
    if (budget) {
      candidates = candidates.filter(p => p.price <= budget);
    }
    
    // Smart filtering based on use case
    if (useCase) {
      const useCaseLower = useCase.toLowerCase();
      candidates = candidates.filter(p => {
        const searchText = `${p.name} ${p.description} ${JSON.stringify(p.specs)}`.toLowerCase();
        
        // Programming/work related
        if (useCaseLower.includes('programming') || useCaseLower.includes('coding') || useCaseLower.includes('development')) {
          return searchText.includes('laptop') || searchText.includes('macbook') || searchText.includes('dell');
        }
        
        // Gaming related
        if (useCaseLower.includes('gaming') || useCaseLower.includes('game')) {
          return searchText.includes('gaming') || (searchText.includes('laptop') && p.price > 100000);
        }
        
        // Photography related
        if (useCaseLower.includes('photo') || useCaseLower.includes('camera')) {
          return searchText.includes('camera') || searchText.includes('phone') || searchText.includes('samsung') || searchText.includes('iphone');
        }
        
        return true;
      });
    }
    
    // Sort by relevance (price, stock, popularity)
    candidates.sort((a, b) => {
      // Prefer in-stock items
      if (a.stock > 0 && b.stock === 0) return -1;
      if (a.stock === 0 && b.stock > 0) return 1;
      
      // Prefer items within budget
      if (budget) {
        const aInBudget = a.price <= budget;
        const bInBudget = b.price <= budget;
        if (aInBudget && !bInBudget) return -1;
        if (!aInBudget && bInBudget) return 1;
      }
      
      // Sort by price (ascending)
      return a.price - b.price;
    });
    
    const recommendations = candidates.slice(0, limit);
    
    // Generate reasoning for each recommendation
    const withReasons = recommendations.map(product => ({
      ...product,
      reason: generateRecommendationReason(product, { budget, useCase })
    }));
    
    return {
      success: true,
      recommendations: withReasons,
      count: withReasons.length
    };
  },

  compare_products: ({ productIds }) => {
    console.log('⚖️ Function: compare_products', { productIds });
    
    if (!productIds || productIds.length < 2) {
      return {
        success: false,
        error: 'Need at least 2 products to compare'
      };
    }
    
    const productsToCompare = productIds
      .map(id => getProductById(id))
      .filter(p => p !== null);
    
    if (productsToCompare.length < 2) {
      return {
        success: false,
        error: 'Some products not found'
      };
    }
    
    return {
      success: true,
      products: productsToCompare,
      comparison: generateComparison(productsToCompare)
    };
  },

  add_to_cart: ({ productId, quantity = 1 }) => {
    console.log('🛒 Function: add_to_cart', { productId, quantity });
    
    const product = getProductById(productId);
    
    if (!product) {
      return {
        success: false,
        error: 'Product not found'
      };
    }
    
    if (product.stock < quantity) {
      return {
        success: false,
        error: `Insufficient stock. Only ${product.stock} available`
      };
    }
    
    // Return action to be executed by route handler
    return {
      success: true,
      action: 'add_to_cart',
      productId,
      quantity,
      product
    };
  },

  get_cart_contents: () => {
    console.log('🛒 Function: get_cart_contents');
    
    // Return action to be executed by route handler (needs sessionId)
    return {
      success: true,
      action: 'get_cart'
    };
  }
};

// Helper function to generate recommendation reasoning
function generateRecommendationReason(product, context) {
  const reasons = [];
  
  if (context.budget && product.price <= context.budget) {
    reasons.push(`within your ${context.budget.toLocaleString()} ETB budget`);
  }
  
  if (context.useCase) {
    const useCase = context.useCase.toLowerCase();
    if (useCase.includes('programming') && product.name.toLowerCase().includes('laptop')) {
      reasons.push('suitable for programming with powerful specs');
    }
    if (useCase.includes('gaming')) {
      reasons.push('great for gaming performance');
    }
    if (useCase.includes('photo')) {
      reasons.push('excellent camera quality');
    }
  }
  
  if (product.stock < 5 && product.stock > 0) {
    reasons.push(`limited stock (only ${product.stock} left)`);
  }
  
  if (product.specs) {
    const specs = JSON.stringify(product.specs).toLowerCase();
    if (specs.includes('16gb') || specs.includes('12gb')) {
      reasons.push('high memory capacity');
    }
    if (specs.includes('ssd')) {
      reasons.push('fast SSD storage');
    }
  }
  
  return reasons.length > 0 ? reasons.join(', ') : 'popular choice';
}

// Helper function to generate product comparison
function generateComparison(products) {
  const comparison = {
    priceRange: {
      min: Math.min(...products.map(p => p.price)),
      max: Math.max(...products.map(p => p.price)),
      cheapest: products.reduce((prev, curr) => prev.price < curr.price ? prev : curr).name,
      mostExpensive: products.reduce((prev, curr) => prev.price > curr.price ? prev : curr).name
    },
    availability: products.map(p => ({
      name: p.name,
      stock: p.stock,
      available: p.stock > 0
    })),
    features: {}
  };
  
  // Compare specs if available
  const specsToCompare = ['storage', 'ram', 'display', 'battery', 'processor'];
  specsToCompare.forEach(spec => {
    const values = products
      .filter(p => p.specs && p.specs[spec])
      .map(p => ({ name: p.name, value: p.specs[spec] }));
    
    if (values.length > 0) {
      comparison.features[spec] = values;
    }
  });
  
  return comparison;
}

export default { functionDeclarations, functionHandlers };
