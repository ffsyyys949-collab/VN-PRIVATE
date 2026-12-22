import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  Download,
  Image as ImageIcon,
  Play,
  Plus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  formatBytes,
  MediaVaultItem,
} from '../../utils/mediaVaultDb';

interface MediaVaultScreenProps {
  items: MediaVaultItem[];
  onBack: () => void;
  onAddFiles: (files: FileList) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
  onRestoreItem: (item: MediaVaultItem) => Promise<void>;
}

type MediaFilter = 'all' | 'photo' | 'video';

export function MediaVaultScreen({
  items,
  onBack,
  onAddFiles,
  onDeleteItem,
  onRestoreItem,
}: MediaVaultScreenProps) {
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Build stable object URLs for thumbnails and active viewer
  const urls = useMemo(() => {
    const map = new Map<string, string>();
    items.forEach((item) => {
      map.set(item.id, URL.createObjectURL(item.blob));
    });
    return map;
  }, [items]);

  useEffect(() => {
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [urls]);

  const filtered = useMemo(() => {
    if (filter === 'photo') return items.filter((i) => i.kind === 'photo');
    if (filter === 'video') return items.filter((i) => i.kind === 'video');
    return items;
  }, [items, filter]);

  const photoCount = items.filter((i) => i.kind === 'photo').length;
  const videoCount = items.filter((i) => i.kind === 'video').length;
  const activeItem = activeId ? items.find((i) => i.id === activeId) ?? null : null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setBusy(true);
    setNotice(null);
    try {
      await onAddFiles(files);
      setNotice(`${files.length} file diamankan ke brankas.`);
    } catch {
      setNotice('Gagal menambahkan file. Coba lagi.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="animate-screen-in relative z-10 flex h-full w-full flex-col px-5 pb-7 pt-5">
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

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
          Foto &amp; Video
        </h1>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Tambah Foto atau Video"
          className="glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          <Plus className="h-5 w-5" strokeWidth={2.3} />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="glass-surface mt-4 grid grid-cols-3 gap-1 rounded-2xl p-1">
        {(
          [
            { id: 'all', label: `Semua (${items.length})` },
            { id: 'photo', label: `Foto (${photoCount})` },
            { id: 'video', label: `Video (${videoCount})` },
          ] as { id: MediaFilter; label: string }[]
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-xl px-1.5 text-xs font-bold transition-all whitespace-nowrap tabular-nums ${
                active
                  ? 'bg-white text-[#09090b] shadow-sm'
                  : 'text-zinc-300 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2 text-xs text-zinc-200">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="text-zinc-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 3-Column Media Grid */}
      <div className="mt-3 flex-1 overflow-y-auto aqua-scroll pb-4">
        {filtered.length === 0 ? (
          <div className="glass-surface mt-6 flex flex-col items-center justify-center rounded-[26px] px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/10">
              {filter === 'video' ? (
                <Video className="h-6 w-6 text-white" />
              ) : (
                <ImageIcon className="h-6 w-6 text-white" />
              )}
            </div>
            <p className="mt-4 text-sm font-semibold text-white">
              Belum ada media tersembunyi
            </p>
            <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-zinc-400">
              Di Android, file disimpan di memori privat aplikasi sehingga tidak muncul di Galeri.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {filtered.map((item) => {
              const url = urls.get(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-white/15 bg-[#121318] transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  {item.kind === 'photo' && url ? (
                    <img
                      src={url}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : url ? (
                    <>
                      <video
                        src={url}
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover opacity-80"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-black/65 text-white">
                          <Play className="h-4 w-4 fill-white" />
                        </span>
                      </span>
                    </>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Sticky Add Button */}
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="mt-2 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[22px] bg-white px-5 text-[15px] font-bold text-[#09090b] shadow-[0_10px_28px_rgba(0,0,0,0.48)] transition-transform hover:bg-zinc-200 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        <Plus className="h-5 w-5" strokeWidth={2.5} />
        <span>{busy ? 'Menyimpan...' : 'Tambah Foto / Video'}</span>
      </button>

      {/* Full-Screen Media Viewer Overlay */}
      {activeItem && (
        <div className="absolute inset-0 z-30 flex flex-col bg-[#050507]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              aria-label="Tutup tampilan media"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{activeItem.name}</p>
              <p className="text-[11px] text-zinc-400">
                {activeItem.kind === 'video' ? 'Video' : 'Foto'} · {formatBytes(activeItem.sizeBytes)}
              </p>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-hidden p-3">
            {activeItem.kind === 'video' ? (
              <video
                src={urls.get(activeItem.id)}
                controls
                autoPlay
                playsInline
                className="max-h-full max-w-full rounded-xl"
              />
            ) : (
              <img
                src={urls.get(activeItem.id)}
                alt={activeItem.name}
                className="max-h-full max-w-full rounded-xl object-contain"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-white/10 px-5 py-4">
            <button
              type="button"
              onClick={async () => {
                const target = activeItem;
                setActiveId(null);
                await onRestoreItem(target);
                setNotice(`${target.name} dikembalikan.`);
              }}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-white text-xs font-bold text-[#09090b] hover:bg-zinc-200"
            >
              <Download className="h-4 w-4" />
              <span>Kembalikan</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const target = activeItem;
                setActiveId(null);
                await onDeleteItem(target.id);
                setNotice(`${target.name} dihapus permanen.`);
              }}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-rose-300/35 bg-rose-500/15 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
            >
              <Trash2 className="h-4 w-4" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
