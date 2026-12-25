/**
 * Validation utilities for order processing
 */

/**
 * Validate Ethiopian phone number
 * Accepts formats:
 * - +251912345678
 * - 0912345678
 * - 912345678
 */
export function validateEthiopianPhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return { valid: false, message: 'Phone number is required' };
  }

  // Remove spaces and dashes
  const cleaned = phone.replace(/[\s-]/g, '');
  
  // Ethiopian phone pattern: starts with 9, followed by 8 digits
  // Can have +251 or 0 prefix
  const pattern = /^(\+251|0)?[9][0-9]{8}$/;
  
  if (!pattern.test(cleaned)) {
    return { 
      valid: false, 
      message: 'Invalid Ethiopian phone number. Format: 0912345678 or +251912345678' 
    };
  }

  // Normalize to +251 format
  let normalized = cleaned;
  if (normalized.startsWith('0')) {
    normalized = '+251' + normalized.slice(1);
  } else if (normalized.startsWith('9')) {
    normalized = '+251' + normalized;
  }

  return { valid: true, normalized };
}

/**
 * Validate customer name
 */
export function validateName(name) {
  if (!name || typeof name !== 'string') {
    return { valid: false, message: 'Name is required' };
  }

  const trimmed = name.trim();
  
  if (trimmed.length < 2) {
    return { valid: false, message: 'Name must be at least 2 characters' };
  }

  if (trimmed.length > 100) {
    return { valid: false, message: 'Name must be less than 100 characters' };
  }

  return { valid: true, normalized: trimmed };
}

/**
 * Validate delivery address
 */
export function validateAddress(address) {
  const errors = [];

  if (!address || typeof address !== 'object') {
    return { valid: false, message: 'Delivery address is required' };
  }

  // Required fields
  if (!address.region || !address.region.trim()) {
    errors.push('Region/City is required');
  }

  if (!address.area || !address.area.trim()) {
    errors.push('Area/Neighborhood is required');
  }

  if (!address.street || !address.street.trim()) {
    errors.push('Street address is required');
  }

  if (errors.length > 0) {
    return { valid: false, message: errors.join('. ') };
  }

  // Normalize
  const normalized = {
    region: address.region.trim(),
    city: address.city?.trim() || address.region.trim(),
    area: address.area.trim(),
    street: address.street.trim(),
    instructions: address.instructions?.trim() || ''
  };

  return { valid: true, normalized };
}

/**
 * Validate order items
 */
export function validateOrderItems(items, productsData) {
  if (!Array.isArray(items) || items.length === 0) {
    return { valid: false, message: 'Order must contain at least one item' };
  }

  const errors = [];
  const validatedItems = [];

  for (const item of items) {
    if (!item.productId || !item.quantity) {
      errors.push(`Invalid item: missing productId or quantity`);
      continue;
    }

    // Find product in database
    const product = productsData.find(p => p.id === item.productId);
    
    if (!product) {
      errors.push(`Product not found: ${item.productId}`);
      continue;
    }

    // Check stock
    if (product.stock < item.quantity) {
      errors.push(`${product.name}: Only ${product.stock} available, requested ${item.quantity}`);
      continue;
    }

    // Validate quantity
    if (item.quantity < 1 || item.quantity > 100) {
      errors.push(`${product.name}: Invalid quantity (must be 1-100)`);
      continue;
    }

    // Create validated item with snapshot of product data
    validatedItems.push({
      productId: product.id,
      productName: product.name,
      unitPrice: product.price, // Use actual price from database
      quantity: item.quantity,
      subtotal: product.price * item.quantity
    });
  }

  if (errors.length > 0) {
    return { valid: false, message: errors.join('. ') };
  }

  return { valid: true, items: validatedItems };
}

/**
 * Validate payment method
 */
export function validatePaymentMethod(method) {
  const validMethods = ['COD', 'BANK_TRANSFER', 'TELEBIRR', 'CHAPA'];
  
  if (!method || !validMethods.includes(method)) {
    return { 
      valid: false, 
      message: `Invalid payment method. Must be one of: ${validMethods.join(', ')}` 
    };
  }

  return { valid: true };
}

/**
 * Calculate order totals
 */
export function calculateOrderTotals(items, deliveryFee = 500) {
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const total = subtotal + deliveryFee;

  return {
    subtotal,
    deliveryFee,
    total
  };
}
