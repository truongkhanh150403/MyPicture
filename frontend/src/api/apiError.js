import axios from 'axios';

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null, isCanceled = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
    this.isCanceled = isCanceled;
  }
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isCancel(error) || error?.name === 'AbortError' || error?.code === 'ERR_CANCELED') {
    return new ApiError('Request was canceled', { isCanceled: true });
  }

  if (error?.response) {
    const { status, data } = error.response;
    const message =
      (typeof data?.message === 'string' && data.message.trim()) ||
      (typeof data?.error?.message === 'string' && data.error.message.trim()) ||
      `Request failed with status ${status}`;

    return new ApiError(message, { status, payload: data });
  }

  if (error?.request) {
    return new ApiError(
      'Unable to reach the server. Please check your connection or verify the backend is running.',
      { status: 0 }
    );
  }

  return new ApiError(error?.message || 'An unexpected error occurred.');
}
