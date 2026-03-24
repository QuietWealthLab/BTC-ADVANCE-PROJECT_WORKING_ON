import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000, // 10 second timeout
  withCredentials: true,
});

/**
 * Enhanced fetch with retry logic and better error handling
 * @param {string} url - API endpoint URL
 * @param {object} options - Fetch options
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise} - API response
 */
export async function safeFetch(url, options = {}, maxRetries = 2) {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 API call attempt ${attempt + 1}/${maxRetries + 1}: ${url}`);

      const response = await api({
        url,
        timeout: 8000, // 8 second timeout per attempt
        ...options
      });

      // Log successful response
      console.log(`✅ API call successful: ${url}`, {
        status: response.status,
        dataKeys: Object.keys(response.data || {})
      });

      return response;

    } catch (error) {
      lastError = error;

      // Log the error with context
      console.error(`❌ API call failed (attempt ${attempt + 1}/${maxRetries + 1}): ${url}`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        isTimeout: error.code === 'ECONNABORTED',
        isNetworkError: !error.response
      });

      // Don't retry on certain errors
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('🚫 Not retrying due to auth error');
        break;
      }

      // Don't retry on the last attempt
      if (attempt === maxRetries) {
        break;
      }

      // Exponential backoff: wait 1s, 2s, 4s...
      const delay = Math.pow(2, attempt) * 1000;
      console.log(`⏳ Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // All retries failed
  console.error(`💥 All API call attempts failed for: ${url}`, lastError);

  // Return a structured error response
  throw {
    message: `Failed to fetch ${url} after ${maxRetries + 1} attempts`,
    originalError: lastError,
    endpoint: url,
    attempts: maxRetries + 1
  };
}

/**
 * Get market data with enhanced error handling
 */
export async function getMarketData() {
  try {
    const response = await safeFetch('/api/market');
    return response.data;
  } catch (error) {
    console.error('Market data fetch failed:', error);

    // Return fallback data
    return {
      price: '$68,432.00',
      change: '+2.5%',
      signal: 'Neutral',
      chart: {
        labels: ['1m', '2m', '3m', '4m', '5m'],
        values: [68000, 68100, 68250, 68300, 68432]
      }
    };
  }
}

/**
 * Get performance data with enhanced error handling
 */
export async function getPerformanceData() {
  try {
    const response = await safeFetch('/api/performance');
    return response.data;
  } catch (error) {
    console.error('Performance data fetch failed:', error);

    // Return fallback data
    return {
      performance: {
        netPnl: '$1,200.00',
        winRate: 68,
        maxDrawdown: -5.2
      }
    };
  }
}

/**
 * Get trades data with enhanced error handling
 */
export async function getTradesData() {
  try {
    const response = await safeFetch('/api/trades');
    return response.data;
  } catch (error) {
    console.error('Trades data fetch failed:', error);

    // Return fallback data
    return {
      trades: []
    };
  }
}

/**
 * Get status with enhanced error handling
 */
export async function getStatus() {
  try {
    const response = await safeFetch('/api/status');
    return response.data;
  } catch (error) {
    console.error('Status fetch failed:', error);

    // Return fallback data
    return {
      status: 'offline'
    };
  }
}

// Legacy auth interceptors (keeping for compatibility)
let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = api.post('/api/auth/refresh', {
          refreshToken: localStorage.getItem('btc_advance_refresh_token'),
        }).then((res) => {
          const newToken = res.data.accessToken;
          setAuthToken(newToken);
          localStorage.setItem('btc_advance_token', newToken);
          return newToken;
        }).catch(() => {
          localStorage.removeItem('btc_advance_token');
          localStorage.removeItem('btc_advance_refresh_token');
          window.location.href = '/login';
          return Promise.reject(error);
        }).finally(() => {
          refreshPromise = null;
        });
      }

      return refreshPromise.then(() => {
        originalRequest.headers.Authorization = `Bearer ${localStorage.getItem('btc_advance_token')}`;
        return api(originalRequest);
      });
    }
    return Promise.reject(error);
  }
);

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}
