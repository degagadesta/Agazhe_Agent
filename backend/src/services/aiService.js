import { GoogleGenerativeAI } from '@google/generative-ai';
import { products, searchProducts, getProductsByCategory, getProductsInPriceRange } from '../data/products.js';
import { getActiveGeminiKey, isQuotaError, rotateGeminiKey } from './geminiKeys.js';

function buildModel(apiKey) {
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-pro',
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    }
  });
}

// Function calling definitions
const tools = [
  {
    name: 'search_products',
    description: 'Search for products by keyword in name, description, or category',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query keyword'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'get_products_by_category',
    description: 'Get all products in a specific category',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Product category (Electronics, Fashion, Home & Kitchen, Books, Sports & Outdoors)'
        }
      },
      required: ['category']
    }
  },
  {
    name: 'get_products_in_price_range',
    description: 'Find products within a specific price range in Ethiopian Birr (ETB)',
    parameters: {
      type: 'object',
      properties: {
        min: {
          type: 'number',
          description: 'Minimum price in ETB'
        },
        max: {
          type: 'number',
          description: 'Maximum price in ETB'
        }
      },
      required: ['min', 'max']
    }
  },
  {
    name: 'get_product_details',
    description: 'Get detailed information about a specific product by ID',
    parameters: {
      type: 'object',
      properties: {
        product_id: {
          type: 'number',
          description: 'Product ID'
        }
      },
      required: ['product_id']
    }
  },
  {
    name: 'compare_products',
    description: 'Compare two or more products by their IDs',
    parameters: {
      type: 'object',
      properties: {
        product_ids: {
          type: 'array',
          items: { type: 'number' },
          description: 'Array of product IDs to compare'
        }
      },
      required: ['product_ids']
    }
  }
];

// Execute function calls
function executeFunction(functionName, args) {
  switch (functionName) {
    case 'search_products':
      return searchProducts(args.query);
    case 'get_products_by_category':
      return getProductsByCategory(args.category);
    case 'get_products_in_price_range':
      return getProductsInPriceRange(args.min, args.max);
    case 'get_product_details':
      return products.find(p => p.id === args.product_id);
    case 'compare_products':
      return args.product_ids.map(id => products.find(p => p.id === id));
    default:
      return null;
  }
}

export async function chatWithAI(userMessage, conversationHistory = []) {
  try {
    const model = buildModel(getActiveGeminiKey());

    // Build conversation context
    const systemPrompt = `You are an AI shopping assistant for an Ethiopian e-commerce platform. Your role is to help customers find products, answer questions, and provide recommendations.

Product Database Available:
${JSON.stringify(products.slice(0, 3), null, 2)}... and ${products.length - 3} more products.

Guidelines:
- Be friendly, helpful, and conversational
- When users ask about products, search the database using the available functions
- Provide product recommendations based on user needs and budget
- Always mention prices in Ethiopian Birr (ETB)
- If a product is out of stock (stock: 0), inform the user
- Help users compare products when asked
- Provide detailed specifications when relevant
- Ask clarifying questions if the user's request is unclear
- Format product information clearly with prices, key specs, and availability

Available product categories: Electronics, Fashion, Home & Kitchen, Books, Sports & Outdoors

Remember: You have access to real product data. Use the function calls to retrieve accurate information instead of making up products.`;

    // Create chat history
    const history = conversationHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'I understand. I am an AI shopping assistant for your Ethiopian e-commerce platform. I will help customers find products, provide recommendations, and answer questions using the available product database and function calls. How can I assist you today?' }] },
        ...history
      ],
      generationConfig: {
        temperature: 0.7,
      },
    });

    const result = await chat.sendMessage(userMessage);
    const response = result.response;
    let aiMessage = response.text();

    // Check if AI wants to call functions (simulated function calling)
    // For demo purposes, we'll use simple keyword matching
    let functionResults = null;

    if (userMessage.toLowerCase().includes('search') ||
      userMessage.toLowerCase().includes('looking for') ||
      userMessage.toLowerCase().includes('show me') ||
      userMessage.toLowerCase().includes('find')) {

      // Extract search terms
      const searchTerms = userMessage.toLowerCase()
        .replace(/search|looking for|show me|find|i want|i need/g, '')
        .trim();

      if (searchTerms) {
        functionResults = searchProducts(searchTerms);
      }
    }

    // If we got function results, ask AI to format them
    if (functionResults && functionResults.length > 0) {
      const enhancedPrompt = `Based on the user's request "${userMessage}", here are the matching products from our database:

${JSON.stringify(functionResults, null, 2)}

Please present these products to the user in a friendly, helpful way. Include prices, key specifications, and availability. Format the response clearly.`;

      const enhancedResult = await chat.sendMessage(enhancedPrompt);
      aiMessage = enhancedResult.response.text();
    }

    return {
      message: aiMessage,
      products: functionResults || []
    };

  } catch (error) {
    // Quota exhaustion: rotate to the next key and retry the request once
    if (isQuotaError(error) && rotateGeminiKey(error.message)) {
      return chatWithAI(userMessage, conversationHistory);
    }
    console.error('AI Service Error:', error);
    throw new Error('Failed to process AI request: ' + error.message);
  }
}
