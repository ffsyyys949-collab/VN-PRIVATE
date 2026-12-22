import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  Search,
} from 'lucide-react';
import { KOTLIN_CORE_FILES, KotlinProjectFile } from '../data/kotlinProjectFiles';
import { KOTLIN_UI_FILES } from '../data/kotlinUiFiles';

const ALL_FILES: KotlinProjectFile[] = [...KOTLIN_CORE_FILES, ...KOTLIN_UI_FILES];

export function KotlinCodeViewer() {
  const [selectedPath, setSelectedPath] = useState(
    'app/src/main/java/id/privatvn/app/ui/navigation/VaultNavHost.kt'
  );
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);
  const [zipping, setZipping] = useState(false);

  const selectedFile = useMemo(
    () => ALL_FILES.find((f) => f.path === selectedPath) ?? ALL_FILES[0],
    [selectedPath]
  );

  const groupedFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? ALL_FILES.filter(
          (f) =>
            f.path.toLowerCase().includes(q) ||
            f.description.toLowerCase().includes(q)
        )
      : ALL_FILES;

    const groups = new Map<string, KotlinProjectFile[]>();
    filtered.forEach((file) => {
      const existing = groups.get(file.group) ?? [];
      existing.push(file);
      groups.set(file.group, existing);
    });
    return Array.from(groups.entries());
  }, [query]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSingle = () => {
    const filename = selectedFile.path.split('/').pop() ?? 'file.txt';
    const blob = new Blob([selectedFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const zip = new JSZip();
      ALL_FILES.forEach((file) => {
        zip.file(file.path, file.content);
      });
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'PRIVATVN-Android-Kotlin-Compose.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipping(false);
    }
  };

  const lines = selectedFile.content.split('\n');

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[28px] border border-white/15 bg-[#09090b]/95 shadow-[0_24px_64px_rgba(0,0,0,0.75)] backdrop-blur-xl lg:flex-row">
      {/* File tree sidebar */}
      <aside className="flex max-h-[260px] w-full shrink-0 flex-col border-b border-white/10 bg-[#0f1014] lg:max-h-none lg:w-[310px] lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-white">Proyek Android Kotlin</h2>
            <p className="text-[11px] text-zinc-400 tabular-nums">
              {ALL_FILES.length} file bebas KSP/Room
            </p>
          </div>
          <button
            type="button"
            disabled={zipping}
            onClick={handleDownloadZip}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-[#09090b] transition-transform hover:bg-zinc-200 active:scale-95 disabled:opacity-60 whitespace-nowrap"
          >
            <FolderArchive className="h-3.5 w-3.5" />
            <span>{zipping ? 'Membuat...' : 'Unduh ZIP'}</span>
          </button>
        </div>

        <div className="border-b border-white/10 px-3 py-2.5">
          <div className="flex h-9 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3">
            <Search className="h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari file Kotlin / XML..."
              className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto aqua-scroll p-3">
          {groupedFiles.map(([group, files]) => (
            <div key={group}>
              <p className="px-2 pb-1.5 text-[11px] font-semibold tracking-wide text-zinc-500">
                {group}
              </p>
              <div className="space-y-1">
                {files.map((file) => {
                  const active = file.path === selectedFile.path;
                  const shortName = file.path.split('/').pop() ?? file.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'text-zinc-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <FileCode2 className="h-4 w-4 shrink-0 text-zinc-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold">{shortName}</p>
                        <p className="truncate text-[10.5px] text-zinc-500">
                          {file.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Code viewport */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#050507]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-semibold text-white">
              {selectedFile.path}
            </p>
            <p className="truncate text-[11px] text-zinc-400">
              {selectedFile.description}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="glass-button flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Disalin' : 'Salin'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSingle}
              className="glass-button flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>File</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto aqua-scroll p-4">
          <table className="w-full border-collapse font-mono text-[12px] leading-[1.6]">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-white/[0.04]">
                  <td className="w-10 select-none pr-4 text-right align-top tabular-nums text-zinc-600">
                    {idx + 1}
                  </td>
                  <td className="whitespace-pre text-zinc-200">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
