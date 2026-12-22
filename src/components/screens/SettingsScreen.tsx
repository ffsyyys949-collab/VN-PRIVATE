import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Fingerprint,
  KeyRound,
  Lock,
  Palette,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Timer,
  Trash2,
  EyeOff,
  Check,
} from 'lucide-react';
import {
  AppIconVariant,
  HideMode,
  THEME_OPTIONS,
  TIMEOUT_LABELS,
  TimeoutOption,
  VaultAppOptionsState,
  VaultAppearanceState,
  VaultSecurityState,
} from '../../types/vault';
import { PadlockLogo } from '../PadlockLogo';

interface SettingsScreenProps {
  security: VaultSecurityState;
  appearance: VaultAppearanceState;
  appOptions: VaultAppOptionsState;
  onBack: () => void;
  onCreatePin: () => void;
  onChangePin: () => void;
  onDeletePin: () => void;
  onUpdateSecurity: (patch: Partial<VaultSecurityState>) => void;
  onUpdateAppearance: (patch: Partial<VaultAppearanceState>) => void;
  onUpdateAppOptions: (patch: Partial<VaultAppOptionsState>) => void;
  onOpenTutorial: () => void;
}

function GlassToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative flex h-8 w-14 shrink-0 items-center rounded-full border p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
        checked
          ? 'border-white/75 bg-white/30'
          : 'border-white/20 bg-white/[0.06]'
      }`}
    >
      <span
        className={`h-6 w-6 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.55)] transition-transform duration-200 ${
          checked ? 'translate-x-6' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

const TIMEOUT_OPTIONS: TimeoutOption[] = ['immediate', '1m', '5m'];
const ICON_VARIANTS: { id: AppIconVariant; label: string }[] = [
  { id: 'shield', label: 'Perisai 3D' },
  { id: 'drop', label: 'Tetes Gelap' },
  { id: 'crystal', label: 'Obsidian' },
];

export function SettingsScreen({
  security,
  appearance,
  appOptions,
  onBack,
  onCreatePin,
  onChangePin,
  onDeletePin,
  onUpdateSecurity,
  onUpdateAppearance,
  onUpdateAppOptions,
  onOpenTutorial,
}: SettingsScreenProps) {
  const hasPin = Boolean(security.pinHash);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(appOptions.appName);

  const saveAppName = () => {
    const trimmed = draftName.trim();
    if (trimmed) {
      onUpdateAppOptions({ appName: trimmed.slice(0, 18) });
    } else {
      setDraftName(appOptions.appName);
    }
    setEditingName(false);
  };

  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col px-5 pb-8 pt-5">
      {/* Top App Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke Beranda"
          className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-white">
          Pengaturan
        </h1>

        <div className="h-11 w-11 shrink-0" aria-hidden="true" />
      </div>

      <div className="mt-5 flex-1 space-y-5 overflow-y-auto aqua-scroll pr-0.5 pb-4">
        {/* SECTION: KEAMANAN */}
        <section>
          <div className="mb-2.5 flex items-center gap-2 px-1 text-xs font-semibold tracking-wider text-zinc-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Keamanan</span>
          </div>

          <div className="glass-surface overflow-hidden rounded-[24px] divide-y divide-white/10">
            {/* Security status banner row */}
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                  hasPin
                    ? 'border-emerald-300/40 bg-emerald-400/20 text-emerald-200'
                    : 'border-amber-300/40 bg-amber-400/20 text-amber-200'
                }`}
              >
                {hasPin ? (
                  <ShieldCheck className="h-4.5 w-4.5" />
                ) : (
                  <ShieldAlert className="h-4.5 w-4.5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {hasPin ? 'Kunci PIN Aktif' : 'PIN Belum Dibuat'}
                </p>
                <p className="text-[11.5px] text-zinc-400">
                  {hasPin
                    ? 'Tersimpan sebagai hash SHA-256 + salt'
                    : 'Buat PIN 5 digit agar brankas terkunci'}
                </p>
              </div>
            </div>

            {/* Buat PIN / Ubah PIN */}
            <button
              type="button"
              onClick={hasPin ? onChangePin : onCreatePin}
              className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.06]"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="h-[18px] w-[18px] text-zinc-200" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    {hasPin ? 'Ubah PIN' : 'Buat PIN'}
                  </p>
                  <p className="text-[11.5px] text-zinc-400">
                    {hasPin ? 'Ganti PIN 5 digit Anda saat ini' : 'Atur kunci PIN 5 digit manual'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-zinc-400" />
            </button>

            {/* Hapus PIN */}
            {hasPin && (
              <button
                type="button"
                onClick={onDeletePin}
                className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-rose-500/10"
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="h-[18px] w-[18px] text-rose-300" />
                  <div>
                    <p className="text-sm font-semibold text-rose-200">Hapus PIN</p>
                    <p className="text-[11.5px] text-rose-200/70">
                      Matikan kunci aplikasi sepenuhnya
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-rose-200/70" />
              </button>
            )}

            {/* Fingerprint toggle */}
            <div className="flex min-h-[58px] items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <Fingerprint className="h-[18px] w-[18px] text-zinc-200" />
                <div>
                  <p className="text-sm font-semibold text-white">Sidik Jari</p>
                  <p className="text-[11.5px] text-zinc-400">
                    {hasPin ? 'Buka kunci cepat dengan biometrik' : 'Aktifkan setelah membuat PIN'}
                  </p>
                </div>
              </div>
              <GlassToggle
                label="Aktifkan sidik jari"
                checked={security.fingerprintEnabled && hasPin}
                onChange={(next) => {
                  if (!hasPin) {
                    onCreatePin();
                    return;
                  }
                  onUpdateSecurity({ fingerprintEnabled: next });
                }}
              />
            </div>

            {/* Kunci Otomatis toggle */}
            <div className="flex min-h-[58px] items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <Lock className="h-[18px] w-[18px] text-zinc-200" />
                <div>
                  <p className="text-sm font-semibold text-white">Kunci Otomatis</p>
                  <p className="text-[11.5px] text-zinc-400">
                    Kunci ulang saat kembali dari background
                  </p>
                </div>
              </div>
              <GlassToggle
                label="Kunci Otomatis"
                checked={security.autoLock}
                onChange={(next) => onUpdateSecurity({ autoLock: next })}
              />
            </div>

            {/* Timeout segmented selector */}
            <div className="px-4 py-3.5">
              <div className="mb-2.5 flex items-center gap-2.5">
                <Timer className="h-[18px] w-[18px] text-zinc-200" />
                <p className="text-sm font-semibold text-white">Timeout Kunci</p>
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/15 bg-white/5 p-1">
                {TIMEOUT_OPTIONS.map((opt) => {
                  const active = security.timeout === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onUpdateSecurity({ timeout: opt })}
                      className={`min-h-[38px] rounded-xl px-2 text-xs font-semibold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#09090b] shadow-sm'
                          : 'text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {TIMEOUT_LABELS[opt]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: TAMPILAN */}
        <section>
          <div className="mb-2.5 flex items-center gap-2 px-1 text-xs font-semibold tracking-wider text-zinc-400">
            <Palette className="h-3.5 w-3.5" />
            <span>Tampilan</span>
          </div>

          <div className="glass-surface overflow-hidden rounded-[24px] divide-y divide-white/10">
            {/* Tema Transparan */}
            <div className="px-4 py-3.5">
              <p className="text-sm font-semibold text-white">Tema Gelap</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {THEME_OPTIONS.map((theme) => {
                  const active = appearance.theme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onUpdateAppearance({ theme: theme.id })}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition-all ${
                        active
                          ? 'border-white/75 bg-white/15'
                          : 'border-white/15 bg-white/[0.04] hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="relative flex h-8 w-full items-center justify-center rounded-xl border border-white/25"
                        style={{ background: theme.gradient }}
                      >
                        {active && <Check className="h-4 w-4 text-white" strokeWidth={3} />}
                      </span>
                      <span className="text-[11px] font-semibold text-white whitespace-nowrap">
                        {theme.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Efek Transparansi Slider */}
            <div className="px-4 py-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-white">Efek Transparansi</p>
                <span className="text-sm font-bold tabular-nums text-white">
                  {appearance.transparency}%
                </span>
              </div>
              <input
                type="range"
                min={25}
                max={100}
                step={5}
                value={appearance.transparency}
                onChange={(e) =>
                  onUpdateAppearance({ transparency: Number(e.target.value) })
                }
                className="aqua-slider mt-3 w-full"
                aria-label="Efek Transparansi"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-zinc-500">
                <span>Bening</span>
                <span>Buram Kaca</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: APLIKASI */}
        <section>
          <div className="mb-2.5 flex items-center gap-2 px-1 text-xs font-semibold tracking-wider text-zinc-400">
            <Smartphone className="h-3.5 w-3.5" />
            <span>Aplikasi</span>
          </div>

          <div className="glass-surface overflow-hidden rounded-[24px] divide-y divide-white/10">
            {/* Sembunyikan Ikon toggle */}
            <div className="flex min-h-[58px] items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <EyeOff className="h-[18px] w-[18px] text-zinc-200" />
                <div>
                  <p className="text-sm font-semibold text-white">Sembunyikan Ikon</p>
                  <p className="text-[11.5px] text-zinc-400">
                    Alihkan launcher ke alias kalkulator / tersembunyi
                  </p>
                </div>
              </div>
              <GlassToggle
                label="Sembunyikan Ikon Aplikasi"
                checked={appOptions.hideIcon}
                onChange={(next) => onUpdateAppOptions({ hideIcon: next })}
              />
            </div>

            {/* Nama Aplikasi */}
            <div className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">Nama Aplikasi</p>
                  {!editingName && (
                    <p className="text-xs text-zinc-400">{appOptions.appName}</p>
                  )}
                </div>
                {!editingName && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(appOptions.appName);
                      setEditingName(true);
                    }}
                    className="glass-button min-h-[36px] rounded-xl px-3.5 text-xs font-semibold text-white"
                  >
                    Ubah
                  </button>
                )}
              </div>
              {editingName && (
                <div className="mt-2.5 flex items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={18}
                    className="min-h-[40px] flex-1 rounded-xl border border-white/25 bg-white/10 px-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                  <button
                    type="button"
                    onClick={saveAppName}
                    className="min-h-[40px] rounded-xl bg-white px-4 text-xs font-bold text-[#09090b] hover:bg-zinc-200"
                  >
                    Simpan
                  </button>
                </div>
              )}
            </div>

            {/* Ikon Aplikasi */}
            <div className="px-4 py-3.5">
              <p className="text-sm font-semibold text-white">Ikon Aplikasi</p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {ICON_VARIANTS.map((variant) => {
                  const active = appOptions.iconVariant === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onUpdateAppOptions({ iconVariant: variant.id })}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition-all ${
                        active
                          ? 'border-white/75 bg-white/15'
                          : 'border-white/15 bg-white/[0.04] hover:bg-white/10'
                      }`}
                    >
                      <PadlockLogo size={42} variant={variant.id} animate={false} />
                      <span className="text-[11px] font-semibold text-white whitespace-nowrap">
                        {variant.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mode Penyembunyian */}
            <div className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">Mode Penyembunyian</p>
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="text-xs font-semibold text-zinc-200 underline decoration-white/40 underline-offset-2"
                >
                  Tutorial
                </button>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/15 bg-white/5 p-1">
                {([
                  { id: 'normal', label: 'Mode Normal' },
                  { id: 'device_owner', label: 'Device Owner' },
                ] as { id: HideMode; label: string }[]).map((mode) => {
                  const active = appOptions.hideMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateAppOptions({ hideMode: mode.id })}
                      className={`min-h-[38px] rounded-xl px-2 text-xs font-semibold transition-all whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#09090b] shadow-sm'
                          : 'text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
