import { useState } from 'react';
import { AppIconVariant } from '../types/vault';

interface PadlockLogoProps {
  size?: number;
  variant?: AppIconVariant;
  animate?: boolean;
  className?: string;
}

export function PadlockLogo({
  size = 112,
  variant = 'shield',
  animate = true,
  className = '',
}: PadlockLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'shield' && !imgFailed) {
    return (
      <div
        className={`relative flex items-center justify-center ${animate ? 'animate-float-slow' : ''} ${className}`}
        style={{ width: size, height: size }}
      >
        {/* Outer soft aqua halo */}
        <div
          className="absolute inset-1 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(125, 211, 252, 0.55) 0%, rgba(14, 165, 233, 0.16) 60%, transparent 80%)',
          }}
        />

        {/* Delicate glowing SVG orbit ring */}
        <svg
          className={`pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] ${animate ? 'animate-orbit-slow' : ''}`}
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="60"
            cy="60"
            rx="53"
            ry="20"
            transform="rotate(-24 60 60)"
            stroke="rgba(224, 242, 254, 0.42)"
            strokeWidth="1.2"
          />
          <circle cx="109" cy="40" r="2.2" fill="#e0f2fe" />
        </svg>

        {/* Generated 3D glassmorphic padlock in crystal shield */}
        <div
          className="relative h-full w-full overflow-hidden rounded-full border border-white/40 shadow-[0_14px_38px_rgba(3,31,76,0.42)]"
          style={{
            background: 'radial-gradient(circle at 50% 35%, rgba(186,230,253,0.34), rgba(6,45,97,0.45))',
          }}
        >
          <img
            src="/src/assets/images/privat_vn_logo_1797922868371.jpg"
            alt="Logo PRIVAT VN"
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.12] object-cover object-center"
            onError={() => setImgFailed(true)}
          />
          {/* Subtle glass top specular highlight */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'linear-gradient(155deg, rgba(255,255,255,0.28) 0%, transparent 42%, rgba(8,47,102,0.18) 100%)',
            }}
          />
        </div>
      </div>
    );
  }

  // Crisp translucent 3D SVG emblem (used for fallback and alternate App Icon styles)
  return (
    <div
      className={`relative flex items-center justify-center ${animate ? 'animate-float-slow' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className="absolute inset-0 rounded-full blur-2xl"
        style={{
          background:
            variant === 'drop'
              ? 'radial-gradient(circle, rgba(103, 232, 249, 0.55), transparent 72%)'
              : 'radial-gradient(circle, rgba(186, 230, 253, 0.55), transparent 72%)',
        }}
      />
      <svg
        viewBox="0 0 120 120"
        className="relative h-full w-full drop-shadow-[0_12px_24px_rgba(3,31,76,0.4)]"
        fill="none"
        role="img"
        aria-label="Logo PRIVAT VN"
      >
        <defs>
          <linearGradient id="pvnShield" x1="20" y1="12" x2="100" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.58" />
            <stop offset="48%" stopColor="#7dd3fc" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.48" />
          </linearGradient>
          <linearGradient id="pvnLock" x1="42" y1="42" x2="78" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Orbital rings */}
        <ellipse
          cx="60"
          cy="62"
          rx="52"
          ry="17"
          transform="rotate(-22 60 62)"
          stroke="rgba(224,242,254,0.85)"
          strokeWidth="2"
        />
        <ellipse
          cx="60"
          cy="62"
          rx="48"
          ry="15"
          transform="rotate(20 60 62)"
          stroke="rgba(125,211,252,0.58)"
          strokeWidth="1.5"
        />

        {/* Shield / Drop / Crystal outer body */}
        {variant === 'drop' ? (
          <path
            d="M60 12 C60 12 24 52 24 73 C24 94 40 108 60 108 C80 108 96 94 96 73 C96 52 60 12 60 12 Z"
            fill="url(#pvnShield)"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="2.2"
          />
        ) : variant === 'crystal' ? (
          <polygon
            points="60,10 100,32 100,78 60,108 20,78 20,32"
            fill="url(#pvnShield)"
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M60 12 L96 27 C96 63 82 88 60 106 C38 88 24 63 24 27 Z"
            fill="url(#pvnShield)"
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}

        {/* Inner translucent padlock */}
        <path
          d="M47 56 V47 C47 39.8 52.8 34 60 34 C67.2 34 73 39.8 73 47 V56"
          stroke="url(#pvnLock)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect
          x="41"
          y="54"
          width="38"
          height="30"
          rx="10"
          fill="url(#pvnLock)"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.4"
        />
        <circle cx="60" cy="67" r="4.2" fill="#0c4a6e" />
        <path d="M58 69 H62 L63 77 H57 Z" fill="#0c4a6e" />
      </svg>
    </div>
  );
}
