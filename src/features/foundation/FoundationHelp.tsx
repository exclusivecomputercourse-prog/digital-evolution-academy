import React, { useEffect, useId, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Eye,
  HelpCircle,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getFoundationSessionGuide } from './sessionGuides';
import { FoundationHelpMode } from './types';
import { useFoundationSpeech, useHelpPreference } from './useHelpPreference';

interface FoundationHelpProps {
  sessionCode: string;
  studentScopeKey: string;
  defaultOpen?: boolean;
  compact?: boolean;
  onStartDirectPractice?: () => void;
}

const MODE_OPTIONS: {
  id: FoundationHelpMode;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'pandu', label: 'Pandu saya', shortDesc: 'Langkah berurutan' },
  { id: 'contoh', label: 'Lihat contoh', shortDesc: 'Contoh hasil mini' },
  { id: 'langsung', label: 'Langsung praktik', shortDesc: 'Ringkas & cepat' },
];

export const FoundationHelp: React.FC<FoundationHelpProps> = ({
  sessionCode,
  studentScopeKey,
  defaultOpen = true,
  compact = false,
  onStartDirectPractice,
}) => {
  const guide = getFoundationSessionGuide(sessionCode);
  const { preference, storageWarning, updatePreference } =
    useHelpPreference(studentScopeKey);
  const { supported: speechSupported, isSpeaking, speak, stop } =
    useFoundationSpeech();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showGlossary, setShowGlossary] = useState(false);
  const contentId = useId();
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    stop();
  }, [sessionCode, studentScopeKey, preference.mode, preference.depth, stop]);

  if (!guide) return null;

  const isFundamental = preference.depth === 'fundamental';
  const speechScript = [
    `Panduan ${guide.code}.`,
    `Tujuanmu: ${guide.goalOneSentence}`,
    `Langkah pertama: ${guide.firstAction}`,
    ...guide.fundamentalSteps,
  ].join(' ');

  return (
    <div
      className="rounded-2xl border border-slate-200/80 dark:border-white/[0.1] bg-slate-50/85 dark:bg-[#131314] p-3.5 sm:p-4 space-y-3"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && isOpen && compact) {
          e.stopPropagation();
          setIsOpen(false);
          stop();
          toggleBtnRef.current?.focus();
        }
      }}
    >
      {/* Bar Atas: Tujuan 1 kalimat + Toggle Buka/Tutup + Environment Pill */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-[#C81E1E] dark:text-[#E5B94C] font-bold">
              <Compass className="w-3 h-3" />
              <span>Bantuan Belajar {guide.code}</span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-neutral-300 font-medium">
              {guide.environmentLabel}
            </span>
            {preference.mentorSuggestedMode && (
              <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/35 border border-sky-200/80 dark:border-sky-500/30 text-sky-700 dark:text-sky-300 font-medium">
                Saran mentor:{' '}
                {
                  MODE_OPTIONS.find((m) => m.id === preference.mentorSuggestedMode)
                    ?.label
                }
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-white leading-snug">
            {guide.goalOneSentence}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {speechSupported && (
            <button
              type="button"
              onClick={() => (isSpeaking ? stop() : speak(speechScript))}
              aria-pressed={isSpeaking}
              className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] inline-flex items-center gap-1 cursor-pointer"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>Hentikan suara</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <span>Dengarkan penjelasan</span>
                </>
              )}
            </button>
          )}

          <button
            ref={toggleBtnRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls={contentId}
            onClick={() => {
              const next = !isOpen;
              setIsOpen(next);
              if (!next) stop();
            }}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-[11px] font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{isOpen ? 'Lipat Bantuan' : 'Buka Bantuan'}</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div id={contentId} className="space-y-3 pt-1">
          {storageWarning && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300">
              {storageWarning}
            </p>
          )}

          {/* Pemilih 3 Mode Bantuan & Kedalaman Bahasa (Tidak Mengunci & Tidak Menghapus Progres) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Pilih mode bantuan belajar"
            >
              {MODE_OPTIONS.map((opt) => {
                const active = preference.mode === opt.id;
                const Icon =
                  opt.id === 'pandu'
                    ? Compass
                    : opt.id === 'contoh'
                      ? Eye
                      : Zap;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      updatePreference((p) => ({ ...p, mode: opt.id }));
                      if (opt.id === 'langsung' && onStartDirectPractice) {
                        onStartDirectPractice();
                      }
                    }}
                    className={`h-8 px-3 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/15 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={isFundamental}
                onClick={() =>
                  updatePreference((p) => ({ ...p, depth: 'fundamental' }))
                }
                className={`h-7 px-2.5 rounded-lg text-[11px] font-medium border cursor-pointer ${
                  isFundamental
                    ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-400/70 text-emerald-800 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                Jelaskan lebih sederhana
              </button>
              <button
                type="button"
                aria-pressed={!isFundamental}
                onClick={() =>
                  updatePreference((p) => ({ ...p, depth: 'standard' }))
                }
                className={`h-7 px-2.5 rounded-lg text-[11px] font-medium border cursor-pointer ${
                  !isFundamental
                    ? 'bg-amber-50 dark:bg-amber-950/35 border-amber-400/70 text-amber-800 dark:text-[#E5B94C]'
                    : 'bg-white dark:bg-[#1E1F20] border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                Pelajari lebih lanjut
              </button>
            </div>
          </div>

          {guide.bridgeFromPrevious && preference.mode !== 'langsung' && (
            <div className="rounded-xl border border-sky-200/80 dark:border-sky-500/25 bg-sky-50/70 dark:bg-sky-950/25 px-3 py-2 text-[11px] text-sky-900 dark:text-sky-200 leading-relaxed">
              <strong>Nyambung dari materi sebelumnya:</strong>{' '}
              {guide.bridgeFromPrevious}
            </div>
          )}

          {/* Mode: Pandu Saya */}
          {preference.mode === 'pandu' && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-[#1E293B] dark:text-white">
                Tindakan Pertamamu: {guide.firstAction}
              </p>
              <ol className="space-y-1.5 list-decimal list-inside text-xs text-slate-700 dark:text-neutral-200 leading-relaxed">
                {guide.fundamentalSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
              {!isFundamental && guide.standardNotes.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-white/[0.06] space-y-1">
                  <p className="text-[11px] font-bold text-[#B45309] dark:text-[#E5B94C]">
                    Pendalaman Tambahan (Standard):
                  </p>
                  {guide.standardNotes.map((n, idx) => (
                    <p
                      key={idx}
                      className="text-[11px] text-slate-600 dark:text-neutral-300 leading-relaxed"
                    >
                      {n}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Mode: Lihat Contoh */}
          {preference.mode === 'contoh' && (
            <div className="rounded-xl border border-amber-200/80 dark:border-[#E5B94C]/30 bg-amber-50/75 dark:bg-amber-950/20 p-3.5 space-y-2">
              <p className="text-xs font-bold text-amber-900 dark:text-[#E5B94C] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{guide.exampleTitle}</span>
              </p>
              <p className="text-xs text-[#1E293B] dark:text-neutral-200 leading-relaxed">
                {guide.exampleBody}
              </p>
              {!isFundamental && guide.standardNotes.length > 0 && (
                <p className="text-[11px] text-slate-600 dark:text-neutral-300 pt-1 border-t border-amber-200/60 dark:border-white/[0.06]">
                  <strong>Ringkasan Teknis:</strong> {guide.standardNotes[0]}
                </p>
              )}
            </div>
          )}

          {/* Mode: Langsung Praktik */}
          {preference.mode === 'langsung' && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-700 dark:text-neutral-200">
                <strong>Ringkas:</strong> {guide.firstAction}
              </span>
              {guide.targetAppUrl && (
                <a
                  href={guide.targetAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-7 px-2.5 rounded-lg bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>{guide.targetAppLabel ?? 'Buka Workspace'}</span>
                </a>
              )}
            </div>
          )}

          {/* Istilah Penting + Karakter & Informatika Ringkas */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-neutral-400">
              <span>
                <strong className="text-slate-700 dark:text-neutral-200">
                  Karakter:
                </strong>{' '}
                {guide.characterNote}
              </span>
            </div>

            {guide.glossary && guide.glossary.length > 0 && (
              <button
                type="button"
                aria-expanded={showGlossary}
                onClick={() => setShowGlossary((s) => !s)}
                className="text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3 h-3" />
                <span>
                  {showGlossary ? 'Tutup Arti Istilah' : `Arti Istilah (${guide.glossary.length})`}
                </span>
              </button>
            )}
          </div>

          {showGlossary && guide.glossary && (
            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E1F20] p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {guide.glossary.map((item) => (
                <div key={item.term}>
                  <span className="font-bold text-[#1E293B] dark:text-white">
                    {item.term}:
                  </span>{' '}
                  <span className="text-slate-600 dark:text-neutral-300">
                    {item.meaning}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
