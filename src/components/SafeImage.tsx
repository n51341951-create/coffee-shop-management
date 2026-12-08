import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'local_cafe',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-light-surface-container border border-light-outline-variant flex flex-col items-center justify-center gap-1.5 text-light-primary p-4 ${className}`}
      >
        <span className="material-symbols-outlined text-3xl" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-label text-xs text-light-on-surface-variant text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
