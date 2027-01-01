import { useState } from 'react';
import { LOGO_ASSET_PATH } from '../types';

interface TolvexisLogoProps {
  variant?: 'mark' | 'lockup';
  className?: string;
  height?: number;
}

/**
 * Renders the supplied Tolvexis transparent PNG logo tightly cropped to either
 * the geometric "T" mark (bbox 314..710 x 262..599 on 1024x1024) or the full
 * mark + wordmark lockup (bbox 206..818 x 262..761).
 */
export function TolvexisLogo({
  variant = 'mark',
  className = '',
  height = 36,
}: TolvexisLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <svg
        width={height}
        height={height}
        viewBox="0 0 40 40"
        fill="none"
        className={className}
        aria-label="Tolvexis Logo"
      >
        <defs>
          <linearGradient id="tolvexis-fb-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2563EB" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <path
          d="M5 11H18L13 18H9L5 11ZM22 11H35L31 18H27L22 11ZM17 18H23V31L20 35L17 31V18Z"
          stroke="url(#tolvexis-fb-grad)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === 'mark') {
    // Source mark bbox: left=30.66%, top=25.58%, width=38.67%, height=32.91%
    const width = Math.round(height * (396 / 337));
    return (
      <span
        className={`relative inline-block overflow-hidden shrink-0 ${className}`}
        style={{ width, height }}
        aria-hidden="true"
      >
        <img
          src={LOGO_ASSET_PATH}
          alt="Tolvexis"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute max-w-none select-none pointer-events-none"
          style={{
            width: `${(1024 / 396) * 100}%`,
            height: `${(1024 / 337) * 100}%`,
            left: `${(-314 / 396) * 100}%`,
            top: `${(-262 / 337) * 100}%`,
          }}
        />
      </span>
    );
  }

  // Full mark + wordmark lockup bbox: left=206, top=262, width=612, height=499
  const width = Math.round(height * (612 / 499));
  return (
    <span
      className={`relative inline-block overflow-hidden shrink-0 ${className}`}
      style={{ width, height }}
    >
      <img
        src={LOGO_ASSET_PATH}
        alt="Tolvexis"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="absolute max-w-none select-none pointer-events-none"
        style={{
          width: `${(1024 / 612) * 100}%`,
          height: `${(1024 / 499) * 100}%`,
          left: `${(-206 / 612) * 100}%`,
          top: `${(-262 / 499) * 100}%`,
        }}
      />
    </span>
  );
}
