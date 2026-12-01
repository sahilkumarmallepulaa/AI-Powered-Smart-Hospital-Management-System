import axios from 'axios';
import {
  API_BASE_URL,
  API_ENDPOINTS,
  AUTH_FAILURE_REASONS,
} from '../utils/constants.js';
import { tokenStorage } from '../utils/tokenStorage.js';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onAuthFailureHandler = null;
let onForbiddenHandler = null;
let isHandlingAuthFailure = false;
let isHandlingForbidden = false;

export function setAuthFailureHandler(handler) {
  onAuthFailureHandler = handler;
}

export function setForbiddenHandler(handler) {
  onForbiddenHandler = handler;
}

export function resetAuthFailureGuard() {
  isHandlingAuthFailure = false;
}

function normalizeApiError(error) {
  if (!error.response) {
    return {
      success: false,
      status: 0,
      isNetworkError: true,
      errorCode: 'NETWORK_ERROR',
      message: 'Unable to connect to the server. Please verify the backend service is running.',
      errors: [],
    };
  }

  const { status, data } = error.response;
  return {
    success: false,
    status,
    isNetworkError: false,
    errorCode: data?.errorCode || `HTTP_${status}`,
    message: data?.message || 'An unexpected error occurred. Please try again.',
    errors: Array.isArray(data?.errors) ? data.errors : [],
  };
}

api.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const rawUrl = error.config?.url || '';
    const normalizedPath = rawUrl.split('?')[0].replace(/\/+$/, '');

    const isLoginOrRegister =
      normalizedPath === API_ENDPOINTS.LOGIN ||
      normalizedPath === API_ENDPOINTS.REGISTER ||
      normalizedPath === `${API_BASE_URL}${API_ENDPOINTS.LOGIN}` ||
      normalizedPath === `${API_BASE_URL}${API_ENDPOINTS.REGISTER}`;

    const isCurrentUserProfile =
      normalizedPath === API_ENDPOINTS.CURRENT_USER ||
      normalizedPath === `${API_BASE_URL}${API_ENDPOINTS.CURRENT_USER}`;

    // 401 on authenticated endpoints (exclude login & registration)
    if (status === 401 && !isLoginOrRegister) {
      if (!isHandlingAuthFailure) {
        isHandlingAuthFailure = true;
        tokenStorage.clearAuth();
        onAuthFailureHandler?.(AUTH_FAILURE_REASONS.SESSION_EXPIRED);
      }
    }
    // 404 specifically when loading /users/me profile (do not treat general 404s as session failure)
    else if (status === 404 && isCurrentUserProfile) {
      if (!isHandlingAuthFailure) {
        isHandlingAuthFailure = true;
        tokenStorage.clearAuth();
        onAuthFailureHandler?.(AUTH_FAILURE_REASONS.PROFILE_NOT_FOUND);
      }
    }
    // 403 Forbidden: redirect to /unauthorized without clearing valid authenticated session
    else if (status === 403) {
      if (!isHandlingForbidden) {
        isHandlingForbidden = true;
        onForbiddenHandler?.();
        setTimeout(() => {
          isHandlingForbidden = false;
        }, 300);
      }
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export default api;
