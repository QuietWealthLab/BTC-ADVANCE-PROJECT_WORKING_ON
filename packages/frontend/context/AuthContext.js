import { createContext, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshAccessToken = async () => {
    try {
      const res = await api.post('/api/auth/refresh', { refreshToken });
      const newToken = res.data.accessToken;
      setToken(newToken);
      setAuthToken(newToken);
      localStorage.setItem('btc_advance_token', newToken);
      return newToken;
    } catch (error) {
      logout();
      throw error;
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('btc_advance_token');
    const storedRefreshToken = localStorage.getItem('btc_advance_refresh_token');
    if (storedToken && storedRefreshToken) {
      setToken(storedToken);
      setRefreshToken(storedRefreshToken);
      setAuthToken(storedToken);
      api
        .get('/api/auth/me')
        .then((res) => setUser(res.data.user))
        .catch(async (error) => {
          if (error.response?.status === 401) {
            try {
              await refreshAccessToken();
              const res = await api.get('/api/auth/me');
              setUser(res.data.user);
            } catch {
              logout();
            }
          } else {
            logout();
          }
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/api/auth/login', { username, password });
    const { accessToken, refreshToken: newRefreshToken } = res.data;
    setToken(accessToken);
    setRefreshToken(newRefreshToken);
    setAuthToken(accessToken);
    localStorage.setItem('btc_advance_token', accessToken);
    localStorage.setItem('btc_advance_refresh_token', newRefreshToken);
    setUser({ username: res.data.username });
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.removeItem('btc_advance_token');
    localStorage.removeItem('btc_advance_refresh_token');
    setAuthToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
