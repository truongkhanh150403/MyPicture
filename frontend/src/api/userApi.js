import axiosClient from './axiosClient';

export const userApi = {
  /** GET /api/users/me -> UserResponse */
  getMe({ signal } = {}) {
    return axiosClient.get('/users/me', { signal });
  },

  /** PATCH /api/users/me -> UserResponse */
  updateMe(payload) {
    return axiosClient.patch('/users/me', payload);
  },

  /** GET /api/users/{id} -> UserProfileResponse (includes friendStatus & pendingRequestId) */
  getProfile(userId, { signal } = {}) {
    return axiosClient.get(`/users/${encodeURIComponent(userId)}`, { signal });
  },

  /** GET /api/users/search?q=&page=&size= -> PageResponse<UserSummaryResponse> */
  searchUsers({ q, page = 0, size = 20, signal } = {}) {
    return axiosClient.get('/users/search', {
      params: { q, page, size },
      signal,
    });
  },
};
