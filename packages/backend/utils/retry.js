/**
 * Retry Utility with Exponential Backoff
 * Provides reliable retry mechanism for API calls
 */

const logger = require('../services/logger');

/**
 * Execute function with retry logic and exponential backoff
 * @param {Function} fn - Async function to retry
 * @param {number} retries - Maximum number of retries (default 3)
 * @param {number} baseDelay - Base delay in milliseconds (default 1000)
 * @returns {Promise} - Result of the function
 */
async function withRetry(fn, retries = 3, baseDelay = 1000) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === retries) {
        logger.error(`All ${retries + 1} attempts failed:`, error.message);
        throw error;
      }

      const delay = baseDelay * Math.pow(2, attempt);
      logger.warn(`Attempt ${attempt + 1}/${retries + 1} failed, retrying in ${delay}ms:`, error.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Sleep utility for delays
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  withRetry,
  sleep
};