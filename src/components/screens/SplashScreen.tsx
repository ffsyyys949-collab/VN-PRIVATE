import { useEffect, useState } from 'react';
import { AppIconVariant } from '../../types/vault';
import { PadlockLogo } from '../PadlockLogo';

interface SplashScreenProps {
  appName: string;
  iconVariant: AppIconVariant;
  onComplete: () => void;
}

export function SplashScreen({ appName, iconVariant, onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1850;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col items-center justify-between px-8 pb-16 pt-24 text-center">
      <div className="flex flex-1 flex-col items-center justify-center">
        <PadlockLogo size={146} variant={iconVariant} animate />
        <h1 className="mt-7 text-3xl font-extrabold tracking-[0.14em] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.75)]">
          {appName}
        </h1>
        <p className="mt-2 text-sm font-medium tracking-wide text-zinc-400">
          App Hider &amp; Vault
        </p>
      </div>

      {/* Smoked obsidian glass progress bar */}
      <div className="w-full max-w-[260px]">
        <div className="glass-surface h-2.5 w-full overflow-hidden rounded-full p-0.5">
          <div
            className="h-full rounded-full transition-[width] duration-75 ease-linear"
            style={{
              width: `${progress}%`,
              background:
                'linear-gradient(90deg, rgba(161,161,170,0.8) 0%, rgba(255,255,255,0.98) 100%)',
              boxShadow: '0 0 12px rgba(255, 255, 255, 0.55)',
            }}
          />
        </div>
        <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-zinc-400">
          <span>Memuat aplikasi...</span>
          <span className="tabular-nums text-white">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
