import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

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
