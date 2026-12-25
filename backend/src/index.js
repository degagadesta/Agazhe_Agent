import 'dotenv/config';
import express from 'express';
import cors from 'cors';

// Debug: Check if API key is loaded
console.log('\n🔑 Environment Variables Loaded:');
console.log('  PORT:', process.env.PORT);
console.log('  Gemini keys:', isGeminiConfigured() ? `${geminiKeyCount()} loaded (auto-rotation on quota errors)` : '❌ NOT SET');
console.log('  NODE_ENV:', process.env.NODE_ENV);
console.log('');

import chatRouter from './routes/chat.js';
import productsRouter from './routes/products.js';
import cartRouter from './routes/cart.js';
import translateRouter from './routes/translate.js';
import geminiRouter from './routes/gemini.js';
import ordersRouter from './routes/orders.js';
import adminRouter from './routes/admin.js';
import complaintsRouter from './routes/complaints.js';
import { isGeminiConfigured, geminiKeyCount } from './services/geminiKeys.js';
import complaintsRouter from './routes/complaints.js';
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const configuredOrigins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  'http://localhost:3000',
  'http://localhost:5173',
  'https://agazhe-agent.vercel.app',
  ...configuredOrigins,
]);

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser clients (curl, Render health checks) and Vercel preview deployments
    if (!origin) return callback(null, true);
    if (allowedOrigins.has(origin)) return callback(null, true);
    try {
      const { hostname } = new URL(origin);
      if (hostname.endsWith('.vercel.app')) return callback(null, true);
    } catch {
      // Invalid origin header, fall through to rejection
    }
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/chat', chatRouter);
app.use('/api/products', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/translate', translateRouter);
app.use('/api/gemini', geminiRouter);
app.use('/api/complaints', complaintsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/admin', adminRouter);
app.use('/api/complaints', complaintsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Agazhe Agent API',
    timestamp: new Date().toISOString(),
    geminiConfigured: isGeminiConfigured(),
    geminiKeyCount: geminiKeyCount(),
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Agazhe Agent Backend running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`🤖 Gemini AI: ${isGeminiConfigured() ? `✅ Configured (${geminiKeyCount()} key(s), auto-rotation on quota errors)` : '⚠️  Not configured (fallback mode)'}\n`);
});

export default app;
