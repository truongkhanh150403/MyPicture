import { useState } from 'react';
import { getOptimizedImageUrl } from '../../api';

const SIZES = {
  xs: { box: 'h-7 w-7 text-[11px]', px: 28 },
  sm: { box: 'h-9 w-9 text-xs', px: 36 },
  md: { box: 'h-11 w-11 text-sm', px: 44 },
  lg: { box: 'h-16 w-16 text-lg', px: 64 },
  xl: { box: 'h-24 w-24 text-2xl', px: 96 },
};

function getInitials(name) {
  if (!name || typeof name !== 'string') return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const sizeConfig = SIZES[size] || SIZES.md;

  const showImage = Boolean(src) && failedSrc !== src;
  const optimizedSrc = showImage
    ? getOptimizedImageUrl(src, {
        width: sizeConfig.px * 2,
        height: sizeConfig.px * 2,
        crop: 'fill',
      })
    : '';

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-semibold tracking-tight text-[var(--text-primary)] select-none ${sizeConfig.box} ${className}`.trim()}
      aria-label={name ? `${name}'s avatar` : 'User avatar'}
    >
      {showImage ? (
        <img
          src={optimizedSrc}
          alt={name || 'User avatar'}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
