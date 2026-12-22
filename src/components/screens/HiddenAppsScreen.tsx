import { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Unlock,
  X,
} from 'lucide-react';
import { AppItem } from '../../types/vault';
import { AndroidAppIcon } from '../AndroidAppIcon';

interface HiddenAppsScreenProps {
  hiddenApps: AppItem[];
  onBack: () => void;
  onOpenApp: (app: AppItem) => void;
  onOpenAll: () => void;
  onUnhideApp: (packageName: string) => void;
  onOpenAddApps: () => void;
}

export function HiddenAppsScreen({
  hiddenApps,
  onBack,
  onOpenApp,
  onOpenAll,
  onUnhideApp,
  onOpenAddApps,
}: HiddenAppsScreenProps) {
  const [query, setQuery] = useState('');
  const [selectedForMenu, setSelectedForMenu] = useState<AppItem | null>(null);
  const [copiedPkg, setCopiedPkg] = useState(false);
  const longPressTimer = useRef<number | null>(null);
  const longPressTriggered = useRef(false);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return hiddenApps;
    return hiddenApps.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q)
    );
  }, [hiddenApps, query]);

  const startLongPress = (app: AppItem) => {
    longPressTriggered.current = false;
    longPressTimer.current = window.setTimeout(() => {
      longPressTriggered.current = true;
      setSelectedForMenu(app);
    }, 520);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current !== null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleTileClick = (app: AppItem) => {
    if (longPressTriggered.current) {
      longPressTriggered.current = false;
      return;
    }
    onOpenApp(app);
  };

  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col px-5 pb-7 pt-5">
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
          Aplikasi Tersembunyi
        </h1>

        <button
          type="button"
          onClick={onOpenAddApps}
          aria-label="Tambah aplikasi"
          className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <Plus className="h-5 w-5" strokeWidth={2.3} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="glass-surface mt-5 flex h-12 items-center gap-3 rounded-2xl px-4">
        <Search className="h-[18px] w-[18px] shrink-0 text-white/80" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari aplikasi..."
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

      {/* Subtle hint */}
      <p className="mt-3 text-center text-xs font-medium text-zinc-400">
        Ketuk untuk membuka · Tekan lama untuk opsi keluarkan
      </p>

      {/* 3-Column Grid */}
      <div className="mt-4 flex-1 overflow-y-auto aqua-scroll pb-4">
        {filteredApps.length === 0 ? (
          <div className="glass-surface mt-6 flex flex-col items-center justify-center rounded-[26px] px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/35 bg-white/15">
              <Eye className="h-6 w-6 text-white/90" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white">
              {query
                ? 'Aplikasi tidak ditemukan'
                : 'Belum ada aplikasi disembunyikan'}
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              {query
                ? 'Coba kata kunci atau nama paket lain.'
                : 'Tambahkan aplikasi dari daftar perangkat Anda.'}
            </p>
            {!query && (
              <button
                type="button"
                onClick={onOpenAddApps}
                className="glass-button mt-5 min-h-[44px] rounded-2xl px-5 py-2.5 text-sm font-semibold text-white"
              >
                Tambah Aplikasi
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {filteredApps.map((app) => (
              <button
                key={app.packageName}
                type="button"
                onClick={() => handleTileClick(app)}
                onPointerDown={() => startLongPress(app)}
                onPointerUp={cancelLongPress}
                onPointerLeave={cancelLongPress}
                onPointerCancel={cancelLongPress}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setSelectedForMenu(app);
                }}
                className="glass-surface group flex min-h-[112px] flex-col items-center justify-center gap-2.5 rounded-[22px] p-3 text-center transition-transform duration-150 hover:bg-white/15 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <AndroidAppIcon
                  app={app}
                  size={54}
                  className="transition-transform duration-200 group-hover:scale-105"
                />
                <span className="w-full truncate text-xs font-semibold text-white">
                  {app.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Sticky Action */}
      <button
        type="button"
        disabled={hiddenApps.length === 0}
        onClick={onOpenAll}
        className="mt-2 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[22px] bg-white px-5 text-[15px] font-bold text-[#09090b] shadow-[0_10px_28px_rgba(0,0,0,0.48)] transition-transform hover:bg-zinc-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <Unlock className="h-[18px] w-[18px]" strokeWidth={2.2} />
        <span>Buka Semua</span>
      </button>

      {/* Long-Press Context Bottom Sheet */}
      {selectedForMenu && (
        <div
          className="absolute inset-0 z-30 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm"
          onClick={() => setSelectedForMenu(null)}
        >
          <div
            className="animate-screen-in w-full rounded-[28px] border border-white/15 bg-[#121318] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25" />
            <div className="flex items-center gap-3.5 pb-4">
              <AndroidAppIcon app={selectedForMenu} size={48} />
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-white">
                  {selectedForMenu.name}
                </h2>
                <p className="truncate font-mono text-[11px] text-zinc-400">
                  {selectedForMenu.packageName}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => {
                  const target = selectedForMenu;
                  setSelectedForMenu(null);
                  onOpenApp(target);
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-white text-sm font-bold text-[#09090b] transition-colors hover:bg-zinc-200"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Buka Aplikasi</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const cmd = `adb shell pm disable-user --user 0 ${selectedForMenu.packageName}`;
                  try {
                    await navigator.clipboard.writeText(cmd);
                    setCopiedPkg(true);
                    window.setTimeout(() => setCopiedPkg(false), 1800);
                  } catch {
                    setCopiedPkg(false);
                  }
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-emerald-300/35 bg-emerald-500/15 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-500/25"
              >
                {copiedPkg ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedPkg ? 'Perintah ADB Hide Disalin' : 'Salin Perintah ADB Hide'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const pkg = selectedForMenu.packageName;
                  setSelectedForMenu(null);
                  onUnhideApp(pkg);
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/35 bg-amber-500/15 text-sm font-semibold text-amber-100 transition-colors hover:bg-amber-500/25"
              >
                <Eye className="h-4 w-4" />
                <span>Keluarkan dari persembunyian</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedForMenu(null)}
                className="min-h-[44px] w-full rounded-2xl text-sm font-medium text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
