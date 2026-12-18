import { useState } from 'react';
import { ACCENT_STYLES, getDoctorInitials } from '../utils/formatters';

/**
 * Displays a doctor portrait with a graceful initials avatar fallback
 * if the external image URL is unavailable or fails to load offline.
 */
export default function DoctorAvatar({
  src,
  name,
  accent = 'teal',
  size = 'md',
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClasses = {
    sm: 'h-12 w-12 text-sm rounded-xl',
    md: 'h-16 w-16 text-lg rounded-2xl',
    lg: 'h-28 w-28 text-2xl rounded-2xl',
    xl: 'h-36 w-36 text-3xl rounded-3xl',
  };

  const gradient = ACCENT_STYLES[accent] || ACCENT_STYLES.teal;

  if (!src || imgFailed) {
    return (
      <div
        aria-label={name}
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br ${gradient} font-display font-bold text-white shadow-sm ${sizeClasses[size]} ${className}`}
      >
        {getDoctorInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setImgFailed(true)}
      className={`shrink-0 object-cover object-top shadow-sm ring-1 ring-slate-200/80 dark:ring-slate-700 ${sizeClasses[size]} ${className}`}
    />
  );
}
