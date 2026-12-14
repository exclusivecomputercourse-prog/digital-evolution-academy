/**
 * Compresses and center-crops an uploaded image into a 3:4 portrait JPEG data URL.
 */
export function compressPassfoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const targetW = 300;
        const targetH = 400;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }

        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function compressImageProportionally(
  fileOrBlob: File | Blob,
  maxWidth: number,
  maxHeight: number,
  quality: number,
  errorLabel: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Gagal membaca ${errorLabel}.`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        reject(new Error(`Format ${errorLabel} tidak valid.`));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxWidth / Math.max(1, img.width),
          maxHeight / Math.max(1, img.height)
        );
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

/**
 * Compresses a pasted/uploaded screenshot capture proportionally (max width 1280px)
 * so it uploads fast to Google Drive and remains light inside browser storage.
 */
export function compressTaskCapture(fileOrBlob: File | Blob): Promise<string> {
  return compressImageProportionally(
    fileOrBlob,
    1280,
    960,
    0.8,
    'gambar capture'
  );
}

/**
 * Compresses an uploaded bank transfer receipt proportionally so it remains readable
 * while staying compact enough for Cloud Firestore synchronization.
 */
export function compressTransferProof(
  fileOrBlob: File | Blob
): Promise<string> {
  return compressImageProportionally(
    fileOrBlob,
    960,
    960,
    0.78,
    'bukti transfer'
  );
}

/**
 * Extracts a Google Drive file ID from common Drive sharing/view URLs or a raw file ID.
 */
export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const pathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (pathMatch?.[1]) return pathMatch[1];

  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryMatch?.[1]) return queryMatch[1];

  if (/^[a-zA-Z0-9_-]{18,}$/.test(trimmed) && !trimmed.includes('http')) {
    return trimmed;
  }

  return null;
}

export function getGoogleDriveImageUrls(fileId: string): {
  primary: string;
  fallback: string;
} {
  return {
    primary: `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w600`,
    fallback: `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}`,
  };
}
