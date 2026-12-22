import { Check } from 'lucide-react';
import { SuccessPayload } from '../../types/vault';

interface SuccessScreenProps {
  payload: SuccessPayload;
  onConfirm: () => void;
}

export function SuccessScreen({ payload, onConfirm }: SuccessScreenProps) {
  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col items-center justify-between px-8 pb-16 pt-24 text-center">
      <div className="flex flex-1 flex-col items-center justify-center">
        {/* Big translucent glass checkmark circle */}
        <div className="animate-check-pop relative flex h-36 w-36 items-center justify-center rounded-full border border-white/65 bg-white/20 shadow-[0_18px_46px_rgba(3,31,76,0.34)] backdrop-blur-xl">
          <div
            className="pointer-events-none absolute inset-2 rounded-full border border-white/35"
            aria-hidden="true"
          />
          <Check className="h-20 w-20 text-white drop-shadow-[0_4px_12px_rgba(3,31,76,0.3)]" strokeWidth={2.5} />
        </div>

        <h1 className="mt-9 text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_12px_rgba(3,31,76,0.38)]">
          {payload.title}
        </h1>
        <p className="mt-3 max-w-[260px] text-[15px] font-medium leading-relaxed text-sky-100/95">
          {payload.message}
        </p>
      </div>

      <button
        type="button"
        onClick={onConfirm}
        className="glass-button flex min-h-[56px] w-full max-w-[260px] items-center justify-center rounded-[24px] px-8 text-base font-bold tracking-wide text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
      >
        OK
      </button>
    </div>
  );
}
