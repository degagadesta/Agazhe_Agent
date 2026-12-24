// Mock product data for demo
export const mockProducts = [
  {
    id: 1,
    name: "Samsung Galaxy S24 Ultra",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 85000,
    currency: "ETB",
    stock: 15,
    description: "Latest flagship smartphone with 200MP camera, S Pen, and powerful Snapdragon 8 Gen 3 processor",
    specs: {
      storage: "256GB",
      ram: "12GB",
      display: "6.8 inch AMOLED",
      battery: "5000mAh"
    },
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"
  },
  {
    id: 2,
    name: "iPhone 15 Pro",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 95000,
    currency: "ETB",
    stock: 8,
    description: "Premium iPhone with titanium design, A17 Pro chip, and advanced camera system",
    specs: {
      storage: "256GB",
      ram: "8GB",
      display: "6.1 inch Super Retina XDR",
      battery: "3274mAh"
    },
    image: "https://images.unsplash.com/photo-1696446702183-cbd0674e3ae1?w=400"
  },
  {
    id: 3,
    name: "MacBook Pro M3",
    category: "Electronics",
    subcategory: "Laptops",
    price: 150000,
    currency: "ETB",
    stock: 5,
    description: "Powerful laptop with M3 chip, stunning Liquid Retina XDR display",
    specs: {
      processor: "Apple M3",
      ram: "16GB",
      storage: "512GB SSD",
      display: "14 inch"
    },
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"
  },
  {
    id: 4,
    name: "Dell XPS 15",
    category: "Electronics",
    subcategory: "Laptops",
    price: 120000,
    currency: "ETB",
    stock: 7,
    description: "High-performance Windows laptop with 12th Gen Intel processor",
    specs: {
      processor: "Intel Core i7-12700H",
      ram: "16GB",
      storage: "1TB SSD",
      display: "15.6 inch 4K"
    },
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400"
  },
  {
    id: 5,
    name: "Sony WH-1000XM5",
    category: "Electronics",
    subcategory: "Audio",
    price: 25000,
    currency: "ETB",
    stock: 20,
    description: "Industry-leading noise canceling wireless headphones",
    specs: {
      type: "Over-ear",
      battery: "30 hours",
      connectivity: "Bluetooth 5.2",
      features: "Active Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400"
  },
  {
    id: 6,
    name: "AirPods Pro 2nd Gen",
    category: "Electronics",
    subcategory: "Audio",
    price: 18000,
    currency: "ETB",
    stock: 25,
    description: "Premium wireless earbuds with adaptive audio and transparency mode",
    specs: {
      type: "In-ear",
      battery: "6 hours",
      connectivity: "Bluetooth",
      features: "Active Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400"
  },
  {
    id: 7,
    name: "Nike Air Max 270",
    category: "Fashion",
    subcategory: "Shoes",
    price: 8500,
    currency: "ETB",
    stock: 30,
    description: "Comfortable running shoes with Air Max cushioning",
    specs: {
      sizes: "40-45",
      material: "Mesh and synthetic",
      color: "Black/White",
      style: "Athletic"
    },
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
  },
  {
    id: 8,
    name: "Levi's 501 Original Jeans",
    category: "Fashion",
    subcategory: "Clothing",
    price: 4500,
    currency: "ETB",
    stock: 40,
    description: "Classic straight-fit jeans in premium denim",
    specs: {
      sizes: "28-38",
      material: "100% Cotton Denim",
      fit: "Straight",
      color: "Blue"
    },
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400"
  },
  {
    id: 9,
    name: "Samsung 55\" 4K Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 55000,
    currency: "ETB",
    stock: 10,
    description: "Crystal UHD 4K Smart TV with HDR and built-in streaming apps",
    specs: {
      size: "55 inch",
      resolution: "4K UHD",
      features: "Smart TV, HDR10+",
      connectivity: "WiFi, Bluetooth, HDMI"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },
  {
    id: 10,
    name: "Instant Pot Duo 7-in-1",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 12000,
    currency: "ETB",
    stock: 15,
    description: "Multi-functional pressure cooker, slow cooker, rice cooker and more",
    specs: {
      capacity: "6 Quarts",
      functions: "7-in-1",
      features: "Programmable, Safety Lock",
      power: "1000W"
    },
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400"
  },
  {
    id: 11,
    name: "Dyson V15 Detect",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 45000,
    currency: "ETB",
    stock: 6,
    description: "Cordless vacuum cleaner with laser dust detection",
    specs: {
      type: "Cordless Stick Vacuum",
      battery: "60 minutes",
      features: "Laser detection, LCD screen",
      weight: "3.0 kg"
    },
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400"
  },
  {
    id: 12,
    name: "The Alchemist by Paulo Coelho",
    category: "Books",
    subcategory: "Fiction",
    price: 850,
    currency: "ETB",
    stock: 50,
    description: "International bestseller about following your dreams",
    specs: {
      author: "Paulo Coelho",
      pages: "208",
      language: "English",
      format: "Paperback"
    },
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400"
  }
];

// Mock AI responses
export const mockAIResponses = {
  'smartphone': {
    message: "Great! I found some excellent smartphones for you. Let me show you our top options:\n\n📱 **Samsung Galaxy S24 Ultra** - 85,000 ETB\n- 200MP camera with S Pen\n- 12GB RAM, 256GB storage\n- 15 units in stock\n\n📱 **iPhone 15 Pro** - 95,000 ETB\n- Titanium design with A17 Pro chip\n- 8GB RAM, 256GB storage\n- 8 units in stock\n\nBoth are flagship devices with excellent performance. The Samsung offers more storage and a larger display, while the iPhone has the premium iOS ecosystem. What's your budget preference?",
    products: [1, 2]
  },
  'laptop': {
    message: "Perfect! I have some great laptops for programming:\n\n💻 **MacBook Pro M3** - 150,000 ETB\n- Apple M3 chip (excellent for development)\n- 16GB RAM, 512GB SSD\n- 14-inch Liquid Retina display\n- Best for: iOS/Mac development, design work\n\n💻 **Dell XPS 15** - 120,000 ETB\n- Intel Core i7-12700H\n- 16GB RAM, 1TB SSD\n- 15.6-inch 4K display\n- Best for: Windows development, more storage\n\nBoth are excellent for programming. The MacBook has better battery life and performance per watt, while the Dell offers more storage and a larger screen. Which do you prefer?",
    products: [3, 4]
  },
  'headphone': {
    message: "Here are our premium headphones:\n\n🎧 **Sony WH-1000XM5** - 25,000 ETB\n- Industry-leading noise cancellation\n- 30 hours battery life\n- Over-ear comfort\n- 20 units in stock\n\n🎧 **AirPods Pro 2nd Gen** - 18,000 ETB\n- Adaptive audio\n- 6 hours battery (30 with case)\n- In-ear, portable design\n- 25 units in stock\n\nThe Sony offers better battery and comfort for long sessions, while the AirPods are more portable and integrate perfectly with Apple devices. What's your preference?",
    products: [5, 6]
  },
  'compare': {
    message: "Let me compare the iPhone 15 Pro and Samsung Galaxy S24 Ultra for you:\n\n**iPhone 15 Pro** (95,000 ETB)\n✅ Titanium premium build\n✅ A17 Pro chip (fastest mobile processor)\n✅ iOS ecosystem integration\n✅ Better video recording\n❌ Smaller battery\n❌ No S Pen\n\n**Samsung Galaxy S24 Ultra** (85,000 ETB)\n✅ 10,000 ETB cheaper\n✅ Larger 6.8\" display\n✅ 200MP camera\n✅ Built-in S Pen\n✅ 5000mAh battery\n❌ Android updates slower\n\n**My Recommendation:** If you want the absolute best performance and camera quality, go for iPhone. If you want better value, larger screen, and S Pen productivity, choose Samsung!",
    products: [2, 1]
  },
  'budget': {
    message: "Great! Here are excellent products under 20,000 ETB:\n\n🎧 **Sony WH-1000XM5** - 25,000 ETB (slightly over but worth it!)\n🎧 **AirPods Pro** - 18,000 ETB\n📚 **The Alchemist** - 850 ETB\n👟 **Nike Air Max 270** - 8,500 ETB\n👖 **Levi's 501 Jeans** - 4,500 ETB\n🍳 **Instant Pot 7-in-1** - 12,000 ETB\n\nI recommend the AirPods Pro if you're looking for audio, or the Nike shoes for fashion. Both offer great value!",
    products: [6, 7, 8, 10, 12]
  },
  'default': {
    message: "👋 I'd be happy to help you find the perfect product! Here's what I can assist you with:\n\n🔍 **Product Search**: \"Show me smartphones\", \"I need a laptop\"\n💰 **Budget Shopping**: \"Products under 50,000 ETB\"\n⚖️ **Comparisons**: \"Compare iPhone and Samsung\"\n📦 **Categories**: Electronics, Fashion, Home & Kitchen, Books\n\nI have access to 12+ products including smartphones, laptops, headphones, and more. What are you looking for today?",
    products: []
  }
};

// Function to get mock AI response
export function getMockAIResponse(userMessage) {
  const message = userMessage.toLowerCase();
  
  if (message.includes('smartphone') || message.includes('phone') || message.includes('mobile')) {
    return mockAIResponses.smartphone;
  }
  if (message.includes('laptop') || message.includes('computer') || message.includes('programming')) {
    return mockAIResponses.laptop;
  }
  if (message.includes('headphone') || message.includes('audio') || message.includes('earbuds')) {
    return mockAIResponses.headphone;
  }
  if (message.includes('compare')) {
    return mockAIResponses.compare;
  }
  if (message.includes('budget') || message.includes('under') || message.includes('cheap')) {
    return mockAIResponses.budget;
  }
  
  return mockAIResponses.default;
}
