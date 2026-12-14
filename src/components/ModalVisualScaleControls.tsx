import React, { useEffect, useState } from 'react';

const SCALE_STORAGE_KEY = 'ids_lab_l01_modal_scale_idx_v1';
const SCALE_STEPS_PX = [13.5, 14.5, 16, 18, 20] as const;
const DEFAULT_INDEX = 2; // 16px (100%)

function loadScaleIndex(): number {
  try {
    const raw = window.localStorage.getItem(SCALE_STORAGE_KEY);
    if (raw !== null) {
      const idx = Number(raw);
      if (Number.isInteger(idx) && idx >= 0 && idx < SCALE_STEPS_PX.length) {
        return idx;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_INDEX;
}

/**
 * Shared A (Besar) / a (Agak Kecil) visual scaling control for Level 0–1 task modals.
 * Scales root rem font-size while modal is mounted so Tailwind typography and
 * spacing adjust proportionally without breaking SVG/pointer coordinates.
 */
export const ModalVisualScaleControls: React.FC = () => {
  const [scaleIndex, setScaleIndex] = useState<number>(loadScaleIndex);

  const fontPx = SCALE_STEPS_PX[scaleIndex] ?? 16;
  const pct = Math.round((fontPx / 16) * 100);

  useEffect(() => {
    try {
      window.localStorage.setItem(SCALE_STORAGE_KEY, String(scaleIndex));
    } catch {
      // Ignore storage errors
    }
    const root = document.documentElement;
    if (scaleIndex === DEFAULT_INDEX) {
      root.style.fontSize = '';
    } else {
      root.style.fontSize = `${fontPx}px`;
    }
  }, [scaleIndex, fontPx]);

  useEffect(() => {
    return () => {
      document.documentElement.style.fontSize = '';
    };
  }, []);

  const canShrink = scaleIndex > 0;
  const canGrow = scaleIndex < SCALE_STEPS_PX.length - 1;

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#131314] p-0.5 shrink-0"
      role="group"
      aria-label="Atur ukuran tampilan modul"
    >
      <button
        type="button"
        disabled={!canShrink}
        onClick={() => setScaleIndex((prev) => Math.max(0, prev - 1))}
        title="Perkecil tampilan teks (A agak kecil)"
        aria-label="Perkecil tampilan"
        className={`h-7 px-2 rounded-md text-xs font-bold leading-none transition-colors ${
          canShrink
            ? 'text-slate-600 dark:text-neutral-300 hover:bg-white dark:hover:bg-[#1E1F20] cursor-pointer'
            : 'text-slate-300 dark:text-neutral-600 cursor-not-allowed'
        }`}
      >
        A<span className="text-[10px]">-</span>
      </button>

      <button
        type="button"
        onClick={() => setScaleIndex(DEFAULT_INDEX)}
        title="Kembalikan ukuran normal (100%)"
        className="h-7 px-1.5 text-[10px] font-mono font-semibold tabular-nums text-slate-500 dark:text-neutral-400 hover:text-[#C81E1E] dark:hover:text-[#E5B94C] cursor-pointer"
      >
        {pct}%
      </button>

      <button
        type="button"
        disabled={!canGrow}
        onClick={() =>
          setScaleIndex((prev) =>
            Math.min(SCALE_STEPS_PX.length - 1, prev + 1)
          )
        }
        title="Perbesar tampilan teks (A besar)"
        aria-label="Perbesar tampilan"
        className={`h-7 px-2 rounded-md text-sm font-extrabold leading-none transition-colors ${
          canGrow
            ? 'text-[#C81E1E] dark:text-[#E5B94C] hover:bg-white dark:hover:bg-[#1E1F20] cursor-pointer'
            : 'text-slate-300 dark:text-neutral-600 cursor-not-allowed'
        }`}
      >
        A<span className="text-[11px]">+</span>
      </button>
    </div>
  );
};
