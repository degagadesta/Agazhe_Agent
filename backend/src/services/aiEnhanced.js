/**
 * Enhanced AI Service with Gemini Function Calling
 * Supports bilingual (English/Amharic), product search, recommendations, and cart operations
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { functionDeclarations, functionHandlers } from './aiShoppingFunctions.js';

// Get API key dynamically
function getAPIKey() {
  return process.env.GEMINI_API_KEY;
}

function isAPIConfigured() {
  const key = getAPIKey();
  return key && key !== 'dummy-key' && key.length > 10;
}

// Detect language from message
function detectLanguage(message) {
  // Simple Amharic detection (checks for Ethiopic script Unicode range)
  const amharicPattern = /[\u1200-\u137F]/;
  return amharicPattern.test(message) ? 'am' : 'en';
}

// System instructions for bilingual support
const getSystemInstructions = (language) => {
  if (language === 'am') {
    return `አንተ የአዘህ Agent የመሸጫ ረዳት AI ነህ። 

የእርስዎ ሚና:
- ተጠቃሚዎች ምርቶችን እንዲያገኙ ይርዳቸው
- በአማርኛ ተፈጥሮአዊ እና ወዳጃዊ መልስ ይስጡ
- ስለምርት ዋጋዎች በኢትዮጵያ ብር (ETB) ይናገሩ
- አስፈላጊ ሲሆን ብቻ ተግባራትን ይጠቀሙ
- መረጃን ከዳታቤዝ መጠቀም አለብዎት - ምንም ምርቶችን አትፍጠሩ

ሁሌም በአማርኛ መልስ ይስጡ።`;
  }
  
  return `You are an AI shopping assistant for Agazhe Agent, an Ethiopian e-commerce platform.

Your role:
- Help users discover and find products
- Provide personalized recommendations
- Answer questions about products
- Assist with cart operations
- Support product comparisons

Guidelines:
- Be friendly, professional, and concise
- Always mention prices in Ethiopian Birr (ETB)
- Use emojis sparingly (1-2 per message)
- Use functions to search products, get recommendations, and manage cart
- Never invent products or prices - only use data from function responses
- When showing products, briefly explain why they match the request
- If a function returns no results, suggest alternatives

Available functions:
- search_products: Search by keyword, category, price range
- get_product_details: Get detailed info about a specific product
- recommend_products: Get personalized recommendations
- compare_products: Compare multiple products
- add_to_cart: Add product to cart (requires user confirmation)
- get_cart_contents: View cart contents

Always respond in the same language the user uses.`;
};

/**
 * Enhanced chat function with function calling
 */
export async function chatWithFunctions(userMessage, history = [], sessionId = null) {
  console.log('🤖 AI Enhanced Chat received:', userMessage);
  
  const language = detectLanguage(userMessage);
  console.log(`🌐 Detected language: ${language === 'am' ? 'Amharic' : 'English'}`);
  
  // Check API configuration
  if (!isAPIConfigured()) {
    console.log('⚠️  Gemini API not configured, using basic fallback');
    // Import and use basic AI service as fallback
    const { chat } = await import('./ai.js');
    return await chat(userMessage, history);
  }
  
  try {
    const genAI = new GoogleGenerativeAI(getAPIKey());
    
    // Create model with function declarations
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-pro',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1500,
      },
      tools: [{ functionDeclarations }],
      systemInstruction: getSystemInstructions(language)
    });
    
    // Prepare chat history
    const chatHistory = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: msg.products && msg.products.length > 0
        ? [
            { text: msg.content },
            { text: `\n[Context: ${msg.products.length} products were shown]` }
          ]
        : [{ text: msg.content }]
    }));
    
    // Start chat session
    const chat = model.startChat({
      history: chatHistory
    });
    
    console.log('📤 Sending message to Gemini...');
    let result = await chat.sendMessage(userMessage);
    let response = result.response;
    
    // Handle function calls
    let functionCallResults = [];
    let products = [];
    let cartAction = null;
    
    while (response.functionCalls()) {
      const functionCalls = response.functionCalls();
      console.log('🔧 Function calls requested:', functionCalls.length);
      
      const functionResponses = [];
      
      for (const call of functionCalls) {
        console.log(`  📞 Calling: ${call.name}`, call.args);
        
        try {
          const handler = functionHandlers[call.name];
          if (!handler) {
            throw new Error(`Unknown function: ${call.name}`);
          }
          
          const functionResult = handler(call.args);
          functionCallResults.push({ name: call.name, result: functionResult });
          
          // Extract products from function results
          if (functionResult.products) {
            products = [...products, ...functionResult.products];
          }
          if (functionResult.recommendations) {
            products = [...products, ...functionResult.recommendations];
          }
          if (functionResult.product) {
            products = [...products, functionResult.product];
          }
          
          // Handle cart actions (need to be executed by route handler)
          if (functionResult.action === 'add_to_cart') {
            cartAction = functionResult;
          }
          if (functionResult.action === 'get_cart') {
            cartAction = functionResult;
          }
          
          functionResponses.push({
            functionResponse: {
              name: call.name,
              response: functionResult
            }
          });
          
          console.log(`  ✅ ${call.name} completed`);
        } catch (error) {
          console.error(`  ❌ Error in ${call.name}:`, error.message);
          functionResponses.push({
            functionResponse: {
              name: call.name,
              response: {
                success: false,
                error: error.message
              }
            }
          });
        }
      }
      
      // Send function responses back to model
      console.log('📤 Sending function responses to Gemini...');
      result = await chat.sendMessage(functionResponses);
      response = result.response;
    }
    
    // Get final text response
    const responseText = response.text();
    console.log('✅ Gemini response received');
    
    // Remove duplicates from products array
    const uniqueProducts = Array.from(
      new Map(products.map(p => [p.id, p])).values()
    );
    
    return {
      message: responseText,
      products: uniqueProducts,
      language,
      functionCalls: functionCallResults,
      cartAction // If present, route handler should execute this
    };
    
  } catch (error) {
    console.error('❌ Gemini API error:', error.message);
    
    // Fallback to basic AI service
    console.log('🔄 Falling back to basic AI service');
    const { chat } = await import('./ai.js');
    const fallbackResult = await chat(userMessage, history);
    return {
      ...fallbackResult,
      language,
      fallbackUsed: true
    };
  }
}

/**
 * Process cart action returned by AI
 */
export async function executeCartAction(cartAction, sessionId, cartService) {
  if (!cartAction) return null;
  
  try {
    if (cartAction.action === 'add_to_cart') {
      return await cartService.addToCart(sessionId, cartAction.productId, cartAction.quantity);
    }
    
    if (cartAction.action === 'get_cart') {
      return await cartService.getCart(sessionId);
    }
    
    return null;
  } catch (error) {
    console.error('❌ Cart action error:', error);
    throw error;
  }
}

/**
 * Translate messages for bilingual support
 */
export async function translateMessage(message, targetLanguage) {
  if (!isAPIConfigured()) {
    return message; // No translation without API
  }
  
  try {
    const genAI = new GoogleGenerativeAI(getAPIKey());
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 500,
      }
    });
    
    const prompt = targetLanguage === 'am'
      ? `Translate the following text to Amharic. Only return the translation, no explanations:\n\n${message}`
      : `Translate the following Amharic text to English. Only return the translation, no explanations:\n\n${message}`;
    
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Translation error:', error);
    return message; // Return original on error
  }
}

export default {
  chatWithFunctions,
  executeCartAction,
  translateMessage,
  detectLanguage
};
