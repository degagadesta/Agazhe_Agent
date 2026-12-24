import express from 'express';
import { products, categories, getProductById } from '../data/products.js';

const router = express.Router();

// Get all products
router.get('/', (req, res) => {
  res.json({ products });
});

// Get product by ID
router.get('/:id', (req, res) => {
  const product = getProductById(req.params.id);
  if (product) {
    res.json({ product });
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

// Get categories
router.get('/meta/categories', (req, res) => {
  res.json({ categories });
});

export default router;
