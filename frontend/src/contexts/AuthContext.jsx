import { useCallback, useEffect, useMemo, useState } from 'react';
import { AUTH_EXPIRED_EVENT, authApi, userApi } from '../api';
import { tokenStorage } from '../utils/storage';
import { AuthContext } from './authContextObject';

function hasStoredSession() {
  return Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(hasStoredSession);

  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);

    if (!hasStoredSession()) {
      return () => {
        window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
      };
    }

    const controller = new AbortController();

    userApi
      .getMe({ signal: controller.signal })
      .then((me) => {
        if (!controller.signal.aborted) {
          setUser(me);
        }
      })
      .catch((error) => {
        if (error?.isCanceled || controller.signal.aborted) {
          return;
        }
        tokenStorage.clearTokens();
        setUser(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsInitializing(false);
        }
      });

    return () => {
      controller.abort();
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    };
  }, []);

  const login = useCallback(async ({ username, password }) => {
    const data = await authApi.login({ username, password });
    tokenStorage.setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    return authApi.register(payload);
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Proceed with local cleanup even if access/refresh token is already invalid
    } finally {
      tokenStorage.clearTokens();
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, isInitializing, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
