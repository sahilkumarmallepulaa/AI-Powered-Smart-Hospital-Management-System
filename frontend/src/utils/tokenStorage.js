import { normalizeRole } from './constants.js';

const TOKEN_KEY = 'smartmed_access_token';
const USER_KEY = 'smartmed_user';

export const tokenStorage = {
  getToken() {
    try {
      return window.localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  saveToken(token) {
    if (!token) return;
    try {
      window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Storage unavailable (e.g., privacy mode); state remains in memory
    }
  },

  getUser() {
    try {
      const raw = window.localStorage.getItem(USER_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.role) {
        parsed.role = normalizeRole(parsed.role);
      }
      return parsed;
    } catch {
      return null;
    }
  },

  saveUser(user) {
    if (!user) return;
    try {
      const sanitizedUser = {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: normalizeRole(user.role),
        enabled: user.enabled,
      };
      window.localStorage.setItem(USER_KEY, JSON.stringify(sanitizedUser));
    } catch {
      // Storage unavailable
    }
  },

  clearAuth() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore storage removal errors
    }
  },
};
