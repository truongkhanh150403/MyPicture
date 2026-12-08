import { Camera, CheckCircle2, AlertCircle } from 'lucide-react';
import Container from './components/ui/Container';
import { ENV } from './config/env';

export default function App() {
  const isCloudinaryConfigured = Boolean(
    ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_UPLOAD_PRESET
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <Container className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--text-primary)] text-white">
              <Camera className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">MyPicture</span>
          </div>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
            Step 1 — Foundation Ready
          </span>
        </Container>
      </header>

      <main className="py-16">
        <Container>
          <div className="max-w-2xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 shadow-xs">
            <p className="text-xs font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
              Editorial Photo Sharing
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              A calm space for personal photography.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Frontend scaffold initialized with React, Vite, Tailwind CSS, React Router, Axios,
              and Lucide Icons. Ready for Step 2 (API client &amp; JWT refresh rotation).
            </p>

            <div className="mt-8 space-y-3 border-t border-[var(--border-subtle)] pt-6 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Backend API Base URL</span>
                <code className="rounded bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium">
                  {ENV.API_BASE_URL}
                </code>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Cloudinary Unsigned Upload</span>
                {isCloudinaryConfigured ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Configured ({ENV.CLOUDINARY_CLOUD_NAME})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                    <AlertCircle className="h-4 w-4" />
                    Missing .env.local variables
                  </span>
                )}
              </div>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}
