export interface MediaVaultItem {
  id: string;
  name: string;
  mimeType: string;
  kind: 'photo' | 'video';
  sizeBytes: number;
  addedAt: number;
  blob: Blob;
}

const DB_NAME = 'privat_vn_media_vault_v1';
const STORE_NAME = 'media_items';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka brankas media'));
  });
}

export async function listMediaItems(): Promise<MediaVaultItem[]> {
  try {
    const db = await openDb();
    return await new Promise<MediaVaultItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as MediaVaultItem[]).sort(
          (a, b) => b.addedAt - a.addedAt
        );
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveMediaFiles(files: FileList | File[]): Promise<MediaVaultItem[]> {
  const arr = Array.from(files).filter(
    (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
  );
  if (arr.length === 0) return [];

  const created: MediaVaultItem[] = arr.map((file) => ({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name: file.name || (file.type.startsWith('video/') ? 'video.mp4' : 'foto.jpg'),
    mimeType: file.type,
    kind: file.type.startsWith('video/') ? 'video' : 'photo',
    sizeBytes: file.size,
    addedAt: Date.now(),
    blob: file,
  }));

  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    created.forEach((item) => store.put(item));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return created;
}

export async function removeMediaItem(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
