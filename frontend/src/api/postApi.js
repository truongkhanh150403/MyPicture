import axiosClient from './axiosClient';

export const postApi = {
  /** POST /api/posts -> PostResponse (201) */
  createPost({ imageUrl, imageId }) {
    return axiosClient.post('/posts', { imageUrl, imageId });
  },

  /** DELETE /api/posts/{id} -> 204 No Content */
  deletePost(postId) {
    return axiosClient.delete(`/posts/${encodeURIComponent(postId)}`);
  },

  /** GET /api/users/{id}/posts?page=&size= -> PageResponse<PostSummaryResponse> */
  getUserPosts(userId, { page = 0, size = 12, signal } = {}) {
    return axiosClient.get(`/users/${encodeURIComponent(userId)}/posts`, {
      params: { page, size },
      signal,
    });
  },
};
