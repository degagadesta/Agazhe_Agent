// Sample product database for demo
export const products = [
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
