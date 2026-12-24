// Mock product data for demo
export const mockProducts = [
  // === SMARTPHONES (Budget to Premium) ===
  {
    id: 1,
    name: "Samsung Galaxy A14",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 12000,
    currency: "ETB",
    stock: 35,
    description: "Budget-friendly smartphone with large display and long battery life",
    specs: {
      storage: "64GB",
      ram: "4GB",
      display: "6.6 inch LCD",
      battery: "5000mAh",
      camera: "50MP"
    },
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"
  },
  {
    id: 2,
    name: "iPhone 13",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 55000,
    currency: "ETB",
    stock: 18,
    description: "Previous generation iPhone with excellent camera and A15 chip",
    specs: {
      storage: "128GB",
      ram: "4GB",
      display: "6.1 inch Super Retina XDR",
      battery: "3240mAh",
      camera: "12MP Dual"
    },
    image: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=400"
  },
  {
    id: 3,
    name: "Samsung Galaxy S24 Ultra",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 85000,
    currency: "ETB",
    stock: 15,
    description: "Latest flagship smartphone with 200MP camera, S Pen, and Snapdragon 8 Gen 3",
    specs: {
      storage: "256GB",
      ram: "12GB",
      display: "6.8 inch AMOLED",
      battery: "5000mAh",
      camera: "200MP"
    },
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"
  },
  {
    id: 4,
    name: "iPhone 15 Pro",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 95000,
    currency: "ETB",
    stock: 8,
    description: "Premium iPhone with titanium design, A17 Pro chip, and advanced camera",
    specs: {
      storage: "256GB",
      ram: "8GB",
      display: "6.1 inch Super Retina XDR",
      battery: "3274mAh",
      camera: "48MP Triple"
    },
    image: "https://images.unsplash.com/photo-1696446702183-cbd0674e3ae1?w=400"
  },
  {
    id: 5,
    name: "Google Pixel 8",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 45000,
    currency: "ETB",
    stock: 12,
    description: "AI-powered Android phone with amazing camera and clean software",
    specs: {
      storage: "128GB",
      ram: "8GB",
      display: "6.2 inch OLED",
      battery: "4575mAh",
      camera: "50MP Dual"
    },
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"
  },
  {
    id: 6,
    name: "OnePlus 12",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 38000,
    currency: "ETB",
    stock: 20,
    description: "Flagship killer with fast charging and smooth performance",
    specs: {
      storage: "256GB",
      ram: "12GB",
      display: "6.7 inch AMOLED 120Hz",
      battery: "5400mAh",
      camera: "50MP Triple"
    },
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"
  },

  // === LAPTOPS (Budget to Premium) ===
  {
    id: 7,
    name: "HP Pavilion 15",
    category: "Electronics",
    subcategory: "Laptops",
    price: 35000,
    currency: "ETB",
    stock: 25,
    description: "Affordable laptop for everyday tasks and light work",
    specs: {
      processor: "Intel Core i3-1215U",
      ram: "8GB",
      storage: "256GB SSD",
      display: "15.6 inch HD"
    },
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"
  },
  {
    id: 8,
    name: "Lenovo ThinkPad E14",
    category: "Electronics",
    subcategory: "Laptops",
    price: 55000,
    currency: "ETB",
    stock: 15,
    description: "Business laptop with excellent keyboard and durability",
    specs: {
      processor: "Intel Core i5-1335U",
      ram: "16GB",
      storage: "512GB SSD",
      display: "14 inch FHD"
    },
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400"
  },
  {
    id: 9,
    name: "ASUS ROG Strix G15",
    category: "Electronics",
    subcategory: "Laptops",
    price: 95000,
    currency: "ETB",
    stock: 8,
    description: "Gaming laptop with RTX 4060 graphics and 144Hz display",
    specs: {
      processor: "AMD Ryzen 7 7735HS",
      ram: "16GB",
      storage: "1TB SSD",
      display: "15.6 inch FHD 144Hz",
      gpu: "RTX 4060"
    },
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400"
  },
  {
    id: 10,
    name: "Dell XPS 15",
    category: "Electronics",
    subcategory: "Laptops",
    price: 120000,
    currency: "ETB",
    stock: 7,
    description: "Premium Windows laptop with stunning 4K display and powerful performance",
    specs: {
      processor: "Intel Core i7-12700H",
      ram: "16GB",
      storage: "1TB SSD",
      display: "15.6 inch 4K OLED"
    },
    image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400"
  },
  {
    id: 11,
    name: "MacBook Air M2",
    category: "Electronics",
    subcategory: "Laptops",
    price: 95000,
    currency: "ETB",
    stock: 10,
    description: "Thin and light laptop with incredible battery life",
    specs: {
      processor: "Apple M2",
      ram: "8GB",
      storage: "256GB SSD",
      display: "13.6 inch Liquid Retina"
    },
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"
  },
  {
    id: 12,
    name: "MacBook Pro M3",
    category: "Electronics",
    subcategory: "Laptops",
    price: 150000,
    currency: "ETB",
    stock: 5,
    description: "Professional laptop with M3 chip for creators and developers",
    specs: {
      processor: "Apple M3 Pro",
      ram: "18GB",
      storage: "512GB SSD",
      display: "14 inch Liquid Retina XDR"
    },
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"
  },

  // === HEADPHONES & AUDIO (Budget to Premium) ===
  {
    id: 13,
    name: "JBL Tune 510BT",
    category: "Electronics",
    subcategory: "Audio",
    price: 3500,
    currency: "ETB",
    stock: 50,
    description: "Budget wireless headphones with 40-hour battery life",
    specs: {
      type: "On-ear",
      battery: "40 hours",
      connectivity: "Bluetooth 5.0",
      features: "Foldable, Lightweight"
    },
    image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400"
  },
  {
    id: 14,
    name: "Samsung Galaxy Buds2 Pro",
    category: "Electronics",
    subcategory: "Audio",
    price: 12000,
    currency: "ETB",
    stock: 30,
    description: "Premium wireless earbuds with active noise cancellation",
    specs: {
      type: "In-ear",
      battery: "5 hours + 18 hours case",
      connectivity: "Bluetooth 5.3",
      features: "ANC, 360 Audio"
    },
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400"
  },
  {
    id: 15,
    name: "AirPods Pro 2nd Gen",
    category: "Electronics",
    subcategory: "Audio",
    price: 18000,
    currency: "ETB",
    stock: 25,
    description: "Premium Apple earbuds with adaptive audio and transparency mode",
    specs: {
      type: "In-ear",
      battery: "6 hours + 24 hours case",
      connectivity: "Bluetooth",
      features: "Adaptive ANC, Spatial Audio"
    },
    image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400"
  },
  {
    id: 16,
    name: "Sony WH-1000XM5",
    category: "Electronics",
    subcategory: "Audio",
    price: 25000,
    currency: "ETB",
    stock: 20,
    description: "Industry-leading noise canceling over-ear headphones",
    specs: {
      type: "Over-ear",
      battery: "30 hours",
      connectivity: "Bluetooth 5.2",
      features: "Premium ANC, LDAC"
    },
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400"
  },
  {
    id: 17,
    name: "Bose QuietComfort Ultra",
    category: "Electronics",
    subcategory: "Audio",
    price: 28000,
    currency: "ETB",
    stock: 15,
    description: "Premium comfort with world-class noise cancellation",
    specs: {
      type: "Over-ear",
      battery: "24 hours",
      connectivity: "Bluetooth 5.3",
      features: "Immersive Audio, ANC"
    },
    image: "https://images.unsplash.com/photo-1545127398-14699f92334b?w=400"
  },

  // === SHOES (Budget to Premium) ===
  {
    id: 18,
    name: "Adidas Ultraboost 22",
    category: "Fashion",
    subcategory: "Shoes",
    price: 12000,
    currency: "ETB",
    stock: 25,
    description: "Premium running shoes with responsive Boost cushioning",
    specs: {
      sizes: "39-46",
      material: "Primeknit",
      color: "Black/White",
      style: "Running"
    },
    image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400"
  },
  {
    id: 19,
    name: "Nike Air Max 270",
    category: "Fashion",
    subcategory: "Shoes",
    price: 8500,
    currency: "ETB",
    stock: 30,
    description: "Comfortable lifestyle shoes with visible Air cushioning",
    specs: {
      sizes: "40-45",
      material: "Mesh and synthetic",
      color: "Black/White",
      style: "Athletic"
    },
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
  },
  {
    id: 20,
    name: "Converse Chuck Taylor All Star",
    category: "Fashion",
    subcategory: "Shoes",
    price: 4500,
    currency: "ETB",
    stock: 45,
    description: "Classic canvas sneakers, timeless style",
    specs: {
      sizes: "36-44",
      material: "Canvas",
      color: "Various",
      style: "Casual"
    },
    image: "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=400"
  },
  {
    id: 21,
    name: "Puma RS-X",
    category: "Fashion",
    subcategory: "Shoes",
    price: 6500,
    currency: "ETB",
    stock: 20,
    description: "Retro-inspired chunky sneakers with bold design",
    specs: {
      sizes: "38-44",
      material: "Mesh and leather",
      color: "Multi",
      style: "Lifestyle"
    },
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400"
  },

  // === TVs (Budget to Premium) ===
  {
    id: 22,
    name: "Samsung 43\" Full HD Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 32000,
    currency: "ETB",
    stock: 15,
    description: "Affordable smart TV with built-in streaming apps",
    specs: {
      size: "43 inch",
      resolution: "Full HD 1080p",
      features: "Smart TV, HDR",
      connectivity: "WiFi, HDMI"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },
  {
    id: 23,
    name: "LG 55\" 4K UHD Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 48000,
    currency: "ETB",
    stock: 12,
    description: "4K resolution with webOS and AI ThinQ",
    specs: {
      size: "55 inch",
      resolution: "4K UHD",
      features: "Smart TV, HDR10, Dolby Vision",
      connectivity: "WiFi, Bluetooth, HDMI"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },
  {
    id: 24,
    name: "Samsung 65\" QLED 4K Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 75000,
    currency: "ETB",
    stock: 8,
    description: "Premium QLED display with quantum dot technology",
    specs: {
      size: "65 inch",
      resolution: "4K UHD",
      features: "QLED, Smart TV, HDR10+, 120Hz",
      connectivity: "WiFi, Bluetooth, HDMI 2.1"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },
  {
    id: 25,
    name: "Sony 55\" OLED 4K Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 95000,
    currency: "ETB",
    stock: 5,
    description: "Premium OLED with perfect blacks and incredible contrast",
    specs: {
      size: "55 inch",
      resolution: "4K UHD",
      features: "OLED, Smart TV, Dolby Vision, 120Hz",
      connectivity: "WiFi, Bluetooth, HDMI 2.1"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },

  // === HOME APPLIANCES ===
  {
    id: 26,
    name: "Instant Pot Duo 7-in-1",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 12000,
    currency: "ETB",
    stock: 15,
    description: "Multi-functional pressure cooker for fast meal preparation",
    specs: {
      capacity: "6 Quarts",
      functions: "7-in-1",
      features: "Programmable, Safety Lock",
      power: "1000W"
    },
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400"
  },
  {
    id: 27,
    name: "Dyson V15 Detect",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 45000,
    currency: "ETB",
    stock: 6,
    description: "Cordless vacuum with laser dust detection technology",
    specs: {
      type: "Cordless Stick Vacuum",
      battery: "60 minutes",
      features: "Laser detection, LCD screen",
      weight: "3.0 kg"
    },
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400"
  },
  {
    id: 28,
    name: "Ninja Air Fryer",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 8500,
    currency: "ETB",
    stock: 20,
    description: "Healthy cooking with little to no oil",
    specs: {
      capacity: "5.5 Quarts",
      functions: "Air Fry, Roast, Reheat",
      features: "Digital display, Non-stick",
      power: "1550W"
    },
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400"
  },

  // === BOOKS ===
  {
    id: 29,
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
  },
  {
    id: 30,
    name: "Atomic Habits by James Clear",
    category: "Books",
    subcategory: "Self-Help",
    price: 950,
    currency: "ETB",
    stock: 40,
    description: "Proven framework for improving every day",
    specs: {
      author: "James Clear",
      pages: "320",
      language: "English",
      format: "Paperback"
    },
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400"
  },

  // === CLOTHING ===
  {
    id: 31,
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
    id: 32,
    name: "H&M Relaxed Fit T-Shirt",
    category: "Fashion",
    subcategory: "Clothing",
    price: 1200,
    currency: "ETB",
    stock: 60,
    description: "Comfortable cotton t-shirt in various colors",
    specs: {
      sizes: "S-XXL",
      material: "100% Cotton",
      fit: "Relaxed",
      color: "Multiple options"
    },
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"
  },
  {
    id: 33,
    name: "Zara Slim Fit Chinos",
    category: "Fashion",
    subcategory: "Clothing",
    price: 3200,
    currency: "ETB",
    stock: 35,
    description: "Versatile chino pants for casual or semi-formal wear",
    specs: {
      sizes: "28-38",
      material: "Cotton blend",
      fit: "Slim",
      color: "Khaki, Navy, Black"
    },
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400"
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
