import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  setAuthFailureHandler,
  setForbiddenHandler,
  resetAuthFailureGuard,
} from '../services/api.js';
import { authService } from '../services/authService.js';
import { AUTH_FAILURE_REASONS, ROUTES } from '../utils/constants.js';
import { tokenStorage } from '../utils/tokenStorage.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [token, setToken] = useState(() => tokenStorage.getToken());
  const [user, setUser] = useState(() => tokenStorage.getUser());
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.getToken()));

  const handleAuthFailure = useCallback(
    (reason) => {
      tokenStorage.clearAuth();
      setToken(null);
      setUser(null);
      setLoading(false);

      const authErrorParam =
        reason === AUTH_FAILURE_REASONS.PROFILE_NOT_FOUND
          ? AUTH_FAILURE_REASONS.PROFILE_NOT_FOUND
          : AUTH_FAILURE_REASONS.SESSION_EXPIRED;

      navigate(`${ROUTES.LOGIN}?authError=${authErrorParam}`, { replace: true });
    },
    [navigate]
  );

  const handleForbidden = useCallback(() => {
    navigate(ROUTES.UNAUTHORIZED);
  }, [navigate]);

  useEffect(() => {
    setAuthFailureHandler(handleAuthFailure);
    setForbiddenHandler(handleForbidden);

    return () => {
      setAuthFailureHandler(null);
      setForbiddenHandler(null);
    };
  }, [handleAuthFailure, handleForbidden]);

  useEffect(() => {
    let ignore = false;
    const storedToken = tokenStorage.getToken();

    if (!storedToken) {
      setLoading(false);
      return undefined;
    }

    async function rehydrateSession() {
      try {
        const profile = await authService.getCurrentUser();
        if (ignore) return;

        if (profile) {
          setUser(profile);
          setToken(storedToken);
        } else {
          handleAuthFailure(AUTH_FAILURE_REASONS.PROFILE_NOT_FOUND);
        }
      } catch (err) {
        if (ignore) return;
        // 401 and /users/me 404 are handled centrally by the Axios interceptor.
        // Only handle unexpected missing-profile cases or leave cached user on transient network failure.
        if (err?.status !== 401 && err?.status !== 404 && !err?.isNetworkError) {
          tokenStorage.clearAuth();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    rehydrateSession();

    return () => {
      ignore = true;
    };
  }, [handleAuthFailure]);

  const login = useCallback(async (credentials) => {
    const authData = await authService.login(credentials);
    setToken(authData.accessToken);
    setUser(authData.user);
    return authData;
  }, []);

  const register = useCallback(async (formData) => {
    return authService.register(formData);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    resetAuthFailureGuard();
    setToken(null);
    setUser(null);
    navigate(ROUTES.LOGIN, { replace: true });
  }, [navigate]);

  const value = useMemo(
    () => ({
      user,
      token,
      role: user?.role || null,
      isAuthenticated: Boolean(token && user),
      loading,
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
