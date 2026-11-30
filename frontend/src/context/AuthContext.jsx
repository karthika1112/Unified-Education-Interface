import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { loginRequest, logoutRequest, refreshTokenRequest, getMeRequest } from '../api/authApi.js';
import { setAxiosAccessToken } from '../api/axiosInstance.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginRequest({ email, password });
    setAccessToken(data.accessToken);
    setAxiosAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setAccessToken(null);
      setAxiosAccessToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const refreshData = await refreshTokenRequest();
        setAccessToken(refreshData.accessToken);
        setAxiosAccessToken(refreshData.accessToken);
        const me = await getMeRequest();
        setUser(me.user);
      } catch (err) {
        setAccessToken(null);
        setAxiosAccessToken(null);
        setUser(null);
      } finally {
        setIsInitializing(false);
      }
    };
    restoreSession();
  }, []);

  const isAuthenticated = Boolean(accessToken && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated,
        isInitializing,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
