import { GoogleGenerativeAI } from '@google/generative-ai';
import { products, searchProducts, getProductsByCategory, getProductsInPriceRange, getProductById } from '../data/products.js';

// Get API key dynamically (not at import time)
function getAPIKey() {
  return process.env.GEMINI_API_KEY;
}

function isAPIConfigured() {
  const key = getAPIKey();
  return key && key !== 'dummy-key' && key.length > 10;
}

const SYSTEM_CONTEXT = `You are an AI shopping assistant for Agazhe Agent, an Ethiopian e-commerce platform.

AVAILABLE PRODUCTS:
${JSON.stringify(products.slice(0, 5), null, 2)}
... and ${products.length - 5} more products.

GUIDELINES:
- Be friendly, professional, and concise
- Always mention prices in Ethiopian Birr (ETB)
- Use emojis sparingly (1-2 per message)
- When users ask about products, describe what you found
- Provide 2-3 product recommendations max per response
- Format nicely with line breaks
- If stock is 0, mention it's out of stock

AVAILABLE FUNCTIONS:
- search_products(query) - Search by keyword
- get_products_by_category(category) - Filter by category
- get_products_in_price_range(min, max) - Filter by price
- compare_products(ids) - Compare multiple products

CATEGORIES: Electronics, Fashion, Home & Kitchen, Books, Sports & Outdoors`;

// Smart product search using keywords
function findRelevantProducts(message) {
  const lower = message.toLowerCase();
  const keywords = {
    smartphone: ['smartphone', 'phone', 'mobile', 'samsung', 'iphone', 'galaxy'],
    laptop: ['laptop', 'computer', 'macbook', 'dell', 'programming', 'coding'],
    headphone: ['headphone', 'headset', 'earbuds', 'airpods', 'sony', 'audio'],
    tv: ['tv', 'television', 'screen', 'display'],
    fashion: ['shoe', 'shoes', 'jeans', 'clothing', 'nike', 'levis'],
    kitchen: ['kitchen', 'cooking', 'instant pot', 'appliance'],
    book: ['book', 'read', 'alchemist'],
  };

  let matchedProducts = [];

  // Check for category/keyword matches first
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => lower.includes(word))) {
      matchedProducts = searchProducts(words.find(w => lower.includes(w)));
      break;
    }
  }

  // Check for price ranges
  const priceMatch = lower.match(/under\s+(\d+)|less than\s+(\d+)|below\s+(\d+)|around\s+(\d+)|about\s+(\d+)/);
  if (priceMatch) {
    const targetPrice = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3] || priceMatch[4] || priceMatch[5]);

    // If we have keyword matches, filter those by price
    if (matchedProducts.length > 0) {
      const withinBudget = matchedProducts.filter(p => p.price <= targetPrice);

      // Return empty if no products within budget (no recommendations)
      return withinBudget;
    } else {
      // No keyword match, search all products by price
      return getProductsInPriceRange(0, targetPrice);
    }
  }

  return matchedProducts;
}

// Generate AI response
export async function chat(userMessage, history = []) {
  console.log('🤖 AI Chat received:', userMessage);

  const foundProducts = findRelevantProducts(userMessage);
  console.log('📦 Found products:', foundProducts.length);

  // Check API key at runtime
  if (!isAPIConfigured()) {
    console.log('⚠️  Using fallback mode');
    return generateFallbackResponse(userMessage, foundProducts);
  }

  try {
    console.log('🌐 Calling Gemini API...');
    const genAI = new GoogleGenerativeAI(getAPIKey());
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 800,
      },
    });

    const chatHistory = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const chatSession = model.startChat({
      history: [
        { role: 'user', parts: [{ text: SYSTEM_CONTEXT }] },
        { role: 'model', parts: [{ text: 'Understood. I am an AI shopping assistant for Agazhe Agent. How can I help you today?' }] },
        ...chatHistory,
      ],
    });

    let prompt = userMessage;
    if (foundProducts.length > 0) {
      prompt += `\n\nFound products:\n${JSON.stringify(foundProducts, null, 2)}`;
    }

    const result = await chatSession.sendMessage(prompt);
    const responseText = result.response.text();

    console.log('✅ Gemini response received');
    return {
      message: responseText,
      products: foundProducts,
    };
  } catch (error) {
    console.error('❌ Gemini API error:', error.message);
    return generateFallbackResponse(userMessage, foundProducts);
  }
}

// Smart fallback when API unavailable
function generateFallbackResponse(message, products) {
  console.log('🔄 Generating fallback response');
  const lower = message.toLowerCase();

  if (products.length > 0) {
    const topProducts = products.slice(0, 3);
    let response = `I found ${products.length} product${products.length > 1 ? 's' : ''} for you:\n\n`;

    topProducts.forEach((p, i) => {
      response += `${i + 1}. **${p.name}** - ${p.price.toLocaleString()} ETB\n`;
      response += `   ${p.description.substring(0, 80)}...\n`;
      response += `   Stock: ${p.stock} available\n\n`;
    });

    if (products.length > 3) {
      response += `...and ${products.length - 3} more options available!`;
    }

    console.log('✅ Fallback response generated with products');
    return { message: response, products };
  }

  // No products found - provide helpful not found message
  const priceMatch = lower.match(/under\s+(\d+)|less than\s+(\d+)|below\s+(\d+)/);
  const categoryMatch = lower.match(/smartphone|phone|laptop|computer|headphone|tv|shoe|book/i);

  if (priceMatch && categoryMatch) {
    const targetPrice = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3]);
    const category = categoryMatch[0];

    console.log('✅ Fallback: not found with price and category');
    return {
      message: `We currently don't have ${category}s under ${targetPrice.toLocaleString()} ETB available in our inventory.\n\nWould you like to:\n• See ${category}s at any price?\n• Explore other products within your budget?\n• Check out different categories?`,
      products: []
    };
  }

  if (categoryMatch) {
    const category = categoryMatch[0];
    console.log('✅ Fallback: category not found');
    return {
      message: `We currently don't have ${category}s available in our inventory.\n\nWould you like to explore other products or categories?`,
      products: []
    };
  }

  if (priceMatch) {
    const targetPrice = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3]);
    console.log('✅ Fallback: price range not found');
    return {
      message: `We currently don't have products under ${targetPrice.toLocaleString()} ETB available.\n\nWould you like to explore products at different price ranges?`,
      products: []
    };
  }

  if (lower.includes('compare')) {
    return {
      message: 'To compare products, please specify which items you\'d like to compare. For example: "Compare iPhone 15 Pro and Samsung S24"',
      products: [],
    };
  }

  if (lower.includes('help') || lower.includes('what can')) {
    console.log('✅ Fallback: help response');
    return {
      message: `I can help you:
      
📱 Find products ("Show me smartphones")
💰 Search by budget ("Under 50,000 ETB")
⚖️ Compare items ("Compare laptops")
🏷️ Browse categories (Electronics, Fashion, etc.)

What would you like to explore?`,
      products: [],
    };
  }

  console.log('✅ Fallback: default response');
  return {
    message: 'I\'d be happy to help you find products! Try asking about smartphones, laptops, headphones, or any other items you\'re looking for.',
    products: [],
  };
}

export default { chat };
