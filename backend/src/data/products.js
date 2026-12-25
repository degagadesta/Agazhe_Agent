// Sample product database for demo
export const products = [
  // ========== SMARTPHONES ==========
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
    name: "iPhone 15 Pro Max",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 95000,
    currency: "ETB",
    stock: 8,
    description: "Premium iPhone with titanium design, A17 Pro chip, and advanced camera system",
    specs: {
      storage: "256GB",
      ram: "8GB",
      display: "6.7 inch Super Retina XDR",
      battery: "4441mAh"
    },
    image: "https://images.unsplash.com/photo-1696446702183-cbd0674e3ae1?w=400"
  },
  {
    id: 13,
    name: "iPhone 14",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 68000,
    currency: "ETB",
    stock: 12,
    description: "Previous generation iPhone with great performance and camera quality",
    specs: {
      storage: "128GB",
      ram: "6GB",
      display: "6.1 inch Super Retina XDR",
      battery: "3279mAh"
    },
    image: "https://images.unsplash.com/photo-1678652197950-d4a9e8e76420?w=400"
  },
  {
    id: 14,
    name: "Samsung Galaxy A54",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 32000,
    currency: "ETB",
    stock: 25,
    description: "Mid-range Samsung with excellent camera and long battery life",
    specs: {
      storage: "128GB",
      ram: "8GB",
      display: "6.4 inch AMOLED",
      battery: "5000mAh"
    },
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"
  },
  {
    id: 15,
    name: "Google Pixel 8 Pro",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 78000,
    currency: "ETB",
    stock: 10,
    description: "Google's flagship with AI-powered photography and pure Android experience",
    specs: {
      storage: "256GB",
      ram: "12GB",
      display: "6.7 inch LTPO OLED",
      battery: "5050mAh"
    },
    image: "https://images.unsplash.com/photo-1598618443855-232ee0f819f1?w=400"
  },
  {
    id: 16,
    name: "Xiaomi 14 Pro",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 55000,
    currency: "ETB",
    stock: 18,
    description: "Flagship Xiaomi with Leica cameras and fast charging",
    specs: {
      storage: "256GB",
      ram: "12GB",
      display: "6.73 inch AMOLED",
      battery: "4880mAh"
    },
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"
  },
  {
    id: 17,
    name: "OnePlus 12",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 62000,
    currency: "ETB",
    stock: 14,
    description: "Fast flagship with 100W charging and smooth OxygenOS",
    specs: {
      storage: "256GB",
      ram: "16GB",
      display: "6.82 inch AMOLED 120Hz",
      battery: "5400mAh"
    },
    image: "https://images.unsplash.com/photo-1565849904461-04392e51bfe0?w=400"
  },

  // ========== LAPTOPS ==========
  {
    id: 3,
    name: "MacBook Pro M3 14-inch",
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
    id: 18,
    name: "MacBook Air M2",
    category: "Electronics",
    subcategory: "Laptops",
    price: 95000,
    currency: "ETB",
    stock: 10,
    description: "Ultra-thin and light laptop perfect for everyday tasks and portability",
    specs: {
      processor: "Apple M2",
      ram: "8GB",
      storage: "256GB SSD",
      display: "13.6 inch"
    },
    image: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=400"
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
    id: 19,
    name: "HP Pavilion 15",
    category: "Electronics",
    subcategory: "Laptops",
    price: 55000,
    currency: "ETB",
    stock: 15,
    description: "Affordable laptop for students and professionals",
    specs: {
      processor: "Intel Core i5-12450H",
      ram: "8GB",
      storage: "512GB SSD",
      display: "15.6 inch Full HD"
    },
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400"
  },
  {
    id: 20,
    name: "Lenovo ThinkPad X1 Carbon",
    category: "Electronics",
    subcategory: "Laptops",
    price: 135000,
    currency: "ETB",
    stock: 6,
    description: "Business laptop with military-grade durability and long battery life",
    specs: {
      processor: "Intel Core i7-1360P",
      ram: "16GB",
      storage: "512GB SSD",
      display: "14 inch 2.8K"
    },
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400"
  },
  {
    id: 21,
    name: "ASUS ROG Zephyrus G14",
    category: "Electronics",
    subcategory: "Laptops",
    price: 145000,
    currency: "ETB",
    stock: 4,
    description: "Powerful gaming laptop with RTX 4060 and AMD Ryzen 9",
    specs: {
      processor: "AMD Ryzen 9 7940HS",
      ram: "16GB",
      storage: "1TB SSD",
      display: "14 inch QHD 165Hz",
      gpu: "RTX 4060"
    },
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400"
  },
  {
    id: 22,
    name: "Acer Aspire 5",
    category: "Electronics",
    subcategory: "Laptops",
    price: 42000,
    currency: "ETB",
    stock: 20,
    description: "Budget-friendly laptop for everyday computing",
    specs: {
      processor: "Intel Core i3-1215U",
      ram: "8GB",
      storage: "256GB SSD",
      display: "15.6 inch Full HD"
    },
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400"
  },

  // ========== HEADPHONES & EARBUDS ==========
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
    id: 23,
    name: "AirPods 3rd Gen",
    category: "Electronics",
    subcategory: "Audio",
    price: 12000,
    currency: "ETB",
    stock: 30,
    description: "Wireless earbuds with spatial audio and sweat resistance",
    specs: {
      type: "In-ear",
      battery: "6 hours",
      connectivity: "Bluetooth",
      features: "Spatial Audio"
    },
    image: "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?w=400"
  },
  {
    id: 24,
    name: "Samsung Galaxy Buds2 Pro",
    category: "Electronics",
    subcategory: "Audio",
    price: 15000,
    currency: "ETB",
    stock: 22,
    description: "Premium earbuds with 360 audio and intelligent ANC",
    specs: {
      type: "In-ear",
      battery: "5 hours",
      connectivity: "Bluetooth 5.3",
      features: "Active Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400"
  },
  {
    id: 25,
    name: "Bose QuietComfort 45",
    category: "Electronics",
    subcategory: "Audio",
    price: 23000,
    currency: "ETB",
    stock: 15,
    description: "Premium headphones with legendary noise cancellation",
    specs: {
      type: "Over-ear",
      battery: "24 hours",
      connectivity: "Bluetooth 5.1",
      features: "Active Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400"
  },
  {
    id: 26,
    name: "JBL Tune 760NC",
    category: "Electronics",
    subcategory: "Audio",
    price: 8500,
    currency: "ETB",
    stock: 35,
    description: "Affordable wireless headphones with active noise cancelling",
    specs: {
      type: "Over-ear",
      battery: "35 hours",
      connectivity: "Bluetooth 5.0",
      features: "Active Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400"
  },
  {
    id: 27,
    name: "Beats Studio Buds+",
    category: "Electronics",
    subcategory: "Audio",
    price: 11000,
    currency: "ETB",
    stock: 28,
    description: "Compact earbuds with powerful sound and transparency mode",
    specs: {
      type: "In-ear",
      battery: "9 hours",
      connectivity: "Bluetooth",
      features: "Active Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=400"
  },
  {
    id: 28,
    name: "Sennheiser Momentum 4",
    category: "Electronics",
    subcategory: "Audio",
    price: 28000,
    currency: "ETB",
    stock: 10,
    description: "Audiophile-grade headphones with exceptional sound quality",
    specs: {
      type: "Over-ear",
      battery: "60 hours",
      connectivity: "Bluetooth 5.2",
      features: "Adaptive Noise Cancellation"
    },
    image: "https://images.unsplash.com/photo-1545127398-14699f92334b?w=400"
  },

  // ========== SMARTWATCHES & WEARABLES ==========
  {
    id: 29,
    name: "Apple Watch Series 9",
    category: "Electronics",
    subcategory: "Wearables",
    price: 32000,
    currency: "ETB",
    stock: 15,
    description: "Advanced smartwatch with health tracking and fitness features",
    specs: {
      display: "1.9 inch OLED",
      battery: "18 hours",
      features: "ECG, Blood Oxygen, Always-On",
      connectivity: "Bluetooth, WiFi"
    },
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400"
  },
  {
    id: 30,
    name: "Samsung Galaxy Watch 6",
    category: "Electronics",
    subcategory: "Wearables",
    price: 24000,
    currency: "ETB",
    stock: 18,
    description: "Feature-rich smartwatch with health monitoring",
    specs: {
      display: "1.5 inch AMOLED",
      battery: "40 hours",
      features: "Sleep tracking, Body composition",
      connectivity: "Bluetooth, LTE"
    },
    image: "https://images.unsplash.com/photo-1617625802912-cde586faf331?w=400"
  },
  {
    id: 31,
    name: "Fitbit Charge 6",
    category: "Electronics",
    subcategory: "Wearables",
    price: 11000,
    currency: "ETB",
    stock: 25,
    description: "Fitness tracker with heart rate monitoring and GPS",
    specs: {
      display: "1.04 inch AMOLED",
      battery: "7 days",
      features: "GPS, Heart Rate, Sleep tracking",
      waterproof: "50m"
    },
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400"
  },

  // ========== TABLETS ==========
  {
    id: 32,
    name: "iPad Pro 11-inch M2",
    category: "Electronics",
    subcategory: "Tablets",
    price: 85000,
    currency: "ETB",
    stock: 8,
    description: "Powerful tablet with M2 chip and ProMotion display",
    specs: {
      processor: "Apple M2",
      storage: "256GB",
      display: "11 inch Liquid Retina",
      connectivity: "WiFi 6E"
    },
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400"
  },
  {
    id: 33,
    name: "Samsung Galaxy Tab S9",
    category: "Electronics",
    subcategory: "Tablets",
    price: 55000,
    currency: "ETB",
    stock: 12,
    description: "Premium Android tablet with S Pen and DeX mode",
    specs: {
      processor: "Snapdragon 8 Gen 2",
      storage: "128GB",
      display: "11 inch AMOLED 120Hz",
      connectivity: "WiFi 6E, 5G"
    },
    image: "https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400"
  },

  // ========== TVs ==========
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
    id: 34,
    name: "LG 65\" OLED C3",
    category: "Electronics",
    subcategory: "TVs",
    price: 125000,
    currency: "ETB",
    stock: 5,
    description: "Premium OLED TV with perfect blacks and gaming features",
    specs: {
      size: "65 inch",
      resolution: "4K OLED",
      features: "120Hz, G-Sync, Dolby Vision",
      connectivity: "WiFi, HDMI 2.1"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },
  {
    id: 35,
    name: "Sony 43\" 4K Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 38000,
    currency: "ETB",
    stock: 15,
    description: "Compact 4K TV perfect for bedrooms and small spaces",
    specs: {
      size: "43 inch",
      resolution: "4K UHD",
      features: "Google TV, HDR",
      connectivity: "WiFi, Bluetooth"
    },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },

  // ========== CAMERAS ==========
  {
    id: 36,
    name: "Canon EOS R6 Mark II",
    category: "Electronics",
    subcategory: "Cameras",
    price: 165000,
    currency: "ETB",
    stock: 4,
    description: "Professional mirrorless camera with exceptional autofocus",
    specs: {
      sensor: "24.2MP Full Frame",
      video: "4K 60fps",
      features: "In-body stabilization, Dual card slots",
      battery: "760 shots"
    },
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400"
  },
  {
    id: 37,
    name: "Sony ZV-E10",
    category: "Electronics",
    subcategory: "Cameras",
    price: 58000,
    currency: "ETB",
    stock: 10,
    description: "Vlogging camera with excellent video features",
    specs: {
      sensor: "24.2MP APS-C",
      video: "4K 30fps",
      features: "Flip screen, Product showcase",
      weight: "343g"
    },
    image: "https://images.unsplash.com/photo-1606980702796-66fb1ca0d598?w=400"
  },

  // ========== FASHION ==========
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
    id: 38,
    name: "Adidas Ultraboost 22",
    category: "Fashion",
    subcategory: "Shoes",
    price: 10500,
    currency: "ETB",
    stock: 25,
    description: "Premium running shoes with responsive Boost cushioning",
    specs: {
      sizes: "39-46",
      material: "Primeknit",
      color: "Core Black",
      style: "Running"
    },
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400"
  },
  {
    id: 39,
    name: "Converse Chuck Taylor All Star",
    category: "Fashion",
    subcategory: "Shoes",
    price: 4200,
    currency: "ETB",
    stock: 40,
    description: "Classic canvas sneakers, timeless style",
    specs: {
      sizes: "36-45",
      material: "Canvas",
      color: "Black/White",
      style: "Casual"
    },
    image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400"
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
    id: 40,
    name: "Nike Dri-FIT T-Shirt",
    category: "Fashion",
    subcategory: "Clothing",
    price: 1800,
    currency: "ETB",
    stock: 60,
    description: "Moisture-wicking athletic t-shirt",
    specs: {
      sizes: "S-XXL",
      material: "Polyester",
      fit: "Athletic",
      color: "Various"
    },
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"
  },

  // ========== HOME & KITCHEN ==========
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
    id: 41,
    name: "Ninja Air Fryer",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 9500,
    currency: "ETB",
    stock: 20,
    description: "Large capacity air fryer for healthy cooking",
    specs: {
      capacity: "5.5 Liters",
      power: "1700W",
      features: "Digital controls, 6 presets",
      dishwasher: "Safe basket"
    },
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400"
  },
  {
    id: 42,
    name: "Nespresso Vertuo Next",
    category: "Home & Kitchen",
    subcategory: "Appliances",
    price: 15000,
    currency: "ETB",
    stock: 12,
    description: "Premium coffee machine with barcode technology",
    specs: {
      type: "Capsule Coffee Machine",
      capacity: "1.1L water tank",
      features: "One-touch operation, Auto-off",
      sizes: "5 cup sizes"
    },
    image: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400"
  },

  // ========== BOOKS ==========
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
  },
  {
    id: 43,
    name: "Atomic Habits by James Clear",
    category: "Books",
    subcategory: "Self-Help",
    price: 950,
    currency: "ETB",
    stock: 35,
    description: "Practical guide to building good habits and breaking bad ones",
    specs: {
      author: "James Clear",
      pages: "320",
      language: "English",
      format: "Paperback"
    },
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400"
  },
  {
    id: 44,
    name: "Sapiens by Yuval Noah Harari",
    category: "Books",
    subcategory: "Non-Fiction",
    price: 1100,
    currency: "ETB",
    stock: 28,
    description: "Brief history of humankind from Stone Age to modern times",
    specs: {
      author: "Yuval Noah Harari",
      pages: "464",
      language: "English",
      format: "Paperback"
    },
    image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400"
  },

  // ========== SPORTS & FITNESS ==========
  {
    id: 45,
    name: "Bowflex Adjustable Dumbbells",
    category: "Sports & Outdoors",
    subcategory: "Fitness",
    price: 28000,
    currency: "ETB",
    stock: 8,
    description: "Space-saving adjustable dumbbells, 2-24kg per hand",
    specs: {
      weight: "2-24kg per dumbbell",
      adjustments: "15 weight settings",
      material: "Steel and plastic",
      storage: "Compact"
    },
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400"
  },
  {
    id: 46,
    name: "Yoga Mat Premium",
    category: "Sports & Outdoors",
    subcategory: "Fitness",
    price: 2500,
    currency: "ETB",
    stock: 45,
    description: "Non-slip exercise mat with carrying strap",
    specs: {
      size: "183cm x 61cm",
      thickness: "6mm",
      material: "TPE eco-friendly",
      features: "Non-slip, Easy to clean"
    },
    image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400"
  },
  {
    id: 47,
    name: "Wilson Basketball",
    category: "Sports & Outdoors",
    subcategory: "Sports Equipment",
    price: 3200,
    currency: "ETB",
    stock: 30,
    description: "Official size basketball for indoor and outdoor play",
    specs: {
      size: "Size 7",
      material: "Composite leather",
      use: "Indoor/Outdoor",
      brand: "Wilson"
    },
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400"
  }
];

export const categories = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Books",
  "Sports & Outdoors"
];

export const getProductById = (id) => {
  return products.find(p => p.id === parseInt(id));
};

export const searchProducts = (query) => {
  const lowerQuery = query.toLowerCase();
  return products.filter(p => 
    p.name.toLowerCase().includes(lowerQuery) ||
    p.description.toLowerCase().includes(lowerQuery) ||
    p.category.toLowerCase().includes(lowerQuery) ||
    p.subcategory.toLowerCase().includes(lowerQuery)
  );
};

export const getProductsByCategory = (category) => {
  return products.filter(p => p.category.toLowerCase() === category.toLowerCase());
};

export const getProductsInPriceRange = (min, max) => {
  return products.filter(p => p.price >= min && p.price <= max);
};
