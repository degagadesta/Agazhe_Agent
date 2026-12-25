// Mock product data for demo
export const mockProducts = [

  // ── Vehicles ──────────────────────────────────────────────
  {
    id: 101,
    name: "Toyota Corolla 2020",
    category: "Vehicles",
    subcategory: "Cars",
    price: 1850000,
    currency: "ETB",
    stock: 3,
    description: "Well-maintained 2020 Toyota Corolla with low mileage, full service history, and excellent fuel economy.",
    specs: { year: "2020", mileage: "42,000 km", fuel: "Petrol", transmission: "Automatic" },
    image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400"
  },
  {
    id: 102,
    name: "Bajaj Boxer 150cc",
    category: "Vehicles",
    subcategory: "Motorcycles",
    price: 95000,
    currency: "ETB",
    stock: 10,
    description: "Popular commuter motorcycle with proven reliability and low running costs.",
    specs: { year: "2023", engine: "150cc", fuel: "Petrol", color: "Black/Red" },
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=400"
  },

  // ── Property ──────────────────────────────────────────────
  {
    id: 201,
    name: "2-Bedroom Apartment – Bole",
    category: "Property",
    subcategory: "Apartments",
    price: 4500000,
    currency: "ETB",
    stock: 1,
    description: "Modern 2-bedroom apartment in Bole sub-city, close to major amenities and transport links.",
    specs: { size: "90 m²", floor: "3rd", parking: "Yes", condition: "New" },
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400"
  },
  {
    id: 202,
    name: "Commercial Plot – CMC Area",
    category: "Property",
    subcategory: "Land",
    price: 8000000,
    currency: "ETB",
    stock: 1,
    description: "Prime commercial land in CMC area, 500 m² with clean title deed.",
    specs: { size: "500 m²", zoning: "Commercial", title: "Full deed", location: "CMC, Addis" },
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400"
  },

  // ── Phones & Tablets ──────────────────────────────────────
  {
    id: 1,
    name: "Samsung Galaxy S24 Ultra",
    category: "Phones & Tablets",
    subcategory: "Smartphones",
    price: 85000,
    currency: "ETB",
    stock: 15,
    description: "Latest flagship smartphone with 200MP camera, S Pen, and powerful Snapdragon 8 Gen 3 processor.",
    specs: { storage: "256GB", ram: "12GB", display: "6.8 inch AMOLED", battery: "5000mAh" },
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"
  },
  {
    id: 2,
    name: "iPhone 15 Pro",
    category: "Phones & Tablets",
    subcategory: "Smartphones",
    price: 95000,
    currency: "ETB",
    stock: 8,
    description: "Premium iPhone with titanium design, A17 Pro chip, and advanced camera system.",
    specs: { storage: "256GB", ram: "8GB", display: "6.1 inch Super Retina XDR", battery: "3274mAh" },
    image: "https://images.unsplash.com/photo-1696446702183-cbd0674e3ae1?w=400"
  },
  {
    id: 301,
    name: "Samsung Galaxy Tab S9",
    category: "Phones & Tablets",
    subcategory: "Tablets",
    price: 65000,
    currency: "ETB",
    stock: 12,
    description: "Flagship Android tablet with stunning AMOLED display and DeX mode for productivity.",
    specs: { storage: "128GB", ram: "8GB", display: "11 inch AMOLED", battery: "8400mAh" },
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400"
  },
  {
    id: 302,
    name: "iPad Air 5th Gen",
    category: "Phones & Tablets",
    subcategory: "Tablets",
    price: 72000,
    currency: "ETB",
    stock: 9,
    description: "Thin, powerful iPad with M1 chip — great for creative work and study.",
    specs: { storage: "256GB", chip: "Apple M1", display: "10.9 inch Liquid Retina", connectivity: "Wi-Fi + Cellular" },
    image: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400"
  },

  // ── Electronics ───────────────────────────────────────────
  {
    id: 3,
    name: "MacBook Pro M3",
    category: "Electronics",
    subcategory: "Laptops",
    price: 150000,
    currency: "ETB",
    stock: 5,
    description: "Powerful laptop with M3 chip and stunning Liquid Retina XDR display.",
    specs: { processor: "Apple M3", ram: "16GB", storage: "512GB SSD", display: "14 inch" },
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
    description: "High-performance Windows laptop with 12th Gen Intel processor.",
    specs: { processor: "Intel Core i7-12700H", ram: "16GB", storage: "1TB SSD", display: "15.6 inch 4K" },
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
    description: "Industry-leading noise canceling wireless headphones.",
    specs: { type: "Over-ear", battery: "30 hours", connectivity: "Bluetooth 5.2", features: "Active Noise Cancellation" },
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
    description: "Premium wireless earbuds with adaptive audio and transparency mode.",
    specs: { type: "In-ear", battery: "6 hours", connectivity: "Bluetooth", features: "Active Noise Cancellation" },
    image: "https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400"
  },
  {
    id: 9,
    name: "Samsung 55\" 4K Smart TV",
    category: "Electronics",
    subcategory: "TVs",
    price: 55000,
    currency: "ETB",
    stock: 10,
    description: "Crystal UHD 4K Smart TV with HDR and built-in streaming apps.",
    specs: { size: "55 inch", resolution: "4K UHD", features: "Smart TV, HDR10+", connectivity: "WiFi, Bluetooth, HDMI" },
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400"
  },

  // ── Home, Furniture & Appliances ──────────────────────────
  {
    id: 10,
    name: "Instant Pot Duo 7-in-1",
    category: "Home, Furniture & Appliances",
    subcategory: "Kitchen Appliances",
    price: 12000,
    currency: "ETB",
    stock: 15,
    description: "Multi-functional pressure cooker, slow cooker, rice cooker and more.",
    specs: { capacity: "6 Quarts", functions: "7-in-1", features: "Programmable, Safety Lock", power: "1000W" },
    image: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400"
  },
  {
    id: 11,
    name: "Dyson V15 Detect",
    category: "Home, Furniture & Appliances",
    subcategory: "Cleaning",
    price: 45000,
    currency: "ETB",
    stock: 6,
    description: "Cordless vacuum cleaner with laser dust detection.",
    specs: { type: "Cordless Stick Vacuum", battery: "60 minutes", features: "Laser detection, LCD screen", weight: "3.0 kg" },
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400"
  },
  {
    id: 401,
    name: "LG Double-Door Refrigerator",
    category: "Home, Furniture & Appliances",
    subcategory: "Kitchen Appliances",
    price: 38000,
    currency: "ETB",
    stock: 8,
    description: "Energy-efficient double-door refrigerator with smart inverter compressor.",
    specs: { capacity: "420 L", energy: "A++", color: "Silver", features: "Smart Inverter, No Frost" },
    image: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400"
  },
  {
    id: 402,
    name: "Modern L-Shape Sofa",
    category: "Home, Furniture & Appliances",
    subcategory: "Furniture",
    price: 28000,
    currency: "ETB",
    stock: 5,
    description: "Comfortable L-shaped sectional sofa in premium fabric, perfect for living rooms.",
    specs: { material: "Fabric", color: "Grey", dimensions: "280 x 180 cm", seats: "6-7 persons" },
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400"
  },

  // ── Fashion ───────────────────────────────────────────────
  {
    id: 7,
    name: "Nike Air Max 270",
    category: "Fashion",
    subcategory: "Shoes",
    price: 8500,
    currency: "ETB",
    stock: 30,
    description: "Comfortable running shoes with Air Max cushioning.",
    specs: { sizes: "40-45", material: "Mesh and synthetic", color: "Black/White", style: "Athletic" },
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
    description: "Classic straight-fit jeans in premium denim.",
    specs: { sizes: "28-38", material: "100% Cotton Denim", fit: "Straight", color: "Blue" },
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400"
  },
  {
    id: 501,
    name: "Ethiopian Habesha Kemis",
    category: "Fashion",
    subcategory: "Traditional Wear",
    price: 3200,
    currency: "ETB",
    stock: 25,
    description: "Handwoven traditional Ethiopian Habesha dress with elegant Tilet embroidery.",
    specs: { material: "Cotton", sizes: "S-XL", color: "White/Gold", occasion: "Ceremony & Celebration" },
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4b4f54?w=400"
  },

  // ── Beauty & Personal Care ────────────────────────────────
  {
    id: 601,
    name: "Neutrogena Skincare Set",
    category: "Beauty & Personal Care",
    subcategory: "Skincare",
    price: 2800,
    currency: "ETB",
    stock: 35,
    description: "Complete daily skincare routine kit — cleanser, moisturizer, and SPF sunscreen.",
    specs: { skin_type: "All skin types", pieces: "3-piece set", volume: "150ml each", spf: "SPF 30" },
    image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400"
  },
  {
    id: 602,
    name: "Philips Hair Straightener",
    category: "Beauty & Personal Care",
    subcategory: "Hair Care",
    price: 4500,
    currency: "ETB",
    stock: 18,
    description: "Ceramic hair straightener with adjustable temperature and fast heat-up.",
    specs: { temperature: "150-230°C", plates: "Ceramic", heat_up: "30 seconds", cord: "1.8m swivel" },
    image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=400"
  },
  {
    id: 603,
    name: "Perfume Gift Set – Oud Collection",
    category: "Beauty & Personal Care",
    subcategory: "Fragrance",
    price: 3500,
    currency: "ETB",
    stock: 20,
    description: "Premium Arabian oud fragrance gift set, long-lasting and richly scented.",
    specs: { volume: "100ml", type: "Eau de Parfum", notes: "Oud, Amber, Musk", gender: "Unisex" },
    image: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=400"
  },

  // ── Services ──────────────────────────────────────────────
  {
    id: 701,
    name: "Home Cleaning Service",
    category: "Services",
    subcategory: "Cleaning",
    price: 800,
    currency: "ETB",
    stock: 50,
    description: "Professional home deep-cleaning service. Covers up to 3 bedrooms.",
    specs: { duration: "4-5 hours", coverage: "Up to 3 bedrooms", includes: "Floors, surfaces, bathrooms", location: "Addis Ababa" },
    image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400"
  },
  {
    id: 702,
    name: "Mobile Phone Repair",
    category: "Services",
    subcategory: "Electronics Repair",
    price: 500,
    currency: "ETB",
    stock: 30,
    description: "Screen replacement, battery swap, and general smartphone repair service.",
    specs: { turnaround: "Same day", warranty: "30 days", brands: "All major brands", location: "Addis Ababa" },
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400"
  },

  // ── Repair & Construction ─────────────────────────────────
  {
    id: 801,
    name: "DeWalt 20V Cordless Drill Set",
    category: "Repair & Construction",
    subcategory: "Power Tools",
    price: 9500,
    currency: "ETB",
    stock: 14,
    description: "Professional cordless drill/driver set with two batteries and carrying case.",
    specs: { voltage: "20V Max", torque: "490 N·cm", speed: "0-1500 RPM", includes: "2 batteries, charger, case" },
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400"
  },
  {
    id: 802,
    name: "50kg Portland Cement Bag",
    category: "Repair & Construction",
    subcategory: "Building Materials",
    price: 650,
    currency: "ETB",
    stock: 200,
    description: "High-quality Portland cement for construction and repair work.",
    specs: { weight: "50 kg", grade: "CEM I 42.5R", standard: "ES EN 197-1", uses: "Structural, plastering" },
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400"
  },
  {
    id: 803,
    name: "10m² Ceramic Floor Tiles",
    category: "Repair & Construction",
    subcategory: "Building Materials",
    price: 4200,
    currency: "ETB",
    stock: 50,
    description: "Premium ceramic floor tiles, anti-slip finish — covers 10 square meters.",
    specs: { size: "60x60 cm", finish: "Anti-slip matte", coverage: "10 m²", color: "Light Grey" },
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400"
  },

  // ── Commercial Equipment & Tools ──────────────────────────
  {
    id: 901,
    name: "Commercial Espresso Machine",
    category: "Commercial Equipment & Tools",
    subcategory: "Food & Beverage",
    price: 85000,
    currency: "ETB",
    stock: 4,
    description: "Professional 2-group espresso machine for cafes and restaurants.",
    specs: { groups: "2", boiler: "11L", power: "3200W", output: "200 cups/day" },
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400"
  },
  {
    id: 902,
    name: "Industrial Sewing Machine",
    category: "Commercial Equipment & Tools",
    subcategory: "Garment",
    price: 32000,
    currency: "ETB",
    stock: 7,
    description: "High-speed industrial lockstitch sewing machine for garment production.",
    specs: { speed: "5000 RPM", motor: "550W servo", stitch: "Lockstitch", needle: "Single needle" },
    image: "https://images.unsplash.com/photo-1558618047-f4e70d019e83?w=400"
  },

  // ── Books ─────────────────────────────────────────────────
  {
    id: 12,
    name: "The Alchemist by Paulo Coelho",
    category: "Books",
    subcategory: "Fiction",
    price: 850,
    currency: "ETB",
    stock: 50,
    description: "International bestseller about following your dreams.",
    specs: { author: "Paulo Coelho", pages: "208", language: "English", format: "Paperback" },
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400"
  },
];

// ── Category definitions with icons (emoji) ──────────────────
export const categories = [
  { name: "All",                          icon: "🛍️" },
  { name: "Vehicles",                     icon: "🚗" },
  { name: "Property",                     icon: "🏠" },
  { name: "Phones & Tablets",             icon: "📱" },
  { name: "Electronics",                  icon: "💻" },
  { name: "Home, Furniture & Appliances", icon: "🛋️" },
  { name: "Fashion",                      icon: "👗" },
  { name: "Beauty & Personal Care",       icon: "💄" },
  { name: "Services",                     icon: "🔧" },
  { name: "Repair & Construction",        icon: "🏗️" },
  { name: "Commercial Equipment & Tools", icon: "⚙️" },
  { name: "Books",                        icon: "📚" },
];

// Mock AI responses
export const mockAIResponses = {
  'smartphone': {
    message: "Great! I found some excellent smartphones for you:\n\n📱 **Samsung Galaxy S24 Ultra** - 85,000 ETB\n- 200MP camera with S Pen\n- 12GB RAM, 256GB storage\n\n📱 **iPhone 15 Pro** - 95,000 ETB\n- Titanium design with A17 Pro chip\n- 8GB RAM, 256GB storage\n\nWhat's your budget preference?",
    products: [1, 2]
  },
  'laptop': {
    message: "Here are great laptops for programming:\n\n💻 **MacBook Pro M3** - 150,000 ETB\n💻 **Dell XPS 15** - 120,000 ETB\n\nBoth excellent choices. Which do you prefer?",
    products: [3, 4]
  },
  'headphone': {
    message: "Here are our premium headphones:\n\n🎧 **Sony WH-1000XM5** - 25,000 ETB\n🎧 **AirPods Pro 2nd Gen** - 18,000 ETB",
    products: [5, 6]
  },
  'default': {
    message: "👋 I'd be happy to help! I can find products across Vehicles, Property, Phones, Electronics, Fashion, Beauty, and more. What are you looking for?",
    products: []
  }
};

export function getMockAIResponse(userMessage) {
  const msg = userMessage.toLowerCase();
  if (msg.includes('smartphone') || msg.includes('phone') || msg.includes('mobile')) return mockAIResponses.smartphone;
  if (msg.includes('laptop') || msg.includes('computer') || msg.includes('programming')) return mockAIResponses.laptop;
  if (msg.includes('headphone') || msg.includes('audio') || msg.includes('earbuds')) return mockAIResponses.headphone;
  return mockAIResponses.default;
}
