import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Hand,
  HelpCircle,
  Keyboard,
  MousePointerClick,
  Sparkles,
  X,
} from 'lucide-react';

interface BeginnerMouseKeyboardModalProps {
  onClose: () => void;
}

export const BeginnerMouseKeyboardModal: React.FC<
  BeginnerMouseKeyboardModalProps
> = ({ onClose }) => {
  const [leftClickDone, setLeftClickDone] = useState(false);
  const [doubleClickDone, setDoubleClickDone] = useState(false);
  const [rightClickDone, setRightClickDone] = useState(false);
  const [scrollDone, setScrollDone] = useState(false);
  const [typedWord, setTypedWord] = useState('');
  const [enterPressed, setEnterPressed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const mouseDoneCount =
    (leftClickDone ? 1 : 0) +
    (doubleClickDone ? 1 : 0) +
    (rightClickDone ? 1 : 0) +
    (scrollDone ? 1 : 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="beginner-intro-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#1E1F20]/95 backdrop-blur-md px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <Hand className="w-5 h-5" />
            </span>
            <div>
              <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/35 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                Opsional · Tanpa Timer &amp; Tanpa Penilaian Skor
              </span>
              <h2
                id="beginner-intro-title"
                className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug"
              >
                Baru Memakai Komputer? Pengenalan Mouse &amp; Keyboard (2–3 Menit)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengenalan komputer"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:text-neutral-500 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* 1. Latihan Mouse & Keyboard Pointer-Safe */}
          <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#131314] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
                <MousePointerClick className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>1. Cara Memakai Mouse / Trackpad (Bisa Juga via Enter / Spasi)</span>
              </h3>
              <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                {mouseDoneCount}/4 Dicoba
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
              Gerakkan mouse dengan santai di atas alas agar panah kecil (<strong>kursor</strong>) menunjuk ke tombol. Jari telunjuk kanan di tombol kiri mouse, jari tengah di tombol kanan.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLeftClickDone(true)}
                className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  leftClickDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15 text-[#1E293B] dark:text-white'
                }`}
              >
                <span>
                  <strong className="block">Klik Kiri (1x) · Pilih Tombol</strong>
                  <span className="text-[11px] opacity-80">Klik sekali untuk memilih menu</span>
                </span>
                {leftClickDone && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              </button>

              <button
                type="button"
                onDoubleClick={() => setDoubleClickDone(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDoubleClickDone(true);
                  }
                }}
                className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  doubleClickDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15 text-[#1E293B] dark:text-white'
                }`}
              >
                <span>
                  <strong className="block">Klik Ganda (2x cepat) · Buka Folder</strong>
                  <span className="text-[11px] opacity-80">Klik kiri 2x cepat (atau tekan Enter)</span>
                </span>
                {doubleClickDone && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              </button>

              <button
                type="button"
                onContextMenu={(e) => {
                  e.preventDefault();
                  setRightClickDone(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setRightClickDone(true);
                  }
                }}
                className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  rightClickDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15 text-[#1E293B] dark:text-white'
                }`}
              >
                <span>
                  <strong className="block">Klik Kanan (1x) · Menu Pilihan</strong>
                  <span className="text-[11px] opacity-80">Klik tombol kanan mouse (atau Enter)</span>
                </span>
                {rightClickDone && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              </button>

              <div
                tabIndex={0}
                onWheel={() => setScrollDone(true)}
                onClick={() => setScrollDone(true)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
                    setScrollDone(true);
                  }
                }}
                className={`p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  scrollDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/15 text-[#1E293B] dark:text-white'
                }`}
              >
                <span>
                  <strong className="block">Scroll · Naik Turun Halaman</strong>
                  <span className="text-[11px] opacity-80">Putar roda mouse atau tekan panah di sini</span>
                </span>
                {scrollDone && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              </div>
            </div>
          </section>

          {/* 2. Mengenal Keyboard Dasar */}
          <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/75 dark:bg-[#131314] p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#1E293B] dark:text-white flex items-center gap-1.5">
              <Keyboard className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>2. Tombol Keyboard Penting yang Sering Dipakai</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-neutral-300">
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-2.5">
                <strong className="text-[#1E293B] dark:text-white font-mono">Spasi (Spacebar)</strong>: Memberi jarak antar kata (ditekan ibu jari).
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-2.5">
                <strong className="text-[#1E293B] dark:text-white font-mono">Backspace (←)</strong>: Menghapus 1 huruf yang salah di sebelah kiri.
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-2.5">
                <strong className="text-[#1E293B] dark:text-white font-mono">Enter (↵)</strong>: Pindah baris baru atau menyetujui pilihan.
              </div>
              <div className="rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 p-2.5">
                <strong className="text-[#1E293B] dark:text-white font-mono">Shift + Huruf</strong>: Mengetik huruf BESAR di awal nama atau simbol di atas angka.
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="beginner-typing-sandbox"
                className="block text-xs font-semibold text-[#1E293B] dark:text-white"
              >
                Coba ketik namamu di bawah lalu tekan Enter (gunakan Backspace jika ingin menghapus):
              </label>
              <input
                id="beginner-typing-sandbox"
                type="text"
                value={typedWord}
                onChange={(e) => setTypedWord(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && typedWord.trim()) {
                    setEnterPressed(true);
                  }
                }}
                placeholder="Klik di sini dan ketik namamu..."
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs text-[#1E293B] dark:text-white"
              />
              {enterPressed && typedWord.trim() && (
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Hebat, {typedWord.trim()}! Kamu sudah siap memulai latihan Level 0.</span>
                </p>
              )}
            </div>
          </section>

          {/* 3. Postur & Kebiasaan Baik */}
          <div className="rounded-xl border border-amber-200/80 dark:border-[#E5B94C]/30 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 text-xs text-[#1E293B] dark:text-neutral-200 leading-relaxed">
            <strong>Postur Aman &amp; Nyaman:</strong> Duduk tegak santai dengan jarak mata ±50 cm dari monitor, pergelangan tangan rileks (tidak ditekuk keras), serta tangan bersih sebelum menyentuh keyboard dan mouse lab.
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer"
            >
              Mengerti &amp; Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface BeginnerIntroBannerProps {
  onOpenModal: () => void;
}

export const BeginnerIntroTriggerBanner: React.FC<BeginnerIntroBannerProps> = ({
  onOpenModal,
}) => (
  <div className="rounded-2xl border border-sky-200/90 dark:border-sky-500/30 bg-sky-50/80 dark:bg-sky-950/25 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div className="flex items-start gap-3">
      <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#1E1F20] border border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
        <HelpCircle className="w-4 h-4" />
      </span>
      <div className="space-y-0.5 text-xs">
        <p className="font-bold text-[#1E293B] dark:text-white">
          Baru memakai komputer? Mulai dari Pengenalan Mouse &amp; Keyboard
        </p>
        <p className="text-slate-600 dark:text-neutral-300 leading-relaxed">
          Bisa dibuka kapan saja sebelum latihan mengetik (tanpa timer &amp; tidak memengaruhi skor). Kamu akan mencoba klik kiri, klik ganda, scroll, dan tombol Spasi/Enter.
        </p>
      </div>
    </div>
    <button
      type="button"
      onClick={onOpenModal}
      className="h-9 px-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
    >
      Coba Klik &amp; Keyboard (2–3 mnt)
    </button>
  </div>
);
