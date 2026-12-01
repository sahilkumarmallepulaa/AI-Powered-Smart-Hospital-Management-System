import api, { resetAuthFailureGuard } from './api.js';
import { API_ENDPOINTS, normalizeRole } from '../utils/constants.js';
import { tokenStorage } from '../utils/tokenStorage.js';

export const authService = {
  async login(credentials) {
    const payload = {
      email: credentials.email.trim(),
      password: credentials.password,
    };
    const response = await api.post(API_ENDPOINTS.LOGIN, payload);
    const authData = response?.data;

    if (authData?.accessToken && authData?.user) {
      resetAuthFailureGuard();
      tokenStorage.saveToken(authData.accessToken);
      const normalizedUser = {
        ...authData.user,
        role: normalizeRole(authData.user.role),
      };
      tokenStorage.saveUser(normalizedUser);
      return {
        ...authData,
        user: normalizedUser,
      };
    }

    throw {
      success: false,
      message: 'Unexpected authentication response from server.',
      errors: [],
    };
  },

  async register(formData) {
    // Public registration is strictly PATIENT-only; never send a role field.
    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      phone: formData.phone.trim(),
    };
    return api.post(API_ENDPOINTS.REGISTER, payload);
  },

  async getCurrentUser() {
    const response = await api.get(API_ENDPOINTS.CURRENT_USER);
    const user = response?.data;
    if (user) {
      const normalizedUser = {
        ...user,
        role: normalizeRole(user.role),
      };
      tokenStorage.saveUser(normalizedUser);
      return normalizedUser;
    }
    return null;
  },

  async checkHealth() {
    return api.get(API_ENDPOINTS.HEALTH);
  },

  logout() {
    resetAuthFailureGuard();
    tokenStorage.clearAuth();
  },
};
