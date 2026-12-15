import { useEffect } from 'react';
import { Camera } from 'lucide-react';
import { Link } from 'react-router-dom';
import { authApi } from '../../api';

export default function AuthSplitLayout({ title, subtitle, footerText, footerLinkText, footerLinkTo, children }) {
  useEffect(() => {
    authApi.wakeUpServer();
  }, []);

  return (
    <div className="grid min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:grid-cols-12">
      {/* Editorial Darkroom Panel (Desktop Visual Anchor) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#171614] p-12 text-[#faf9f6] lg:col-span-5 lg:flex">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#faf9f6] ring-1 ring-white/15">
              <Camera className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight">MyPicture</span>
          </div>
          <span className="font-mono text-[11px] tracking-widest text-neutral-400 uppercase">
            35MM · ARCHIVE
          </span>
        </div>

        <div className="my-auto max-w-sm space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e28a69]">
            <span>FRAME 01 / 36</span>
            <span aria-hidden="true">·</span>
            <span>ISO 400</span>
          </div>
          <h2 className="text-3xl leading-snug font-semibold tracking-tight text-white">
            Every photograph deserves an unhurried frame.
          </h2>
          <p className="text-sm leading-relaxed text-neutral-400">
            Curate your personal gallery, connect with friends who love photography, and keep the
            focus where it belongs — on the image.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-6 font-mono text-[11px] text-neutral-500">
          <span>PERSONAL PHOTO JOURNAL</span>
          <span>F/2.8 · 1/250S</span>
        </div>
      </aside>

      {/* Form Column */}
      <main className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--text-primary)] text-white">
              <Camera className="h-4 w-4" />
            </span>
            <span className="text-base font-semibold tracking-tight">MyPicture</span>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>
              )}
            </div>

            {children}
          </div>

          {footerText && footerLinkTo && (
            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              {footerText}{' '}
              <Link
                to={footerLinkTo}
                className="font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
              >
                {footerLinkText}
              </Link>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
