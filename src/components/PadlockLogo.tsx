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
        {/* Subtle silver-white halo */}
        <div
          className="absolute inset-1 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.22) 0%, rgba(161, 161, 170, 0.08) 55%, transparent 80%)',
          }}
        />

        {/* Delicate rotating metallic orbit ring */}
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
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="1.2"
          />
          <circle cx="109" cy="40" r="2.2" fill="#f4f4f5" />
        </svg>

        {/* Generated smoked obsidian 3D padlock shield logo */}
        <div className="relative h-full w-full overflow-hidden rounded-full border border-white/25 bg-[#050507] shadow-[0_18px_46px_rgba(0,0,0,0.75)]">
          <img
            src="/src/assets/images/privat_vn_black_logo_1797926570146.jpg"
            alt="Logo PRIVAT VN"
            referrerPolicy="no-referrer"
            className="h-full w-full scale-[1.08] object-cover object-center"
            onError={() => setImgFailed(true)}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center ${animate ? 'animate-float-slow' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 120 120"
        className="relative h-full w-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.72)]"
        fill="none"
        role="img"
        aria-label="Logo PRIVAT VN"
      >
        <defs>
          <linearGradient id="pvnDarkShield" x1="20" y1="12" x2="100" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#52525b" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#18181b" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="pvnDarkLock" x1="42" y1="42" x2="78" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        <ellipse
          cx="60"
          cy="62"
          rx="52"
          ry="17"
          transform="rotate(-22 60 62)"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1.8"
        />
        <ellipse
          cx="60"
          cy="62"
          rx="48"
          ry="15"
          transform="rotate(20 60 62)"
          stroke="rgba(161,161,170,0.48)"
          strokeWidth="1.4"
        />

        {variant === 'drop' ? (
          <path
            d="M60 12 C60 12 24 52 24 73 C24 94 40 108 60 108 C80 108 96 94 96 73 C96 52 60 12 60 12 Z"
            fill="url(#pvnDarkShield)"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="2.1"
          />
        ) : variant === 'crystal' ? (
          <polygon
            points="60,10 100,32 100,78 60,108 20,78 20,32"
            fill="url(#pvnDarkShield)"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M60 12 L96 27 C96 63 82 88 60 106 C38 88 24 63 24 27 Z"
            fill="url(#pvnDarkShield)"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        )}

        <path
          d="M47 56 V47 C47 39.8 52.8 34 60 34 C67.2 34 73 39.8 73 47 V56"
          stroke="url(#pvnDarkLock)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect
          x="41"
          y="54"
          width="38"
          height="30"
          rx="10"
          fill="url(#pvnDarkLock)"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="1.2"
        />
        <circle cx="60" cy="67" r="4.2" fill="#09090b" />
        <path d="M58 69 H62 L63 77 H57 Z" fill="#09090b" />
      </svg>
    </div>
  );
}
