import axiosClient from './axiosClient';

export const friendApi = {
  /** POST /api/friends/requests -> FriendRequestResponse (201) */
  sendRequest(toUserId) {
    return axiosClient.post('/friends/requests', { toUserId });
  },

  /** DELETE /api/friends/requests/{id} -> 204 No Content */
  cancelRequest(requestId) {
    return axiosClient.delete(`/friends/requests/${encodeURIComponent(requestId)}`);
  },

  /** PATCH /api/friends/requests/{id}/accept -> UserSummaryResponse */
  acceptRequest(requestId) {
    return axiosClient.patch(`/friends/requests/${encodeURIComponent(requestId)}/accept`);
  },

  /** PATCH /api/friends/requests/{id}/decline -> 204 No Content */
  declineRequest(requestId) {
    return axiosClient.patch(`/friends/requests/${encodeURIComponent(requestId)}/decline`);
  },

  /** GET /api/friends/requests/incoming?page=&size= -> PageResponse<IncomingFriendRequestResponse> */
  getIncomingRequests({ page = 0, size = 20, signal } = {}) {
    return axiosClient.get('/friends/requests/incoming', {
      params: { page, size },
      signal,
    });
  },

  /** GET /api/friends?page=&size= -> PageResponse<UserSummaryResponse> */
  getFriends({ page = 0, size = 20, signal } = {}) {
    return axiosClient.get('/friends', {
      params: { page, size },
      signal,
    });
  },

  /** DELETE /api/friends/{userId} -> 204 No Content */
  unfriend(userId) {
    return axiosClient.delete(`/friends/${encodeURIComponent(userId)}`);
  },
};
