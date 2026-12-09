# MyPicture — Frontend (React + Vite)

Editorial photo-sharing web client for **MyPictureApp**, built with **React (JavaScript JSX)**, **Vite**, **Tailwind CSS**, **React Router**, **Axios**, and **Lucide Icons**.

---

## Features (MVP — All 18 Backend Endpoints Integrated)

- **Authentication:** Register, Sign In, session persistence via `GET /api/users/me`, automatic single-flight JWT Refresh Token Rotation (`POST /api/auth/refresh`), and Sign Out (`POST /api/auth/logout`).
- **My Gallery & Profile:** View profile stats, update display name/bio, and upload a new avatar directly to Cloudinary (`PATCH /api/users/me`).
- **Photography Posts:** Drag-and-drop single photo upload (`JPG/PNG <= 10 MB`, magic-byte verified) directly to Cloudinary (`POST /api/posts`), responsive 3-column photo grid with pagination, full-screen darkroom lightbox, and owner-only deletion (`DELETE /api/posts/{id}`).
- **Discover & Public Profiles:** Debounced user search by display name (`GET /api/users/search`) and public photographer profiles (`GET /api/users/{id}`) with live relationship actions.
- **Friends & Invitations:** Two-tab directory for accepted friends (`GET /api/friends`, `DELETE /api/friends/{userId}`) and incoming requests (`GET /api/friends/requests/incoming`, `accept`, `decline`, `cancel`) with a live notification badge in the navigation bar.

---

## Local Development

1. Copy `.env.example` to `.env.local` and fill in your configuration:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
   ```
2. Install dependencies and start the dev server (`http://localhost:5173`):
   ```bash
   npm install
   npm run dev
   ```
3. Lint and verify production build:
   ```bash
   npm run lint
   npm run build
   ```

---

## Deploying to Vercel

- Set **Root Directory** to `frontend`.
- Framework Preset: **Vite** (`npm run build`, output directory `dist`).
- Add Environment Variables: `VITE_API_BASE_URL`, `VITE_CLOUDINARY_CLOUD_NAME`, and `VITE_CLOUDINARY_UPLOAD_PRESET`.
- Add `vercel.json` SPA rewrite so refreshing routes like `/profile` or `/friends` serves `index.html`.
