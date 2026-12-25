import dotenv from 'dotenv';
dotenv.config();

/**
 * Shared Gemini API key manager with automatic rotation on quota errors.
 *
 * Keys are read from GEMINI_API_KEYS (comma-separated) with GEMINI_API_KEY as a
 * single-key fallback, so existing deployments keep working unchanged.
 */

const INVALID_VALUES = new Set(['', 'dummy-key', 'your_gemini_api_key_here']);

function parseKeys() {
  const multi = (process.env.GEMINI_API_KEYS || '')
    .split(',')
    .map((key) => key.trim());

  const single = (process.env.GEMINI_API_KEY || '').trim();

  const keys = [];
  for (const key of [...multi, single]) {
    if (key && !INVALID_VALUES.has(key.toLowerCase()) && key.length > 10 && !keys.includes(key)) {
      keys.push(key);
    }
  }
  return keys;
}

let keys = parseKeys();
let activeIndex = 0;

export function getActiveGeminiKey() {
  return keys.length > 0 ? keys[activeIndex] : undefined;
}

export function isGeminiConfigured() {
  return keys.length > 0;
}

export function geminiKeyCount() {
  return keys.length;
}

export function rotateGeminiKey(reason) {
  if (keys.length <= 1) return false;
  activeIndex = (activeIndex + 1) % keys.length;
  console.log(`🔁 Rotated Gemini API key -> index ${activeIndex + 1}/${keys.length} (${reason})`);
  return true;
}

export function isQuotaError(error) {
  const message = String(error?.message || error || '').toLowerCase();
  return (
    message.includes('429') ||
    message.includes('resource_exhausted') ||
    message.includes('quota') ||
    message.includes('rate limit')
  );
}

/**
 * Runs fn with the active key. On a quota error, rotates once and retries.
 */
export async function withGeminiRetry(fn) {
  try {
    return await fn(getActiveGeminiKey());
  } catch (error) {
    if (isQuotaError(error) && rotateGeminiKey(error.message)) {
      return await fn(getActiveGeminiKey());
    }
    throw error;
  }
}

export default {
  getActiveGeminiKey,
  isGeminiConfigured,
  geminiKeyCount,
  rotateGeminiKey,
  isQuotaError,
  withGeminiRetry,
};
