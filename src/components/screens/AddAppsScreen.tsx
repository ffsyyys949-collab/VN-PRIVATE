import { useMemo, useState } from 'react';
import { BookOpen, Check, ChevronLeft, Search, X } from 'lucide-react';
import { AppItem, HideMode } from '../../types/vault';
import { AndroidAppIcon } from '../AndroidAppIcon';

interface AddAppsScreenProps {
  installedApps: AppItem[];
  hiddenPackages: string[];
  hideMode: HideMode;
  onBack: () => void;
  onConfirmAdd: (packageNames: string[]) => void;
  onOpenTutorial: () => void;
}

export function AddAppsScreen({
  installedApps,
  hiddenPackages,
  hideMode,
  onBack,
  onConfirmAdd,
  onOpenTutorial,
}: AddAppsScreenProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const availableApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return installedApps.filter((app) => {
      const notHidden = !hiddenPackages.includes(app.packageName);
      if (!notHidden) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q)
      );
    });
  }, [installedApps, hiddenPackages, query]);

  const toggleSelect = (pkg: string) => {
    setSelected((prev) =>
      prev.includes(pkg) ? prev.filter((item) => item !== pkg) : [...prev, pkg]
    );
  };

  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col px-5 pb-7 pt-5">
      {/* Top App Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.2} />
        </button>

        <h1 className="truncate text-lg font-bold tracking-tight text-white">
          Tambah Aplikasi
        </h1>

        <button
          type="button"
          onClick={onOpenTutorial}
          aria-label="Panduan menyembunyikan ikon"
          title="Tutorial Launcher"
          className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <BookOpen className="h-[18px] w-[18px]" strokeWidth={2.1} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="glass-surface mt-5 flex h-12 items-center gap-3 rounded-2xl px-4">
        <Search className="h-[18px] w-[18px] shrink-0 text-white/80" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau package..."
          className="w-full bg-transparent text-sm font-medium text-white placeholder:text-zinc-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Hapus pencarian"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Auto Total-Hide Status Banner */}
      <button
        type="button"
        onClick={onOpenTutorial}
        className={`mt-3 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
          hideMode === 'device_owner'
            ? 'border-emerald-300/35 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/20'
            : 'border-amber-300/35 bg-amber-500/10 text-amber-100 hover:bg-amber-500/15'
        }`}
      >
        <span>
          {hideMode === 'device_owner'
            ? 'Otomatis Sembunyi Total: aplikasi langsung hilang dari beranda'
            : 'Mode Brankas: aktifkan Device Owner / Root agar hilang total dari beranda'}
        </span>
        <span className="shrink-0 font-semibold underline decoration-white/60 underline-offset-2">
          Panduan
        </span>
      </button>

      {/* Installed Apps List */}
      <div className="mt-3 flex-1 overflow-y-auto aqua-scroll pr-0.5 pb-4">
        <div className="flex flex-col gap-2.5">
          {availableApps.length === 0 ? (
            <div className="glass-surface mt-6 rounded-[24px] px-6 py-10 text-center">
              <p className="text-sm font-semibold text-white">
                {query
                  ? 'Tidak ada aplikasi cocok'
                  : 'Semua aplikasi sudah ada di brankas'}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {query
                  ? 'Coba cari dengan nama lain.'
                  : 'Keluarkan aplikasi dari Hidden Apps untuk menambahkannya ulang.'}
              </p>
            </div>
          ) : (
            availableApps.map((app) => {
              const checked = selected.includes(app.packageName);
              return (
                <button
                  key={app.packageName}
                  type="button"
                  onClick={() => toggleSelect(app.packageName)}
                  className={`flex min-h-[68px] w-full items-center gap-3.5 rounded-[20px] border px-3.5 py-2.5 text-left transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                    checked
                      ? 'border-white/55 bg-white/[0.14] backdrop-blur-md'
                      : 'glass-surface hover:bg-white/10'
                  }`}
                >
                  <AndroidAppIcon app={app} size={46} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-white">
                      {app.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-zinc-400">
                      {app.packageName}
                    </p>
                  </div>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      checked
                        ? 'border-white bg-white text-[#09090b]'
                        : 'border-white/40 bg-white/5 text-transparent'
                    }`}
                  >
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Sticky CTA */}
      <button
        type="button"
        disabled={selected.length === 0}
        onClick={() => onConfirmAdd(selected)}
        className="mt-2 flex min-h-[54px] w-full items-center justify-center rounded-[22px] bg-white px-5 text-[15px] font-bold text-[#09090b] shadow-[0_10px_28px_rgba(0,0,0,0.48)] transition-transform hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <span className="tabular-nums">Tambah ({selected.length})</span>
      </button>
    </div>
  );
}
