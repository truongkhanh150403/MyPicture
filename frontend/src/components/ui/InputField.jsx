import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function InputField({
  label,
  type = 'text',
  error,
  hint,
  optional = false,
  className = '',
  id: customId,
  ...props
}) {
  const generatedId = useId();
  const inputId = customId || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const isPasswordField = type === 'password';
  const [showPassword, setShowPassword] = useState(false);
  const resolvedType = isPasswordField && showPassword ? 'text' : type;

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={inputId}
            className="block text-xs font-medium tracking-wide text-[var(--text-primary)]"
          >
            {label}
          </label>
          {optional && (
            <span className="text-[11px] text-[var(--text-muted)]">Optional</span>
          )}
        </div>
      )}

      <div className="relative">
        <input
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={`h-10 w-full rounded-lg border bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none ${
            isPasswordField ? 'pr-10' : ''
          } ${
            error
              ? 'border-[var(--danger)] focus:border-[var(--danger)]'
              : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)] focus:border-[var(--text-primary)]'
          }`}
          {...props}
        />

        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[var(--danger)]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
