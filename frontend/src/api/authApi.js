import axiosClient from './axiosClient';

export const authApi = {
  /** POST /api/auth/register -> UserResponse (201) */
  register({ displayName, username, password, confirmPassword, email }) {
    const payload = {
      displayName: displayName?.trim(),
      username: username?.trim(),
      password,
      confirmPassword,
      ...(email && email.trim() ? { email: email.trim() } : {}),
    };
    return axiosClient.post('/auth/register', payload);
  },

  /** POST /api/auth/login -> { accessToken, refreshToken, user } */
  login({ username, password }) {
    return axiosClient.post('/auth/login', {
      username: username?.trim(),
      password,
    });
  },

  /** POST /api/auth/refresh -> { accessToken, refreshToken } */
  refresh(refreshToken) {
    return axiosClient.post('/auth/refresh', { refreshToken });
  },

  /** POST /api/auth/logout -> 204 No Content */
  logout(refreshToken) {
    return axiosClient.post('/auth/logout', { refreshToken });
  },
};
