// IndexedDB helper for storing and retrieving uploaded PDF files locally
// without hitting localStorage's ~5MB quota limit.

const DB_NAME = 'ids_lab_digital_books_db';
const DB_VERSION = 1;
const STORE_NAME = 'pdf_blobs';

interface StoredPdfRecord {
  id: string;
  fileName: string;
  sizeBytes: number;
  blob: Blob;
  updatedAt: string;
}

function openBooksDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Gagal membuka database buku PDF.'));
  });
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function saveBookPdfBlob(
  bookId: string,
  file: File
): Promise<{ fileName: string; sizeLabel: string }> {
  const db = await openBooksDb();
  const record: StoredPdfRecord = {
    id: bookId,
    fileName: file.name,
    sizeBytes: file.size,
    blob: file,
    updatedAt: new Date().toISOString(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error('Gagal menyimpan file PDF.'));
  });

  db.close();
  return {
    fileName: file.name,
    sizeLabel: formatFileSize(file.size),
  };
}

export async function getBookPdfBlob(bookId: string): Promise<Blob | null> {
  const db = await openBooksDb();
  const record = await new Promise<StoredPdfRecord | undefined>(
    (resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(bookId);
      req.onsuccess = () =>
        resolve(req.result as StoredPdfRecord | undefined);
      req.onerror = () =>
        reject(req.error ?? new Error('Gagal membaca file PDF.'));
    }
  );
  db.close();
  return record?.blob ?? null;
}

export async function deleteBookPdfBlob(bookId: string): Promise<void> {
  try {
    const db = await openBooksDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(bookId);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error('Gagal menghapus file PDF.'));
    });
    db.close();
  } catch {
    // Ignore IndexedDB cleanup failures
  }
}

export function isIndexedDbPdfUrl(pdfUrl?: string): boolean {
  return Boolean(pdfUrl && pdfUrl.startsWith('idb:'));
}

export async function resolveDownloadablePdfUrl(
  pdfUrl: string
): Promise<{ url: string; shouldRevoke: boolean } | null> {
  if (pdfUrl.startsWith('idb:')) {
    const id = pdfUrl.slice(4);
    const blob = await getBookPdfBlob(id);
    if (!blob) return null;
    return {
      url: URL.createObjectURL(blob),
      shouldRevoke: true,
    };
  }
  return {
    url: pdfUrl,
    shouldRevoke: false,
  };
}
