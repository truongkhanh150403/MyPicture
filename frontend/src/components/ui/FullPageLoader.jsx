import { Camera, Loader2 } from 'lucide-react';

export default function FullPageLoader({ label = 'Restoring your session...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 text-[var(--text-primary)]">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--text-primary)] text-white shadow-xs">
        <Camera className="h-5 w-5" />
      </div>
      <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
        <span>{label}</span>
      </div>
    </div>
  );
}
