/**
 * Generate unique order reference number
 * Format: ORD-YYYYMMDD-XXX
 * Example: ORD-20241224-001
 */
export function generateOrderNumber() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  // Add random 3-digit number for uniqueness
  const random = String(Math.floor(Math.random() * 900) + 100);
  
  return `ORD-${year}${month}${day}-${random}`;
}

/**
 * Validate order reference format
 */
export function isValidOrderReference(orderRef) {
  const pattern = /^ORD-\d{8}-\d{3}$/;
  return pattern.test(orderRef);
}
