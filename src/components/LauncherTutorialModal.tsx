import { useState } from 'react';
import { Check, Copy, Shield, Smartphone, X } from 'lucide-react';

interface LauncherTutorialModalProps {
  open: boolean;
  onClose: () => void;
}

const ADB_COMMAND =
  'adb shell dpm set-device-owner id.privatvn.app/.security.PrivatDeviceAdminReceiver';

const LAUNCHER_GUIDES = [
  {
    brand: 'Samsung (One UI)',
    steps: 'Layar Utama → Tekan lama area kosong → Pengaturan → Sembunyikan aplikasi di layar Utama & Aplikasi → Pilih aplikasi.',
  },
  {
    brand: 'Xiaomi / Poco (HyperOS / MIUI)',
    steps: 'Keamanan → Kunci Aplikasi → Tab Aplikasi Tersembunyi → Aktifkan toggle untuk aplikasi yang diinginkan.',
  },
  {
    brand: 'Oppo / Realme (ColorOS)',
    steps: 'Pengaturan → Privasi → Sembunyikan Aplikasi → Atur kode akses → Aktifkan aplikasi.',
  },
  {
    brand: 'Vivo (Funtouch OS)',
    steps: 'Pengaturan → Keamanan → Privasi & enkripsi aplikasi → Penyembunyian aplikasi.',
  },
];

export function LauncherTutorialModal({ open, onClose }: LauncherTutorialModalProps) {
  const [tab, setTab] = useState<'normal' | 'device_owner'>('normal');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(ADB_COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="absolute inset-0 z-40 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-5"
      onClick={onClose}
    >
      <div
        className="animate-screen-in flex max-h-[86%] w-full max-w-[420px] flex-col rounded-[28px] border border-white/15 bg-[#121318] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3">
          <h2 className="text-base font-bold text-white">Panduan Penyembunyian</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-white/5 p-1">
          <button
            type="button"
            onClick={() => setTab('normal')}
            className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-all ${
              tab === 'normal' ? 'bg-white text-[#09090b]' : 'text-zinc-300 hover:bg-white/10'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mode Normal</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('device_owner')}
            className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-all ${
              tab === 'device_owner'
                ? 'bg-white text-[#09090b]'
                : 'text-zinc-300 hover:bg-white/10'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Device Owner</span>
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto aqua-scroll pr-1 text-xs leading-relaxed text-zinc-300">
          {tab === 'normal' ? (
            <>
              <p>
                Tanpa Root atau Device Owner, Android tidak mengizinkan aplikasi pihak ketiga menghapus ikon aplikasi lain dari launcher secara paksa. Di <strong className="text-white">Mode Normal</strong>, aplikasi disimpan di brankas PRIVAT VN, lalu Anda menyembunyikan ikonnya manual:
              </p>
              <div className="space-y-2.5">
                {LAUNCHER_GUIDES.map((guide) => (
                  <div
                    key={guide.brand}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"
                  >
                    <p className="font-bold text-white">{guide.brand}</p>
                    <p className="mt-1 text-zinc-400">{guide.steps}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <p>
                Untuk penyembunyian sistem nyata memakai{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white">
                  DevicePolicyManager.setApplicationHidden()
                </code>
                , jadikan PRIVAT VN sebagai Device Owner lewat ADB (dilakukan saat belum ada akun Google terpasang di perangkat):
              </p>

              <div className="rounded-2xl border border-white/15 bg-black/60 p-3">
                <div className="flex items-center justify-between gap-2 pb-1.5">
                  <span className="font-mono text-[10.5px] font-semibold text-zinc-400">
                    Perintah ADB
                  </span>
                  <button
                    type="button"
                    onClick={copyCommand}
                    className="flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10.5px] font-semibold text-white hover:bg-white/20"
                  >
                    {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copied ? 'Disalin' : 'Salin'}</span>
                  </button>
                </div>
                <code className="block break-all font-mono text-[11px] leading-relaxed text-zinc-100">
                  {ADB_COMMAND}
                </code>
              </div>

              <div className="rounded-2xl border border-amber-300/30 bg-amber-500/10 p-3 text-amber-100">
                <p className="font-bold">Catatan Penting</p>
                <p className="mt-1 text-amber-100/85">
                  Saat kembali membuka aplikasi dari dalam brankas, PRIVAT VN akan memanggil{' '}
                  <code className="font-mono text-[10.5px]">setApplicationHidden(admin, pkg, false)</code>{' '}
                  terlebih dulu sebelum menjalankan <code className="font-mono text-[10.5px]">launchIntent</code>.
                </p>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 min-h-[46px] w-full rounded-2xl bg-white text-sm font-bold text-[#09090b] transition-colors hover:bg-zinc-200"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
