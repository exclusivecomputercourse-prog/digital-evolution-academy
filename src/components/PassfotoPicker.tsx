import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ExternalLink,
  HardDrive,
  Link2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  compressPassfoto,
  extractGoogleDriveFileId,
  getGoogleDriveImageUrls,
} from '../utils/imageUtils';

interface PassfotoPickerProps {
  photoDataUrl?: string;
  onChange: (nextPhotoUrl: string | undefined) => void;
}

export const PassfotoPicker: React.FC<PassfotoPickerProps> = ({
  photoDataUrl,
  onChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Google Drive modal state
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [driveInput, setDriveInput] = useState('');
  const [driveTriedFallback, setDriveTriedFallback] = useState(false);
  const [driveLoadStatus, setDriveLoadStatus] = useState<
    'idle' | 'loading' | 'ready' | 'error'
  >('idle');

  const driveFileId = useMemo(
    () => extractGoogleDriveFileId(driveInput),
    [driveInput]
  );

  const driveUrls = useMemo(
    () => (driveFileId ? getGoogleDriveImageUrls(driveFileId) : null),
    [driveFileId]
  );

  const activeDrivePreviewUrl = driveUrls
    ? driveTriedFallback
      ? driveUrls.fallback
      : driveUrls.primary
    : null;

  useEffect(() => {
    setDriveTriedFallback(false);
    if (driveFileId) {
      setDriveLoadStatus('loading');
    } else {
      setDriveLoadStatus('idle');
    }
  }, [driveFileId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Ukuran foto maksimal 5 MB.');
      return;
    }

    setPhotoError(null);
    try {
      const compressed = await compressPassfoto(file);
      onChange(compressed);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Gagal memproses passfoto.'
      );
    }
  };

  const handleClearPhoto = () => {
    onChange(undefined);
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleOpenDriveModal = () => {
    setDriveInput('');
    setDriveTriedFallback(false);
    setDriveLoadStatus('idle');
    setDriveModalOpen(true);
  };

  const handleConfirmDrivePhoto = () => {
    if (!activeDrivePreviewUrl || driveLoadStatus === 'error') return;
    setPhotoError(null);
    onChange(activeDrivePreviewUrl);
    setDriveModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-slate-600 dark:text-neutral-300">
        Passfoto Siswa (3×4){' '}
        <span className="text-[#C81E1E] dark:text-[#EF5350]">*</span>{' '}
        <span className="font-normal text-[11px] text-slate-400 dark:text-neutral-500">
          (Untuk KTS/KTM)
        </span>
      </label>

      <div className="w-full max-w-[230px] aspect-[3/4] rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#131314] overflow-hidden flex flex-col items-center justify-center relative">
        {photoDataUrl ? (
          <img
            src={photoDataUrl}
            alt="Preview passfoto siswa"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-4 text-center">
            <Camera className="w-7 h-7 text-slate-400 dark:text-neutral-500" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-slate-500 dark:text-neutral-400">
                Unggah Passfoto
              </p>
              <p className="text-[11px] text-slate-400 dark:text-neutral-600">
                JPG / PNG · Rasio 3×4
              </p>
            </div>
            <div className="w-full space-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-8 px-3 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-neutral-200 hover:border-slate-300 dark:hover:border-white/25 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>Dari Perangkat</span>
              </button>
              <button
                type="button"
                onClick={handleOpenDriveModal}
                className="w-full h-8 px-3 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:border-[#C81E1E]/40 dark:hover:border-[#E5B94C]/40 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <HardDrive className="w-3 h-3" />
                <span>Dari Google Drive</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center gap-2 max-w-[230px]">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 h-9 px-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{photoDataUrl ? 'Perangkat' : 'Pilih File'}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenDriveModal}
          className="flex-1 h-9 px-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-[#C81E1E] dark:text-[#E5B94C] hover:bg-slate-50 dark:hover:bg-white/[0.04] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <HardDrive className="w-3.5 h-3.5" />
          <span>Dari Drive</span>
        </button>

        {photoDataUrl && (
          <button
            type="button"
            onClick={handleClearPhoto}
            aria-label="Hapus passfoto"
            title="Hapus passfoto"
            className="h-9 w-9 shrink-0 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 hover:text-[#C81E1E] dark:hover:text-[#EF5350] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {photoError && (
        <p className="text-xs text-[#C81E1E] dark:text-[#FCA5A5]">
          {photoError}
        </p>
      )}

      {/* Modal Ambil Foto dari Google Drive */}
      {driveModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-photo-modal-title"
        >
          <div className="w-full max-w-[460px] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] p-6 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
                  <HardDrive className="w-4 h-4" />
                </span>
                <div>
                  <h2
                    id="drive-photo-modal-title"
                    className="text-base font-bold text-[#1E293B] dark:text-white"
                  >
                    Ambil Foto dari Google Drive
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Tempel tautan berbagi file foto dari Google Drive Anda.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDriveModalOpen(false)}
                aria-label="Tutup pop-up Google Drive"
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] p-3.5 space-y-2 text-xs text-slate-600 dark:text-neutral-300">
              <p>
                1. Buka Google Drive dan pilih file foto siswa, lalu klik{' '}
                <strong>Bagikan (Share)</strong> → ubah akses menjadi{' '}
                <strong>&ldquo;Siapa saja yang memiliki link&rdquo;</strong>.
              </p>
              <p>2. Salin tautan Drive dan tempel di kolom bawah.</p>
              <a
                href="https://drive.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline pt-0.5"
              >
                <span>Buka Google Drive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="drive-photo-url"
                className="block text-xs font-semibold text-slate-600 dark:text-neutral-300"
              >
                Link File Google Drive
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="drive-photo-url"
                  type="url"
                  autoFocus
                  value={driveInput}
                  onChange={(e) => setDriveInput(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
              {driveInput.trim() && !driveFileId && (
                <p className="text-xs text-[#C81E1E] dark:text-[#FCA5A5]">
                  Format tautan Google Drive belum valid. Pastikan berisi{' '}
                  <code>/file/d/...</code> atau <code>?id=...</code>.
                </p>
              )}
            </div>

            {activeDrivePreviewUrl && (
              <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]">
                <div className="w-16 h-20 rounded-lg overflow-hidden bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 shrink-0 flex items-center justify-center">
                  <img
                    src={activeDrivePreviewUrl}
                    alt="Preview foto Google Drive"
                    referrerPolicy="no-referrer"
                    onLoad={() => setDriveLoadStatus('ready')}
                    onError={() => {
                      if (!driveTriedFallback) {
                        setDriveTriedFallback(true);
                      } else {
                        setDriveLoadStatus('error');
                      }
                    }}
                    className={`w-full h-full object-cover ${
                      driveLoadStatus === 'error' ? 'hidden' : ''
                    }`}
                  />
                  {driveLoadStatus === 'error' && (
                    <span className="text-[10px] text-center px-1 text-slate-400">
                      Gagal muat
                    </span>
                  )}
                </div>

                <div className="min-w-0 text-xs space-y-1">
                  {driveLoadStatus === 'loading' && (
                    <p className="text-slate-500 dark:text-neutral-400">
                      Memuat pratinjau foto dari Google Drive...
                    </p>
                  )}
                  {driveLoadStatus === 'ready' && (
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Foto Google Drive siap digunakan.
                    </p>
                  )}
                  {driveLoadStatus === 'error' && (
                    <p className="text-[#C81E1E] dark:text-[#FCA5A5]">
                      Foto tidak dapat diakses. Pastikan file berizin &ldquo;Siapa saja yang memiliki link&rdquo; dan berformat gambar.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDriveModalOpen(false)}
                className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!activeDrivePreviewUrl || driveLoadStatus === 'error'}
                onClick={handleConfirmDrivePhoto}
                className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Gunakan Foto Ini</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
