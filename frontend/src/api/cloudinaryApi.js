import axios from 'axios';
import { ENV } from '../config/env';
import { ApiError, normalizeApiError } from './apiError';

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png'];

async function hasValidImageSignature(file) {
  const buffer = await file.slice(0, 8).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 4) return false;

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;

  return isJpeg || isPng;
}

export async function validateImageFile(file) {
  if (!file) {
    throw new ApiError('Please select an image file to upload.', { status: 400 });
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new ApiError('Only JPG and PNG images are allowed.', { status: 400 });
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new ApiError('Image size must not exceed 10 MB.', { status: 400 });
  }

  const validSignature = await hasValidImageSignature(file);
  if (!validSignature) {
    throw new ApiError('The selected file is not a valid JPG or PNG image.', { status: 400 });
  }
}

/**
 * Direct unsigned upload from browser to Cloudinary.
 * Returns { imageUrl, imageId, width, height }.
 */
export async function uploadImageToCloudinary(file, { folder = 'mypicture', onProgress, signal } = {}) {
  if (!ENV.CLOUDINARY_CLOUD_NAME || !ENV.CLOUDINARY_UPLOAD_PRESET) {
    throw new ApiError(
      'Cloudinary environment variables are missing. Check frontend/.env.local.',
      { status: 500 }
    );
  }

  await validateImageFile(file);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', ENV.CLOUDINARY_UPLOAD_PRESET);
  if (folder) {
    formData.append('folder', folder);
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    ENV.CLOUDINARY_CLOUD_NAME
  )}/image/upload`;

  try {
    const response = await axios.post(endpoint, formData, {
      signal,
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          const percent = Math.round((event.loaded * 100) / event.total);
          onProgress(percent);
        }
      },
    });

    const { secure_url: imageUrl, public_id: imageId, width, height } = response.data;
    if (!imageUrl || !imageId) {
      throw new ApiError('Cloudinary did not return a valid image URL or ID.', { status: 502 });
    }

    return { imageUrl, imageId, width, height };
  } catch (error) {
    throw normalizeApiError(error);
  }
}

/**
 * Applies lightweight Cloudinary CDN delivery transformations (f_auto,q_auto + optional dimensions)
 * while leaving non-Cloudinary URLs unchanged.
 */
export function getOptimizedImageUrl(url, { width, height, crop = 'fill' } = {}) {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }

  const transforms = ['f_auto', 'q_auto'];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (width || height) transforms.push(`c_${crop}`);

  return url.replace('/image/upload/', `/image/upload/${transforms.join(',')}/`);
}
