import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ECC_EQUIPMENT_SIMULATIONS,
  ECC_PROTOTYPE_SIMULATIONS,
  EccEquipmentLesson,
  EccEquipmentLink,
  EccEquipmentNode,
  EccPrototypeLesson,
} from '../data/eccEquipmentSimulations';
import {
  ECC_SUPPLEMENTARY_GROUPS,
  ECC_SUPPLEMENTARY_LESSONS,
} from '../data/eccSupplementaryData';

export type EccQuickGuideInitialTab = 'simulations' | 'guides';

interface EccQuickGuideModalProps {
  open: boolean;
  initialTab?: EccQuickGuideInitialTab;
  onClose: () => void;
}

type VisualLessonRef =
  | { kind: 'equipment'; lesson: EccEquipmentLesson }
  | { kind: 'prototype'; lesson: EccPrototypeLesson };

const ALL_VISUAL_LESSONS: VisualLessonRef[] = [
  ...ECC_EQUIPMENT_SIMULATIONS.map((lesson) => ({
    kind: 'equipment' as const,
    lesson,
  })),
  ...ECC_PROTOTYPE_SIMULATIONS.map((lesson) => ({
    kind: 'prototype' as const,
    lesson,
  })),
];

function unitClamp(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function lerpPoint(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number
): { x: number; y: number } {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function nodeCenter(node: Pick<EccEquipmentNode, 'x' | 'y' | 'w' | 'h'>): {
  x: number;
  y: number;
} {
  return { x: node.x + node.w * 0.5, y: node.y + node.h * 0.5 };
}

function materializeEquipmentFrame(
  lesson: EccEquipmentLesson,
  appliedIndex: number
): {
  nodes: Record<string, EccEquipmentNode>;
  links: EccEquipmentLink[];
} {
  const nodes: Record<string, EccEquipmentNode> = {};
  for (const n of lesson.nodes) {
    nodes[n.id] = { ...n };
  }
  const links: EccEquipmentLink[] = lesson.links.map((l) => ({ ...l }));

  const limit = Math.min(appliedIndex, lesson.steps.length - 1);
  for (let i = 0; i <= limit; i++) {
    const step = lesson.steps[i];
    for (const [k, patch] of Object.entries(step.patch ?? {})) {
      if (nodes[k]) {
        nodes[k] = { ...nodes[k], ...patch };
      }
    }
    if (step.link) {
      const targetLink = links.find((l) => l.id === step.link);
      if (targetLink) targetLink.visible = true;
    }
  }
  return { nodes, links };
}

function getToneClasses(tone?: string, kind?: string): string {
  if (kind === 'monitor') {
    return tone === 'green'
      ? 'bg-[#2a544f] border-[#26896d] text-white'
      : 'bg-[#315955] border-[#30534f] text-white';
  }
  if (kind === 'tower') {
    return 'bg-[#334e4a] border-[#223c38] text-white';
  }
  if (kind === 'phone') {
    return 'bg-[#294d45] border-[#1c4036] text-white';
  }
  if (kind === 'panel') {
    return tone === 'muted'
      ? 'bg-slate-100/90 dark:bg-[#1E242D]/90 border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100'
      : 'bg-teal-50/80 dark:bg-[#17262A] border-teal-200 dark:border-teal-500/30 text-slate-800 dark:text-slate-100';
  }
  if (kind === 'status') {
    return tone === 'green'
      ? 'bg-emerald-50 dark:bg-emerald-950/55 border-l-4 border-emerald-600 border-emerald-300 dark:border-emerald-500/40 text-emerald-950 dark:text-emerald-100'
      : 'bg-teal-50/90 dark:bg-[#142429] border-l-4 border-teal-600 border-teal-200 dark:border-teal-500/35 text-slate-800 dark:text-slate-100';
  }
  if (tone === 'green' || tone === 'selected') {
    return 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-500 text-emerald-950 dark:text-emerald-100';
  }
  if (tone === 'blue') {
    return 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-500/40 text-sky-950 dark:text-sky-100';
  }
  if (tone === 'warning') {
    return 'bg-amber-100 dark:bg-amber-950/65 border-amber-400 text-amber-950 dark:text-amber-100';
  }
  if (tone === 'muted') {
    return 'bg-slate-200/85 dark:bg-slate-800/80 border-slate-300 dark:border-white/10 text-slate-600 dark:text-slate-300';
  }
  return 'bg-white dark:bg-[#1E2530] border-slate-300 dark:border-white/20 text-slate-800 dark:text-slate-100';
}

const PROTOTYPE_KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ['SPASI'],
];

const PROTOTYPE_SHEET_DATA = [
  ['Kode', 'Nama', 'Stok', 'Harga'],
  ['A-01', 'Map', '15', '4.000'],
  ['A-02', 'Pulpen', '30', '2.500'],
  ['A-03', 'Buku', '12', '8.000'],
  ['A-04', 'Kertas', '5', '42.000'],
  ['A-05', 'Pensil', '20', '3.000'],
];

const PROTOTYPE_STAGE_COORDS: Record<
  string,
  { x: number; y: number; w: number; h: number }
> = {
  // Home Row Keyboard targets (% of stage)
  'K-A': { x: 18, y: 31, w: 7, h: 12 },
  'K-F': { x: 39, y: 31, w: 7, h: 12 },
  'K-J': { x: 60, y: 31, w: 7, h: 12 },
  'K-SPASI': { x: 30, y: 55, w: 40, h: 11 },
  TYPING: { x: 8, y: 72, w: 84, h: 14 },
  // Rename F2 targets
  'FILE-1': { x: 34, y: 26, w: 60, h: 12 },
  'FILE-NAME': { x: 36, y: 27, w: 28, h: 10 },
  // Sheet Selection B2:D4 targets
  NAME: { x: 14, y: 15, w: 17, h: 9 },
  B2: { x: 27, y: 46, w: 22, h: 10 },
  D4: { x: 72, y: 66, w: 22, h: 10 },
};

function isCellInRange(cellId: string, rangeStr?: string): {
  inRange: boolean;
  isAnchor: boolean;
} {
  if (!rangeStr) return { inRange: false, isAnchor: false };
  const [a, b = a] = rangeStr.split(':');
  const parse = (id: string) => [id.charCodeAt(0), Number(id.slice(1))];
  const [ax, ay] = parse(a);
  const [bx, by] = parse(b);
  const [cx, cy] = parse(cellId);
  return {
    inRange:
      cx >= Math.min(ax, bx) &&
      cx <= Math.max(ax, bx) &&
      cy >= Math.min(ay, by) &&
      cy <= Math.max(ay, by),
    isAnchor: cellId === a,
  };
}

export const EccQuickGuideModal: React.FC<EccQuickGuideModalProps> = ({
  open,
  initialTab = 'simulations',
  onClose,
}) => {
  const [activeTab, setActiveTab] =
    useState<EccQuickGuideInitialTab>(initialTab);

  // Simulation Tab State
  const [selectedVisualId, setSelectedVisualId] = useState<string>(
    ALL_VISUAL_LESSONS[0].lesson.id
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.5>(1);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      return false;
    }
  });

  // Supplementary Guide Tab State
  const [suppGroupFilter, setSuppGroupFilter] = useState<string>('all');
  const [suppSearch, setSuppSearch] = useState('');
  const [selectedSuppId, setSelectedSuppId] = useState<string>(
    ECC_SUPPLEMENTARY_LESSONS[0]?.id ?? ''
  );

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    } else {
      setIsPlaying(false);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const activeVisual = useMemo(
    () =>
      ALL_VISUAL_LESSONS.find((v) => v.lesson.id === selectedVisualId) ??
      ALL_VISUAL_LESSONS[0],
    [selectedVisualId]
  );

  const stepDurationMs = useMemo(() => {
    if (activeVisual.kind === 'equipment') {
      return activeVisual.lesson.steps[stepIndex]?.durationMs ?? 2400;
    }
    return 1800;
  }, [activeVisual, stepIndex]);

  const totalSteps = activeVisual.lesson.steps.length;

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = 0;
      return;
    }

    const tick = (now: number) => {
      if (!lastFrameRef.current) lastFrameRef.current = now;
      const dt = Math.min(100, now - lastFrameRef.current) * playbackSpeed;
      lastFrameRef.current = now;

      setElapsedMs((prevElapsed) => {
        const nextElapsed = prevElapsed + dt;
        const currDuration =
          activeVisual.kind === 'equipment'
            ? activeVisual.lesson.steps[stepIndex]?.durationMs ?? 2400
            : 1800;

        if (nextElapsed >= currDuration) {
          if (stepIndex >= totalSteps - 1) {
            setIsPlaying(false);
            setIsComplete(true);
            return currDuration;
          }
          setStepIndex((s) => Math.min(totalSteps - 1, s + 1));
          return 0;
        }
        return nextElapsed;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPlaying, playbackSpeed, activeVisual, stepIndex, totalSteps]);

  const selectVisualLesson = (id: string) => {
    setIsPlaying(false);
    setSelectedVisualId(id);
    setStepIndex(0);
    setElapsedMs(0);
    setIsComplete(false);
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (isComplete) {
      setStepIndex(0);
      setElapsedMs(0);
      setIsComplete(false);
    }
    setIsPlaying(true);
  };

  const jumpToStep = (nextIdx: number) => {
    setIsPlaying(false);
    const bounded = Math.max(0, Math.min(totalSteps - 1, nextIdx));
    const dur =
      activeVisual.kind === 'equipment'
        ? activeVisual.lesson.steps[bounded]?.durationMs ?? 2400
        : 1800;
    setStepIndex(bounded);
    setElapsedMs(dur);
    setIsComplete(bounded === totalSteps - 1);
  };

  const resetLesson = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setElapsedMs(0);
    setIsComplete(false);
  };

  // Compute progress percentage across all steps
  const overallProgressPct = useMemo(() => {
    if (totalSteps === 0) return 0;
    if (activeVisual.kind === 'equipment') {
      const steps = activeVisual.lesson.steps;
      const totalMs = steps.reduce((acc, s) => acc + s.durationMs, 0) || 1;
      const doneMs = steps
        .slice(0, stepIndex)
        .reduce((acc, s) => acc + s.durationMs, 0);
      return Math.round(unitClamp((doneMs + elapsedMs) / totalMs) * 100);
    }
    const frac = unitClamp(elapsedMs / 1800);
    return Math.round(((stepIndex + frac) / totalSteps) * 100);
  }, [activeVisual, stepIndex, elapsedMs, totalSteps]);

  // Filtered supplementary lessons
  const filteredSuppLessons = useMemo(() => {
    const q = suppSearch.trim().toLowerCase();
    return ECC_SUPPLEMENTARY_LESSONS.filter((item) => {
      if (suppGroupFilter !== 'all' && item.group !== suppGroupFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.objective.toLowerCase().includes(q) ||
        item.practice.toLowerCase().includes(q) ||
        item.steps.some((st) => st.toLowerCase().includes(q))
      );
    });
  }, [suppGroupFilter, suppSearch]);

  const activeSuppLesson = useMemo(() => {
    return (
      filteredSuppLessons.find((l) => l.id === selectedSuppId) ??
      filteredSuppLessons[0] ??
      ECC_SUPPLEMENTARY_LESSONS[0]
    );
  }, [filteredSuppLessons, selectedSuppId]);

  const activeSuppIndex = filteredSuppLessons.findIndex(
    (l) => l.id === activeSuppLesson?.id
  );

  if (!open) return null;

  // Render stage calculations for Equipment or Prototype
  const stepFrac = unitClamp(elapsedMs / (stepDurationMs || 1));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Simulasi Dasar PC & Panduan Cepat Pelengkap"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[94vh] rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131926] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header + Tabs */}
        <div className="px-4 sm:px-6 py-4 bg-slate-900 text-white border-b border-white/10 flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-[#E5B94C]/40 text-[#E5B94C] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-black tracking-[0.16em] uppercase text-[#E5B94C]">
                  PANDUAN VISUAL &amp; MATERI PELENGKAP (ECC 2027)
                </div>
                <h2 className="text-base sm:text-lg font-bold">
                  Simulasi Alat Kantor (16 Animasi) &amp; Panduan Cepat Pelengkap
                </h2>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Referensi bantu belajar cepat untuk siswa Accelerate &amp; VIP — bersifat opsional dan tidak mengubah target tugas atau nilai modul.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panduan cepat"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('simulations');
              }}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                activeTab === 'simulations'
                  ? 'bg-[#E5B94C] text-[#131314] border-[#E5B94C]'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <MonitorPlay className="w-4 h-4" />
              <span>Simulasi Perangkat &amp; Praktik Inti (16)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveTab('guides');
              }}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                activeTab === 'guides'
                  ? 'bg-[#E5B94C] text-[#131314] border-[#E5B94C]'
                  : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>
                Panduan Cepat Windows, File, PDF &amp; MS Office (
                {ECC_SUPPLEMENTARY_LESSONS.length})
              </span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'simulations' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Left Selector */}
              <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1119] p-3 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Pilih Simulasi Interaktif ({ALL_VISUAL_LESSONS.length})
                </div>

                <div className="space-y-1 max-h-[58vh] overflow-y-auto pr-1">
                  <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">
                    01.02 · Perangkat Kantor &amp; Printer (13)
                  </div>
                  {ECC_EQUIPMENT_SIMULATIONS.map((eq) => {
                    const active = selectedVisualId === eq.id;
                    return (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => selectVisualLesson(eq.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer border ${
                          active
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-bold'
                            : 'bg-white dark:bg-[#131926] border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span className="block text-[10px] font-mono opacity-75">
                          {eq.id}
                        </span>
                        <span className="block truncate">{eq.title}</span>
                      </button>
                    );
                  })}

                  <div className="px-2 pt-3 pb-1 text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-[#E5B94C]">
                    Contoh Praktik Inti (3)
                  </div>
                  {ECC_PROTOTYPE_SIMULATIONS.map((pr) => {
                    const active = selectedVisualId === pr.id;
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => selectVisualLesson(pr.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer border ${
                          active
                            ? 'bg-amber-50 dark:bg-[#E5B94C]/15 border-amber-500 dark:border-[#E5B94C] text-amber-950 dark:text-[#E5B94C] font-bold'
                            : 'bg-white dark:bg-[#131926] border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span className="block text-[10px] font-mono opacity-75">
                          {pr.id}
                        </span>
                        <span className="block truncate">{pr.title}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Right Interactive Stage */}
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-teal-700 dark:text-teal-300">
                      {activeVisual.lesson.id}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {activeVisual.lesson.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {activeVisual.kind === 'equipment'
                        ? activeVisual.lesson.objective
                        : activeVisual.lesson.subtitle}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full border border-emerald-300/70 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                    Simulasi Interaktif
                  </span>
                </div>

                {/* 16:9 Stage */}
                {activeVisual.kind === 'equipment' ? (
                  (() => {
                    const eqLesson = activeVisual.lesson;
                    const currStep = eqLesson.steps[stepIndex];
                    const finishedStep = isComplete || stepFrac >= 0.72;
                    const appliedIdx = finishedStep ? stepIndex : stepIndex - 1;
                    const frame = materializeEquipmentFrame(eqLesson, appliedIdx);
                    const targetNode = frame.nodes[currStep.target];
                    const endPt = targetNode
                      ? nodeCenter(targetNode)
                      : { x: 640, y: 360 };
                    const prevStep =
                      stepIndex > 0 ? eqLesson.steps[stepIndex - 1] : null;
                    const originPt =
                      prevStep && frame.nodes[prevStep.target]
                        ? nodeCenter(frame.nodes[prevStep.target])
                        : { x: 55, y: 45 };

                    let destPt = endPt;
                    let showDragTrail = false;
                    let trailSourcePt = originPt;
                    if (!reducedMotion) {
                      if (currStep.action === 'drag' && currStep.source && frame.nodes[currStep.source]) {
                        const fromPt = nodeCenter(frame.nodes[currStep.source]);
                        trailSourcePt = fromPt;
                        destPt =
                          stepFrac < 0.3
                            ? lerpPoint(originPt, fromPt, easeInOutQuad(unitClamp(stepFrac / 0.3)))
                            : lerpPoint(fromPt, endPt, easeInOutQuad(unitClamp((stepFrac - 0.3) / 0.42)));
                        showDragTrail = stepFrac >= 0.3 && stepFrac < 0.72;
                      } else {
                        destPt = lerpPoint(
                          originPt,
                          endPt,
                          easeInOutQuad(unitClamp(stepFrac / 0.55))
                        );
                      }
                    }

                    const showFocus = stepFrac >= 0.55 || reducedMotion || isComplete;
                    const showPulse =
                      !reducedMotion &&
                      ['click', 'drag'].includes(currStep.action) &&
                      stepFrac >= 0.55 &&
                      stepFrac < 0.78;
                    const actionHudLabel =
                      currStep.keys ||
                      ({
                        click: 'Klik',
                        drag: 'Geser / sambungkan',
                        highlight: 'Sorot',
                        key: 'Keyboard',
                      }[currStep.action] ?? currStep.action);

                    const orderedNodes = Object.values(frame.nodes).sort(
                      (a, b) => (a.kind === 'panel' ? -1 : 0) - (b.kind === 'panel' ? -1 : 0)
                    );

                    return (
                      <div
                        className="relative aspect-[16/9] rounded-xl border border-teal-300/70 dark:border-white/15 bg-gradient-to-br from-[#e4f1eb] to-[#f5f9f7] dark:from-[#0E171D] dark:to-[#131C24] overflow-hidden select-none"
                        aria-label={`Simulasi ${eqLesson.title}`}
                      >
                        {/* SVG Connection Links + Active Drag Trail */}
                        <svg
                          viewBox="0 0 1280 720"
                          className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
                        >
                          {frame.links
                            .filter((l) => l.visible)
                            .map((link) => {
                              const sNode = frame.nodes[link.source];
                              const tNode = frame.nodes[link.target];
                              if (!sNode || !tNode) return null;
                              const a = nodeCenter(sNode);
                              const b = nodeCenter(tNode);
                              return (
                                <line
                                  key={link.id}
                                  x1={a.x}
                                  y1={a.y}
                                  x2={b.x}
                                  y2={b.y}
                                  stroke="#2c987b"
                                  strokeWidth={5}
                                  strokeDasharray={link.dashed ? '14 8' : undefined}
                                  strokeLinecap="round"
                                />
                              );
                            })}
                          {showDragTrail && (
                            <line
                              x1={trailSourcePt.x}
                              y1={trailSourcePt.y}
                              x2={destPt.x}
                              y2={destPt.y}
                              stroke="#e4a029"
                              strokeWidth={5}
                              strokeDasharray="10 6"
                              strokeLinecap="round"
                            />
                          )}
                        </svg>

                        {/* Visual Nodes */}
                        {orderedNodes.map((n) => {
                          const isPanel = n.kind === 'panel';
                          return (
                            <div
                              key={n.id}
                              style={{
                                left: `${(n.x / 1280) * 100}%`,
                                top: `${(n.y / 720) * 100}%`,
                                width: `${(n.w / 1280) * 100}%`,
                                height: `${(n.h / 720) * 100}%`,
                              }}
                              className={`absolute rounded-lg border px-2 py-1.5 flex flex-col overflow-hidden transition-colors ${
                                isPanel
                                  ? 'z-0 items-start justify-start text-left'
                                  : n.kind === 'status' || n.kind === 'row'
                                    ? 'z-[3] items-start justify-center text-left px-3'
                                    : 'z-[3] items-center justify-center text-center'
                              } ${getToneClasses(n.tone, n.kind)}`}
                            >
                              {n.kind === 'camera' && (
                                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-teal-800 bg-gradient-to-br from-sky-200 to-teal-900 mb-1 shrink-0" />
                              )}
                              {n.kind === 'port' && (
                                <div
                                  className={`mb-1 shrink-0 border border-teal-700 bg-teal-950 ${
                                    n.shape === 'audio'
                                      ? 'w-5 h-5 rounded-full border-2 border-emerald-400'
                                      : n.shape === 'lan'
                                        ? 'w-9 h-4 rounded-xs'
                                        : 'w-10 h-3.5 rounded-xs'
                                  }`}
                                />
                              )}
                              {n.kind === 'cartridge' && (
                                <div className="flex items-end gap-1 mb-1 shrink-0">
                                  <span className="w-2.5 h-3.5 rounded-xs bg-slate-800" />
                                  <span className="w-2.5 h-3.5 rounded-xs bg-sky-500" />
                                  <span className="w-2.5 h-3.5 rounded-xs bg-pink-500" />
                                  <span className="w-2.5 h-3.5 rounded-xs bg-amber-400" />
                                </div>
                              )}
                              <div className="font-bold text-[9px] sm:text-[11px] md:text-xs leading-tight break-words max-w-full">
                                {n.text}
                              </div>
                              {n.detail && (
                                <div className="text-[8px] sm:text-[10px] opacity-85 leading-tight break-words max-w-full mt-0.5">
                                  {n.detail}
                                </div>
                              )}
                              {n.kind === 'meter' && (
                                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/15 overflow-hidden mt-1.5">
                                  <div
                                    className="h-full bg-emerald-500 transition-all"
                                    style={{
                                      width: `${Math.max(0, Math.min(100, Number(n.value) || 0))}%`,
                                    }}
                                  />
                                </div>
                              )}
                              {n.kind === 'keyboard' && (
                                <div className="grid grid-cols-12 gap-0.5 w-full mt-1 opacity-75">
                                  {Array.from({ length: 24 }).map((_, k) => (
                                    <span
                                      key={k}
                                      className="h-1 sm:h-1.5 rounded-[1px] bg-teal-900/30 dark:bg-white/30"
                                    />
                                  ))}
                                </div>
                              )}
                              {n.kind === 'paper' && n.h > 150 && (
                                <div className="w-full mt-1.5 space-y-1 opacity-60">
                                  <div className="h-1 w-4/5 bg-teal-700/35 rounded" />
                                  <div className="h-1 w-3/5 bg-teal-700/35 rounded" />
                                  <div className="h-1 w-5/6 bg-teal-700/35 rounded" />
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Focus Highlight Box */}
                        {showFocus && targetNode && (
                          <div
                            style={{
                              left: `${(targetNode.x / 1280) * 100}%`,
                              top: `${(targetNode.y / 720) * 100}%`,
                              width: `${(targetNode.w / 1280) * 100}%`,
                              height: `${(targetNode.h / 720) * 100}%`,
                            }}
                            className="absolute z-[7] rounded-lg border-[3px] border-[#e7a12a] bg-[#edaf23]/15 pointer-events-none"
                          />
                        )}

                        {/* Click Pulse Ring */}
                        {showPulse && (
                          <div
                            style={{
                              left: `${(endPt.x / 1280) * 100}%`,
                              top: `${(endPt.y / 720) * 100}%`,
                            }}
                            className="absolute z-[8] w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-amber-500 animate-ping pointer-events-none"
                          />
                        )}

                        {/* Animated Pointer Cursor */}
                        <div
                          style={{
                            left: `${(destPt.x / 1280) * 100}%`,
                            top: `${(destPt.y / 720) * 100}%`,
                          }}
                          className="absolute z-[10] pointer-events-none -translate-x-0.5 -translate-y-0.5"
                        >
                          <svg
                            width="20"
                            height="26"
                            viewBox="0 0 20 26"
                            className="drop-shadow"
                          >
                            <polygon
                              points="0,0 0,22 6,16 10,25 14,23 10,14 18,14"
                              fill="#ffffff"
                              stroke="#14352b"
                              strokeWidth="2"
                            />
                          </svg>
                        </div>

                        {/* Action / Shortcut HUD */}
                        {showFocus && (
                          <div className="absolute bottom-2 right-2 z-[11] px-2.5 py-1 rounded-md bg-[#1b483d] text-white text-[10px] sm:text-xs font-bold shadow">
                            {actionHudLabel}
                          </div>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  (() => {
                    const prLesson = activeVisual.lesson;
                    const currStep = prLesson.steps[stepIndex];
                    const appliedIdx =
                      isComplete || stepFrac >= 0.72 ? stepIndex : stepIndex - 1;
                    let activeKeys: string[] = [];
                    let hintText =
                      'Sentuh F dan J untuk menemukan posisi dasar.';
                    let typedText = '';
                    let fileSelected = false;
                    let fileEditing = false;
                    let fileName = 'undangan-baru.docx';
                    let sheetRange: string | undefined;
                    let nameBoxText = 'A1';

                    for (let i = 0; i <= appliedIdx; i++) {
                      const s = prLesson.steps[i];
                      if (s.action === 'type') {
                        if (s.target === 'TYPING') typedText = s.text ?? '';
                        if (s.target === 'FILE-NAME') fileName = s.text ?? fileName;
                      }
                      if (s.state?.keys) activeKeys = s.state.keys;
                      if (s.state?.hint !== undefined) hintText = s.state.hint;
                      if (s.state?.selected !== undefined)
                        fileSelected = s.state.selected;
                      if (s.state?.editing !== undefined)
                        fileEditing = s.state.editing;
                      if (s.state?.range) sheetRange = s.state.range;
                      if (s.state?.name !== undefined) nameBoxText = s.state.name;
                    }

                    const targetId = currStep.target ?? currStep.to ?? 'K-F';
                    const targetBox =
                      PROTOTYPE_STAGE_COORDS[targetId] ?? {
                        x: 40,
                        y: 40,
                        w: 18,
                        h: 12,
                      };
                    const prevTargetId =
                      stepIndex > 0
                        ? prLesson.steps[stepIndex - 1].target ??
                          prLesson.steps[stepIndex - 1].to
                        : undefined;
                    const startBox =
                      (prevTargetId && PROTOTYPE_STAGE_COORDS[prevTargetId]) || {
                        x: 8,
                        y: 12,
                        w: 10,
                        h: 10,
                      };
                    const startCenter = {
                      x: startBox.x + startBox.w / 2,
                      y: startBox.y + startBox.h / 2,
                    };
                    const endCenter = {
                      x: targetBox.x + targetBox.w / 2,
                      y: targetBox.y + targetBox.h / 2,
                    };
                    const curCenter = reducedMotion
                      ? endCenter
                      : lerpPoint(
                          startCenter,
                          endCenter,
                          easeInOutQuad(unitClamp(stepFrac / 0.55))
                        );
                    const showFocus =
                      stepFrac >= 0.55 || reducedMotion || isComplete;

                    return (
                      <div className="relative aspect-[16/9] rounded-xl border border-teal-300/70 dark:border-white/15 bg-slate-50 dark:bg-[#0E171D] overflow-hidden flex flex-col select-none">
                        <div className="px-3 py-2 bg-teal-100/80 dark:bg-[#15282D] border-b border-teal-200 dark:border-white/10 flex items-center justify-between text-[11px] font-bold text-teal-950 dark:text-teal-200">
                          <span>{prLesson.title}</span>
                          <span className="font-normal opacity-80">
                            {prLesson.subtitle}
                          </span>
                        </div>

                        <div className="flex-1 p-3 flex flex-col justify-between gap-2 min-h-0">
                          {prLesson.asset === 'keyboard' && (
                            <>
                              <div className="bg-slate-200/90 dark:bg-[#1B2430] p-2 rounded-lg space-y-1">
                                {PROTOTYPE_KEY_ROWS.map((r, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="flex justify-center gap-1"
                                  >
                                    {r.map((k) => {
                                      const isHome = 'ASDFJKL;'.includes(k);
                                      const isOn = activeKeys.includes(k);
                                      return (
                                        <span
                                          key={k}
                                          className={`px-1.5 sm:px-2.5 py-1 rounded border text-[9px] sm:text-[11px] font-bold text-center ${
                                            k === 'SPASI' ? 'w-32 sm:w-44' : 'min-w-[22px] sm:min-w-[30px]'
                                          } ${
                                            isOn
                                              ? 'bg-emerald-400 border-emerald-600 text-slate-950'
                                              : isHome
                                                ? 'bg-sky-100 dark:bg-sky-900/50 border-slate-400 dark:border-sky-500/40 text-slate-800 dark:text-sky-100'
                                                : 'bg-white dark:bg-[#131926] border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-200'
                                          }`}
                                        >
                                          {k}
                                        </span>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                              <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#131926] border border-slate-200 dark:border-white/10 font-mono text-xs text-slate-900 dark:text-emerald-300">
                                {typedText || ' '}
                              </div>
                              <div className="text-[11px] text-teal-800 dark:text-teal-300 font-semibold">
                                {hintText}
                              </div>
                            </>
                          )}

                          {prLesson.asset === 'files' && (
                            <div className="flex-1 grid grid-cols-12 gap-2 min-h-0 text-[11px]">
                              <div className="col-span-4 rounded-lg bg-teal-100/70 dark:bg-[#15282D] p-2.5 font-bold text-teal-950 dark:text-teal-200 space-y-1">
                                <div>Dokumen</div>
                                <div className="pl-2 font-normal opacity-80">› Admin</div>
                                <div className="pl-2 font-normal opacity-80">› Surat</div>
                                <div className="pl-2 font-normal opacity-80">› Arsip</div>
                              </div>
                              <div className="col-span-8 rounded-lg bg-white dark:bg-[#131926] border border-slate-200 dark:border-white/10 overflow-hidden">
                                <div className="grid grid-cols-12 px-2.5 py-1.5 bg-slate-100 dark:bg-white/5 font-bold text-slate-600 dark:text-slate-300">
                                  <span className="col-span-6">Nama file</span>
                                  <span className="col-span-4">Jenis</span>
                                  <span className="col-span-2">Ukuran</span>
                                </div>
                                <div
                                  className={`grid grid-cols-12 px-2.5 py-2 border-t border-slate-200/70 dark:border-white/10 ${
                                    fileSelected
                                      ? 'bg-emerald-100 dark:bg-emerald-950/50 ring-2 ring-inset ring-emerald-500'
                                      : ''
                                  }`}
                                >
                                  <span
                                    className={`col-span-6 font-mono truncate ${
                                      fileEditing
                                        ? 'ring-2 ring-teal-500 bg-white dark:bg-[#0D1119] px-1'
                                        : ''
                                    }`}
                                  >
                                    {fileName}
                                  </span>
                                  <span className="col-span-4">Dokumen</span>
                                  <span className="col-span-2">24 KB</span>
                                </div>
                                <div className="grid grid-cols-12 px-2.5 py-2 border-t border-slate-200/70 dark:border-white/10 opacity-75">
                                  <span className="col-span-6 font-mono truncate">
                                    daftar-hadir.xlsx
                                  </span>
                                  <span className="col-span-4">Spreadsheet</span>
                                  <span className="col-span-2">16 KB</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {prLesson.asset === 'sheet' && (
                            <div className="flex-1 flex flex-col gap-1.5 text-[11px]">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-600 dark:text-slate-300">
                                  Alamat
                                </span>
                                <span className="w-20 px-2 py-1 rounded bg-white dark:bg-[#131926] border border-slate-300 dark:border-white/20 font-mono font-bold text-center">
                                  {nameBoxText}
                                </span>
                                <span className="flex-1 px-2 py-1 rounded bg-white dark:bg-[#131926] border border-slate-300 dark:border-white/15 text-slate-500 dark:text-slate-400">
                                  Area kerja lembar data
                                </span>
                              </div>
                              <table className="w-full border-collapse bg-white dark:bg-[#131926] text-[10px] sm:text-[11px]">
                                <thead>
                                  <tr className="bg-teal-100/70 dark:bg-white/10 font-bold">
                                    <th className="border border-slate-300 dark:border-white/15 w-8 py-1">
                                      #
                                    </th>
                                    {['A', 'B', 'C', 'D'].map((col) => (
                                      <th
                                        key={col}
                                        className="border border-slate-300 dark:border-white/15 py-1"
                                      >
                                        {col}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {PROTOTYPE_SHEET_DATA.map((row, rIdx) => (
                                    <tr key={rIdx}>
                                      <th className="border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 py-0.5">
                                        {rIdx + 1}
                                      </th>
                                      {row.map((val, cIdx) => {
                                        const cid = `${String.fromCharCode(65 + cIdx)}${rIdx + 1}`;
                                        const sel = isCellInRange(cid, sheetRange);
                                        return (
                                          <td
                                            key={cid}
                                            className={`border border-slate-300 dark:border-white/15 px-1.5 py-0.5 ${
                                              rIdx === 0 ? 'font-bold' : ''
                                            } ${
                                              sel.inRange
                                                ? 'bg-emerald-200/80 dark:bg-emerald-900/60'
                                                : ''
                                            } ${
                                              sel.isAnchor
                                                ? 'ring-2 ring-inset ring-emerald-600'
                                                : ''
                                            }`}
                                          >
                                            {val}
                                          </td>
                                        );
                                      })}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                        {showFocus && (
                          <div
                            style={{
                              left: `${targetBox.x}%`,
                              top: `${targetBox.y}%`,
                              width: `${targetBox.w}%`,
                              height: `${targetBox.h}%`,
                            }}
                            className="absolute z-[6] rounded border-[3px] border-[#e7a12a] bg-[#edaf23]/15 pointer-events-none"
                          />
                        )}

                        <div
                          style={{
                            left: `${curCenter.x}%`,
                            top: `${curCenter.y}%`,
                          }}
                          className="absolute z-[9] pointer-events-none"
                        >
                          <svg width="18" height="24" viewBox="0 0 20 26">
                            <polygon
                              points="0,0 0,22 6,16 10,25 14,23 10,14 18,14"
                              fill="#ffffff"
                              stroke="#14352b"
                              strokeWidth="2"
                            />
                          </svg>
                        </div>

                        {currStep.keys && showFocus && (
                          <div className="absolute bottom-2 right-2 z-[10] px-2.5 py-1 rounded-md bg-[#173f3e] text-white text-[11px] font-bold">
                            {currStep.keys}
                          </div>
                        )}
                      </div>
                    );
                  })()
                )}

                {/* Caption Banner */}
                <div className="rounded-xl bg-teal-50/85 dark:bg-[#0D1A1F] border-l-4 border-teal-600 px-4 py-3 space-y-1">
                  <div className="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">
                    {isComplete
                      ? `SELESAI · ${totalSteps} LANGKAH`
                      : `LANGKAH ${stepIndex + 1} / ${totalSteps}`}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white">
                    {activeVisual.lesson.steps[stepIndex]?.caption}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-teal-600 dark:bg-[#E5B94C] transition-all"
                    style={{ width: `${overallProgressPct}%` }}
                  />
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={stepIndex <= 0}
                    onClick={() => jumpToStep(stepIndex - 1)}
                    aria-label="Langkah sebelumnya"
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="h-9 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Jeda</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>{isComplete ? 'Putar Ulang' : 'Putar'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={stepIndex >= totalSteps - 1}
                    onClick={() => jumpToStep(stepIndex + 1)}
                    aria-label="Langkah berikutnya"
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={resetLesson}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Ulangi</span>
                  </button>

                  <div className="ml-auto flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                    <label className="inline-flex items-center gap-1.5">
                      <span>Kecepatan</span>
                      <select
                        value={playbackSpeed}
                        onChange={(e) =>
                          setPlaybackSpeed(
                            Number(e.target.value) as 0.75 | 1 | 1.5
                          )
                        }
                        className="h-8 px-2 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1119] text-xs font-semibold"
                      >
                        <option value={0.75}>0,75×</option>
                        <option value={1}>1×</option>
                        <option value={1.5}>1,5×</option>
                      </select>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reducedMotion}
                        onChange={(e) => setReducedMotion(e.target.checked)}
                        className="accent-teal-600"
                      />
                      <span>Kurangi gerakan</span>
                    </label>
                  </div>
                </div>

                {/* Praktik Siswa Card */}
                <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1119] p-3.5 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Praktik Siswa
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeVisual.lesson.practice}
                  </p>
                  <p className="text-[10.5px] text-slate-400 dark:text-slate-500 pt-1">
                    Ilustrasi generatif edukatif (Windows 10 / Office acuan istilah) · Tidak mengontrol perangkat nyata.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* TAB 2: PANDUAN CEPAT MATERI PELENGKAP (165 TOPIK) */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Left Search & Filter */}
              <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1119] p-3 space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={suppSearch}
                    onChange={(e) => setSuppSearch(e.target.value)}
                    placeholder="Cari topik, shortcut, PDF, Word, PowerPoint..."
                    className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <select
                  aria-label="Filter kelompok materi pelengkap"
                  value={suppGroupFilter}
                  onChange={(e) => setSuppGroupFilter(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] text-xs font-semibold text-slate-800 dark:text-white"
                >
                  <option value="all">
                    Semua Kelompok Pelengkap ({ECC_SUPPLEMENTARY_LESSONS.length} Topik)
                  </option>
                  {ECC_SUPPLEMENTARY_GROUPS.map((g) => {
                    const count = ECC_SUPPLEMENTARY_LESSONS.filter(
                      (l) => l.group === g.id
                    ).length;
                    return (
                      <option key={g.id} value={g.id}>
                        {g.id} · {g.title} ({count})
                      </option>
                    );
                  })}
                </select>

                <div className="space-y-1 max-h-[52vh] overflow-y-auto pr-1">
                  {filteredSuppLessons.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      Tidak ada topik pelengkap yang cocok.
                    </div>
                  ) : (
                    filteredSuppLessons.map((item) => {
                      const active = activeSuppLesson?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedSuppId(item.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-50 dark:bg-[#E5B94C]/15 border-amber-500 dark:border-[#E5B94C] text-amber-950 dark:text-[#E5B94C] font-bold'
                              : 'bg-white dark:bg-[#131926] border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <span className="block text-[10px] font-mono opacity-75">
                            {item.id} · {item.module}
                          </span>
                          <span className="block truncate">{item.title}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Right Quick-Guide Card */}
              <div className="lg:col-span-7">
                {activeSuppLesson && (
                  <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1A1E26] p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
                      <div>
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-[#B45309] dark:text-[#E5B94C] text-[10px] font-mono font-bold">
                          {activeSuppLesson.id} · {activeSuppLesson.module}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                          {activeSuppLesson.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          <strong>Tujuan:</strong> {activeSuppLesson.objective}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-200/70 dark:border-sky-500/25 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2">
                      <div className="text-[11px] font-black uppercase tracking-wider text-sky-800 dark:text-sky-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Urutan Langkah Praktik Cepat</span>
                      </div>
                      <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeSuppLesson.steps.map((st, idx) => (
                          <li key={idx}>{st}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 space-y-1">
                      <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        Target Latihan Siswa
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                        {activeSuppLesson.practice}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        disabled={activeSuppIndex <= 0}
                        onClick={() => {
                          if (activeSuppIndex > 0) {
                            setSelectedSuppId(
                              filteredSuppLessons[activeSuppIndex - 1].id
                            );
                          }
                        }}
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Sebelumnya</span>
                      </button>
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {activeSuppIndex + 1} / {filteredSuppLessons.length}
                      </span>
                      <button
                        type="button"
                        disabled={
                          activeSuppIndex < 0 ||
                          activeSuppIndex >= filteredSuppLessons.length - 1
                        }
                        onClick={() => {
                          if (
                            activeSuppIndex >= 0 &&
                            activeSuppIndex < filteredSuppLessons.length - 1
                          ) {
                            setSelectedSuppId(
                              filteredSuppLessons[activeSuppIndex + 1].id
                            );
                          }
                        }}
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <span>Berikutnya</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EccQuickGuideModal;
