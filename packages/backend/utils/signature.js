/**
 * Signature Utility for Bybit V5 API
 * Implements correct HMAC SHA256 signature generation
 */

const crypto = require('crypto');

/**
 * Generate HMAC SHA256 signature for Bybit V5 API
 * @param {string} body - JSON string of request body
 * @param {number} timestamp - Unix timestamp in milliseconds
 * @param {string} secret - API secret key
 * @param {number} recvWindow - Receive window (default 5000ms)
 * @returns {string} - Hex encoded signature
 */
function signRequest(body = '', timestamp, secret, recvWindow = 5000) {
  const payload = `${timestamp}${process.env.BYBIT_API_KEY}${recvWindow}${body}`;
  return crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
}

/**
 * Generate authentication headers for Bybit V5 API
 * @param {string} body - JSON string of request body
 * @param {number} timestamp - Unix timestamp in milliseconds
 * @returns {Object} - Headers object
 */
function getAuthHeaders(body = '', timestamp = Date.now()) {
  const signature = signRequest(body, timestamp, process.env.BYBIT_API_SECRET);

  return {
    'X-BAPI-KEY': process.env.BYBIT_API_KEY,
    'X-BAPI-SIGN': signature,
    'X-BAPI-TIMESTAMP': timestamp,
    'X-BAPI-RECV-WINDOW': '5000',
    'Content-Type': 'application/json'
  };
}

module.exports = {
  signRequest,
  getAuthHeaders
};