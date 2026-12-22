import { CSSProperties } from 'react';
import { GlassThemeId, THEME_OPTIONS } from '../types/vault';

interface WaterBackdropProps {
  theme: GlassThemeId;
  className?: string;
  compact?: boolean;
}

const BUBBLES = [
  { left: '9%', size: 10, dur: '16s', delay: '-2s', drift: '14px' },
  { left: '21%', size: 6, dur: '13s', delay: '-5s', drift: '-12px' },
  { left: '34%', size: 14, dur: '18s', delay: '-8s', drift: '16px' },
  { left: '49%', size: 7, dur: '14s', delay: '-1s', drift: '-8px' },
  { left: '63%', size: 12, dur: '17s', delay: '-10s', drift: '14px' },
  { left: '78%', size: 8, dur: '13.5s', delay: '-4s', drift: '-14px' },
  { left: '88%', size: 16, dur: '20s', delay: '-6s', drift: '12px' },
  { left: '41%', size: 5, dur: '12s', delay: '-7s', drift: '10px' },
];

export function WaterBackdrop({ theme, className = '', compact = false }: WaterBackdropProps) {
  const themeConfig = THEME_OPTIONS.find((item) => item.id === theme) ?? THEME_OPTIONS[0];
  const overlayTint =
    theme === 'graphite'
      ? 'rgba(24, 24, 27, 0.28)'
      : theme === 'charcoal'
        ? 'rgba(10, 14, 22, 0.35)'
        : 'rgba(4, 4, 6, 0.32)';

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {/* Base pure black gradient */}
      <div className="absolute inset-0" style={{ background: themeConfig.gradient }} />

      {/* Generated smoked obsidian glass wave backdrop */}
      <img
        src="/src/assets/images/obsidian_glass_backdrop_1797926570315.jpg"
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />

      {/* Theme tint */}
      <div className="absolute inset-0" style={{ background: overlayTint }} />

      {/* Subtle monochrome top rim glow */}
      <div
        className="absolute -top-28 left-1/2 h-[300px] w-[130%] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.10) 0%, rgba(161, 161, 170, 0.04) 50%, transparent 78%)',
        }}
      />

      {/* Faint floating silver-white bubbles */}
      {BUBBLES.slice(0, compact ? 6 : BUBBLES.length).map((b, idx) => (
        <span
          key={idx}
          className="animate-bubble absolute -bottom-10 rounded-full"
          style={
            {
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              '--dur': b.dur,
              '--delay': b.delay,
              '--drift': b.drift,
              background:
                'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 45%, rgba(255,255,255,0.02) 78%, rgba(255,255,255,0.22) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
            } as CSSProperties
          }
        />
      ))}

      {/* Subtle dark liquid waves anchored at bottom */}
      <div className="absolute inset-x-0 bottom-0 h-40 overflow-hidden">
        <svg
          className="animate-wave-a absolute -left-[8%] bottom-0 h-full w-[116%]"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(255, 255, 255, 0.045)"
            d="M0,128 C210,70 420,185 680,132 C940,78 1170,175 1440,104 L1440,260 L0,260 Z"
          />
          <path
            fill="none"
            stroke="rgba(255, 255, 255, 0.16)"
            strokeWidth="1.2"
            d="M0,128 C210,70 420,185 680,132 C940,78 1170,175 1440,104"
          />
        </svg>

        <svg
          className="animate-wave-b absolute -left-[8%] bottom-0 h-32 w-[116%]"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(0, 0, 0, 0.55)"
            d="M0,112 C260,170 520,55 810,122 C1080,180 1280,82 1440,116 L1440,220 L0,220 Z"
          />
          <path
            fill="none"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth="1.2"
            d="M0,112 C260,170 520,55 810,122 C1080,180 1280,82 1440,116"
          />
        </svg>
      </div>
    </div>
  );
}
