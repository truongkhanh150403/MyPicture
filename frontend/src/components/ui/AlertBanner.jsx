import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AlertBanner({ variant = 'error', message, className = '' }) {
  if (!message) return null;

  const isSuccess = variant === 'success';

  return (
    <div
      role={isSuccess ? 'status' : 'alert'}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs leading-relaxed ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50/80 text-emerald-900'
          : 'border-red-200 bg-red-50/80 text-red-900'
      } ${className}`.trim()}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}
