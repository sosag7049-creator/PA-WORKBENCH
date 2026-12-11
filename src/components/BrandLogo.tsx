import { useState } from 'react';

interface BrandLogoProps {
  size?: number;
  progressPercent?: number;
  showText?: boolean;
  forceActive?: boolean;
}

export function BrandLogo({
  size = 36,
  showText = true,
  forceActive = false,
}: BrandLogoProps) {
  const [hovered, setHovered] = useState(false);
  const active = hovered || forceActive;

  return (
    <div
      className={`brand-logo-wrap ${active ? 'is-active' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="brand-logo-svg"
        aria-hidden="true"
        style={{ flexShrink: 0, display: 'block' }}
      >
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="10"
          fill="var(--bg-inset)"
          stroke={active ? 'var(--text-primary)' : 'var(--border-subtle)'}
          strokeWidth="1.5"
          style={{ transition: 'stroke 0.16s ease' }}
        />

        <g
          style={{
            transformOrigin: '32px 32px',
            transform: active ? 'scale(1.04)' : 'scale(1)',
            transition: 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Classic Swiss Monochrome P */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M11 14 H25.2 C32.8 14 36.8 18.6 36.8 25.8 C36.8 33 32.8 37.6 25.2 37.6 H18.5 V50 H11 V14 Z M18.5 20.6 V31 H24.4 C27.8 31 29.4 29.1 29.4 25.8 C29.4 22.5 27.8 20.6 24.4 20.6 H18.5 Z"
            fill="var(--text-primary)"
          />

          {/* Interlocking Classic Swiss Monochrome A */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M34.2 14 H41.2 L53 50 H45.2 L42.8 42.4 H31.8 L29.4 50 H22 L34.2 14 Z M37.5 23.2 L33.6 36 H41.2 L37.5 23.2 Z"
            fill="var(--text-primary)"
            style={{
              transform: active ? 'translateX(0.6px)' : 'translateX(0)',
              transition: 'transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </g>
      </svg>

      {showText && (
        <div>
          <h1 className="brand-title">
            PA <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Workbench</span>
          </h1>
        </div>
      )}
    </div>
  );
}
