import { CSSProperties } from 'react';
import { GlassThemeId, THEME_OPTIONS } from '../types/vault';

interface WaterBackdropProps {
  theme: GlassThemeId;
  className?: string;
  compact?: boolean;
}

const BUBBLES = [
  { left: '8%', size: 12, dur: '14s', delay: '-2s', drift: '18px' },
  { left: '19%', size: 7, dur: '11s', delay: '-5s', drift: '-14px' },
  { left: '28%', size: 18, dur: '17s', delay: '-8s', drift: '20px' },
  { left: '42%', size: 9, dur: '13s', delay: '-1s', drift: '-10px' },
  { left: '54%', size: 14, dur: '15s', delay: '-11s', drift: '16px' },
  { left: '66%', size: 8, dur: '12s', delay: '-4s', drift: '-18px' },
  { left: '76%', size: 22, dur: '19s', delay: '-6s', drift: '14px' },
  { left: '86%', size: 10, dur: '13.5s', delay: '-9s', drift: '-12px' },
  { left: '92%', size: 15, dur: '16s', delay: '-3s', drift: '-20px' },
  { left: '35%', size: 6, dur: '10.5s', delay: '-7s', drift: '12px' },
];

export function WaterBackdrop({ theme, className = '', compact = false }: WaterBackdropProps) {
  const themeConfig = THEME_OPTIONS.find((item) => item.id === theme) ?? THEME_OPTIONS[0];
  const overlayTint =
    theme === 'glacier'
      ? 'rgba(14, 165, 233, 0.22)'
      : theme === 'deep'
        ? 'rgba(15, 39, 102, 0.42)'
        : 'rgba(10, 92, 173, 0.18)';

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {/* Primary aqua gradient fallback & base */}
      <div className="absolute inset-0" style={{ background: themeConfig.gradient }} />

      {/* Generated underwater crystal-clear aqua backdrop */}
      <img
        src="/src/assets/images/aqua_glass_backdrop_1797922868754.jpg"
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-70 mix-blend-screen"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />

      {/* Theme color grading wash */}
      <div className="absolute inset-0" style={{ background: overlayTint }} />

      {/* Soft top surface caustic light glow */}
      <div
        className="absolute -top-24 left-1/2 h-[340px] w-[140%] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(186, 230, 253, 0.46) 0%, rgba(56, 189, 248, 0.14) 55%, transparent 78%)',
        }}
      />

      {/* Animated floating translucent water bubbles */}
      {BUBBLES.slice(0, compact ? 7 : BUBBLES.length).map((b, idx) => (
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
                'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.88) 0%, rgba(224,242,254,0.34) 38%, rgba(56,189,248,0.12) 72%, rgba(255,255,255,0.45) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.45)',
              boxShadow: 'inset -2px -2px 5px rgba(8, 61, 127, 0.18)',
            } as CSSProperties
          }
        />
      ))}

      {/* Layered translucent ocean waves anchored at the bottom */}
      <div className="absolute inset-x-0 bottom-0 h-44 overflow-hidden">
        <svg
          className="animate-wave-a absolute -left-[8%] bottom-0 h-full w-[116%]"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(186, 230, 253, 0.16)"
            d="M0,128 C210,70 420,185 680,132 C940,78 1170,175 1440,104 L1440,260 L0,260 Z"
          />
          <path
            fill="none"
            stroke="rgba(255, 255, 255, 0.36)"
            strokeWidth="1.5"
            d="M0,128 C210,70 420,185 680,132 C940,78 1170,175 1440,104"
          />
        </svg>

        <svg
          className="animate-wave-b absolute -left-[8%] bottom-0 h-36 w-[116%]"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(12, 74, 148, 0.34)"
            d="M0,112 C260,170 520,55 810,122 C1080,180 1280,82 1440,116 L1440,220 L0,220 Z"
          />
          <path
            fill="none"
            stroke="rgba(224, 242, 254, 0.42)"
            strokeWidth="1.5"
            d="M0,112 C260,170 520,55 810,122 C1080,180 1280,82 1440,116"
          />
        </svg>

        <svg
          className="absolute inset-x-0 bottom-0 h-20 w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            fill="rgba(4, 32, 78, 0.42)"
            d="M0,48 C340,102 680,18 1060,72 C1260,100 1380,62 1440,46 L1440,120 L0,120 Z"
          />
        </svg>
      </div>
    </div>
  );
}
