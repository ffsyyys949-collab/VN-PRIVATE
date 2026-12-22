import {
  AlertTriangle,
  ChevronRight,
  Code2,
  EyeOff,
  Plus,
  Settings,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { AppIconVariant, HideMode } from '../../types/vault';
import { PadlockLogo } from '../PadlockLogo';

interface HomeScreenProps {
  appName: string;
  iconVariant: AppIconVariant;
  hiddenCount: number;
  hasPin: boolean;
  hideMode: HideMode;
  onOpenHiddenApps: () => void;
  onOpenAddApps: () => void;
  onOpenSettings: () => void;
  onGoCreatePin: () => void;
  onLockNow?: () => void;
  onOpenKotlinCode?: () => void;
}

export function HomeScreen({
  appName,
  iconVariant,
  hiddenCount,
  hasPin,
  hideMode,
  onOpenHiddenApps,
  onOpenAddApps,
  onOpenSettings,
  onGoCreatePin,
  onLockNow,
  onOpenKotlinCode,
}: HomeScreenProps) {
  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col overflow-y-auto aqua-scroll px-5 pb-12 pt-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
          <span>{hideMode === 'device_owner' ? 'Mode Device Owner' : 'Mode Normal'}</span>
        </div>

        <div className="flex items-center gap-2">
          {onOpenKotlinCode && (
            <button
              type="button"
              onClick={onOpenKotlinCode}
              aria-label="Kode Kotlin dan Unduh ZIP"
              title="Kode Kotlin & Unduh ZIP"
              className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-white lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <Code2 className="h-[18px] w-[18px]" strokeWidth={2.1} />
            </button>
          )}
          {hasPin && onLockNow && (
            <button
              type="button"
              onClick={onLockNow}
              aria-label="Kunci aplikasi sekarang"
              title="Kunci Sekarang"
              className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <Lock className="h-[18px] w-[18px]" strokeWidth={2.1} />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Buka Pengaturan"
            className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <Settings className="h-5 w-5" strokeWidth={2.1} />
          </button>
        </div>
      </div>

      {/* Hero Logo & Branding */}
      <div className="mt-4 flex flex-col items-center text-center">
        <PadlockLogo size={118} variant={iconVariant} animate />
        <h1 className="mt-4 text-[28px] font-extrabold leading-tight tracking-[0.1em] text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.75)]">
          {appName}
        </h1>
        <p className="mt-1.5 max-w-[260px] text-[13px] font-medium leading-snug text-zinc-400">
          App Hider &amp; Vault
          <br />
          Sembunyikan Aplikasi dengan Aman
        </p>
      </div>

      {/* Main Count Glass Card */}
      <button
        type="button"
        onClick={onOpenHiddenApps}
        className="glass-surface-strong group mt-6 flex w-full items-center justify-between rounded-[26px] px-6 py-5 text-left transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <div>
          <p className="text-sm font-medium text-zinc-400">Aplikasi Disembunyikan</p>
          <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight text-white">
            {hiddenCount}
          </p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white transition-transform duration-200 group-hover:scale-105">
          <EyeOff className="h-6 w-6" strokeWidth={2} />
        </div>
      </button>

      {/* Primary Action Buttons */}
      <div className="mt-4 grid grid-cols-1 gap-3">
        <button
          type="button"
          onClick={onOpenHiddenApps}
          className="glass-button flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-[22px] px-5 py-3.5 text-[15px] font-semibold text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <EyeOff className="h-[18px] w-[18px]" strokeWidth={2.2} />
          <span>Hidden Apps</span>
        </button>

        <button
          type="button"
          onClick={onOpenAddApps}
          className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-[22px] bg-white px-5 py-3.5 text-[15px] font-bold text-[#09090b] shadow-[0_10px_28px_rgba(0,0,0,0.48)] transition-transform duration-150 hover:bg-zinc-200 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <Plus className="h-5 w-5" strokeWidth={2.5} />
          <span>Tambah Aplikasi</span>
        </button>
      </div>

      {/* Security Status Card (Mandatory exact warning banner when PIN not set!) */}
      <button
        type="button"
        onClick={hasPin ? onOpenSettings : onGoCreatePin}
        className={`mt-4 flex w-full items-center gap-3.5 rounded-[24px] px-4 py-4 text-left transition-transform duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
          hasPin
            ? 'glass-surface border-emerald-400/35'
            : 'glass-surface border-amber-400/45'
        }`}
        style={
          hasPin
            ? { background: 'rgba(16, 185, 129, 0.14)' }
            : { background: 'rgba(245, 158, 11, 0.16)' }
        }
      >
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
            hasPin
              ? 'border-emerald-300/40 bg-emerald-400/20 text-emerald-200'
              : 'border-amber-300/45 bg-amber-400/20 text-amber-200'
          }`}
        >
          {hasPin ? (
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
          ) : (
            <AlertTriangle className="h-5 w-5" strokeWidth={2.2} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-bold leading-snug text-white">
            {hasPin
              ? 'Status Keamanan: Aktif'
              : 'Status Keamanan: Belum Aktif - Buat PIN di Pengaturan'}
          </p>
          <p className="mt-0.5 text-xs font-medium text-white/85">
            {hasPin
              ? 'PIN 5 digit (SHA-256) melindungi brankas aplikasi Anda'
              : 'Aplikasi dapat dibuka bebas tanpa kunci. Ketuk untuk membuat PIN.'}
          </p>
        </div>

        <ChevronRight className="h-5 w-5 shrink-0 text-white/80" />
      </button>
    </div>
  );
}
