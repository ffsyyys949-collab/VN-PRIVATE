import { useEffect, useState } from 'react';
import { ChevronLeft, Delete, Fingerprint } from 'lucide-react';
import { AppIconVariant, PinFlowMode } from '../../types/vault';
import { PadlockLogo } from '../PadlockLogo';

const PIN_LENGTH = 5;

interface PinScreenProps {
  mode: PinFlowMode;
  appName: string;
  iconVariant: AppIconVariant;
  fingerprintAvailable: boolean;
  onBack?: () => void;
  onSubmitPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  onFingerprintSuccess?: () => void;
}

const MODE_COPY: Record<PinFlowMode, { title: string; subtitle: string }> = {
  unlock: {
    title: 'Masukkan PIN',
    subtitle: 'Masukkan 5 digit PIN untuk membuka brankas',
  },
  create: {
    title: 'Buat PIN Baru',
    subtitle: 'Pilih 5 digit angka untuk mengamankan PRIVAT VN',
  },
  confirm: {
    title: 'Konfirmasi PIN',
    subtitle: 'Masukkan ulang 5 digit PIN yang sama',
  },
  verify_change: {
    title: 'Verifikasi PIN Lama',
    subtitle: 'Masukkan PIN saat ini sebelum mengubah',
  },
  verify_delete: {
    title: 'Hapus PIN',
    subtitle: 'Masukkan PIN saat ini untuk menonaktifkan kunci',
  },
};

export function PinScreen({
  mode,
  appName,
  iconVariant,
  fingerprintAvailable,
  onBack,
  onSubmitPin,
  onFingerprintSuccess,
}: PinScreenProps) {
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bioActive, setBioActive] = useState(false);

  // Reset digits when switching between steps (e.g. create -> confirm)
  useEffect(() => {
    setDigits('');
    setErrorMsg(null);
  }, [mode]);

  const handleDigit = async (digit: string) => {
    if (busy || digits.length >= PIN_LENGTH) return;
    setErrorMsg(null);
    const next = digits + digit;
    setDigits(next);

    if (next.length === PIN_LENGTH) {
      setBusy(true);
      const res = await onSubmitPin(next);
      setBusy(false);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'PIN tidak cocok. Coba lagi.');
        setShaking(true);
        window.setTimeout(() => {
          setShaking(false);
          setDigits('');
        }, 420);
      }
    }
  };

  const handleBackspace = () => {
    if (busy || digits.length === 0) return;
    setErrorMsg(null);
    setDigits((prev) => prev.slice(0, -1));
  };

  const triggerFingerprint = () => {
    if (!fingerprintAvailable || !onFingerprintSuccess || busy) return;
    setBioActive(true);
    setErrorMsg(null);
    window.setTimeout(() => {
      setBioActive(false);
      onFingerprintSuccess();
    }, 680);
  };

  const copy = MODE_COPY[mode];
  const digitsGrid = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col items-center justify-between px-6 pb-10 pt-5">
      {/* Top navigation (hidden when strictly unlocking app) */}
      <div className="flex w-full items-center justify-between">
        {onBack && mode !== 'unlock' ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-white"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
          </button>
        ) : (
          <div className="h-11 w-11" aria-hidden="true" />
        )}
        <span className="text-xs font-semibold tracking-[0.16em] text-sky-100/85">
          {appName}
        </span>
        <div className="h-11 w-11" aria-hidden="true" />
      </div>

      {/* Logo + Heading + 5 PIN Dots */}
      <div className="flex flex-col items-center text-center">
        <PadlockLogo size={84} variant={iconVariant} animate={false} />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white">
          {copy.title}
        </h1>
        <p className="mt-1.5 max-w-[260px] text-xs font-medium text-sky-100/85">
          {copy.subtitle}
        </p>

        {/* 5 Translucent PIN Indicator Dots */}
        <div
          className={`mt-6 flex items-center gap-4 ${shaking ? 'animate-pin-shake' : ''}`}
          aria-label={`${digits.length} dari ${PIN_LENGTH} digit terisi`}
        >
          {Array.from({ length: PIN_LENGTH }).map((_, index) => {
            const filled = index < digits.length;
            return (
              <span
                key={index}
                className={`h-4 w-4 rounded-full border-2 transition-all duration-150 ${
                  filled
                    ? 'scale-110 border-white bg-white shadow-[0_0_14px_rgba(255,255,255,0.85)]'
                    : 'border-white/65 bg-white/10'
                }`}
              />
            );
          })}
        </div>

        <div className="mt-3 min-h-[18px] text-xs font-semibold text-amber-100">
          {bioActive
            ? 'Memverifikasi sidik jari...'
            : errorMsg ?? ''}
        </div>
      </div>

      {/* Transparent Round Glass Keypad (1-9, Fingerprint/Empty, 0, Backspace) */}
      <div className="grid w-full max-w-[288px] grid-cols-3 place-items-center gap-x-5 gap-y-4">
        {digitsGrid.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleDigit(num)}
            className="glass-button flex h-[72px] w-[72px] items-center justify-center rounded-full text-[26px] font-semibold tabular-nums text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
          >
            {num}
          </button>
        ))}

        {/* Bottom-left: Fingerprint button when unlocking and enabled */}
        {mode === 'unlock' && fingerprintAvailable ? (
          <button
            type="button"
            onClick={triggerFingerprint}
            aria-label="Masuk dengan Sidik Jari"
            className={`glass-button flex h-[72px] w-[72px] items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 ${
              bioActive ? 'border-white bg-white/35 scale-95' : ''
            }`}
          >
            <Fingerprint className="h-8 w-8" strokeWidth={1.8} />
          </button>
        ) : (
          <div className="h-[72px] w-[72px]" aria-hidden="true" />
        )}

        {/* Bottom-center: 0 */}
        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="glass-button flex h-[72px] w-[72px] items-center justify-center rounded-full text-[26px] font-semibold tabular-nums text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
        >
          0
        </button>

        {/* Bottom-right: Backspace */}
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Hapus digit terakhir"
          className="glass-button flex h-[72px] w-[72px] items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
        >
          <Delete className="h-6 w-6" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
