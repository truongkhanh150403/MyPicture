import axios from 'axios';
import { ENV } from '../config/env';
import { tokenStorage } from '../utils/storage';
import { normalizeApiError } from './apiError';

export const AUTH_EXPIRED_EVENT = 'mypicture:auth-expired';

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

const axiosClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken();
  const isPublicAuthEndpoint = PUBLIC_AUTH_PATHS.some((path) => config.url?.startsWith(path));

  if (accessToken && !isPublicAuthEndpoint) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

let refreshPromise = null;

async function performTokenRefresh() {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    throw new Error('Missing refresh token');
  }

  const response = await axios.post(
    `${ENV.API_BASE_URL}/auth/refresh`,
    { refreshToken },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    }
  );

  const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;
  tokenStorage.setTokens({
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  });

  return newAccessToken;
}

function handleSessionExpired() {
  tokenStorage.clearTokens();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
  }
}

axiosClient.interceptors.response.use(
  (response) => (response.status === 204 ? null : response.data),
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const isPublicAuthEndpoint = PUBLIC_AUTH_PATHS.some((path) =>
      originalRequest?.url?.startsWith(path)
    );

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicAuthEndpoint &&
      tokenStorage.getRefreshToken()
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = performTokenRefresh().finally(() => {
            refreshPromise = null;
          });
        }

        const newAccessToken = await refreshPromise;
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return await axiosClient(originalRequest);
      } catch (refreshError) {
        handleSessionExpired();
        throw normalizeApiError(refreshError);
      }
    }

    throw normalizeApiError(error);
  }
);

export default axiosClient;
