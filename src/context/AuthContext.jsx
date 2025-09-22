// contexts/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [showSessionExpired, setShowSessionExpired] = useState(false);
  const navigate = useNavigate();

  const tryRefreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) return false;

      const response = await fetch('http://localhost:3000/api/v1/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('accessToken', data.data.accessToken);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const handleTokenExpiration = async () => {
    const refreshSuccess = await tryRefreshToken();
    if (!refreshSuccess) {
      setShowSessionExpired(true);
    }
    return refreshSuccess;
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/login');
  };

  const apiCall = async (url, options = {}) => {
    const token = localStorage.getItem('accessToken');

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      // Check if response is HTML (server not running or wrong endpoint)
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        throw new Error('Backend server not responding - received HTML instead of JSON');
      }

      if (response.status === 401) {
        const data = await response.json();
        if (data.message === "Not authorized, token expired") {
          const refreshed = await handleTokenExpiration();
          if (refreshed) {
            // Retry with new token
            const newToken = localStorage.getItem('accessToken');
            return fetch(url, {
              ...options,
              headers: {
                'Authorization': `Bearer ${newToken}`,
                'Content-Type': 'application/json',
                ...options.headers
              }
            });
          }
        }
      }

      return response;
    } catch (error) {
      console.error('API call failed:', error.message);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      apiCall,
      handleTokenExpiration,
      logout,
      showSessionExpired,
      setShowSessionExpired
    }}>
      {children}
    </AuthContext.Provider>
  );
};