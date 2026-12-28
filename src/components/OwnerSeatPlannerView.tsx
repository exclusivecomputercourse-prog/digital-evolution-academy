import React, { useEffect, useMemo, useState } from 'react';
import {
  Armchair,
  CheckCircle2,
  GripVertical,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Save,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { BATCH_TIME_MAP } from '../data/mockData';
import { ApplicantRecord, BatchNumber, StudentRecord } from '../types/lms';
import {
  applicantToSeatOccupant,
  BatchSeatDraftCommit,
  buildInitialSeatMap,
  computeAgeFromBirthDate,
  computeDraftChanges,
  FLOORPLAN_BATCHES,
  isVipSeatCandidate,
  LAB_FLOORPLAN_PCS,
  reconcileSeatMapWithData,
  resolveSeatTrackTheme,
  SeatMapByBatch,
  SeatOccupant,
  studentToSeatOccupant,
} from '../utils/seatPlanner';

interface OwnerSeatPlannerViewProps {
  students: StudentRecord[];
  applicants: ApplicantRecord[];
  onCommitSeatPlan: (commit: BatchSeatDraftCommit) => void;
}

type PageFilterMode = 'all' | 'open';

type DragPayload =
  | { source: 'pool'; applicantId: string }
  | { source: 'unseated-student'; studentId: string }
  | { source: 'seat'; batch: BatchNumber; pc: number }
  | { source: 'vip-add'; batch: BatchNumber; pc: number; occupantId: string };

function collectVipBatchesForOccupant(
  map: SeatMapByBatch,
  occupantId: string
): BatchNumber[] {
  const found: BatchNumber[] = [];
  for (const b of FLOORPLAN_BATCHES) {
    const seats = map[b] ?? {};
    for (const occ of Object.values(seats)) {
      if (occ?.id === occupantId) {
        found.push(b);
        break;
      }
    }
  }
  return found;
}

function syncVipBatchesMetadata(
  map: SeatMapByBatch,
  occupantId: string,
  primaryBatch?: BatchNumber
) {
  const batches = collectVipBatchesForOccupant(map, occupantId);
  const resolvedPrimary =
    primaryBatch && batches.includes(primaryBatch) ? primaryBatch : batches[0];
  const ordered = resolvedPrimary
    ? [resolvedPrimary, ...batches.filter((b) => b !== resolvedPrimary)]
    : batches;
  for (const b of batches) {
    for (const [pcStr, occ] of Object.entries(map[b] ?? {})) {
      if (occ?.id === occupantId) {
        const isPrimarySlot = b === resolvedPrimary;
        map[b][Number(pcStr)] = {
          ...occ,
          isVipLock: !isPrimarySlot,
          lockFromBatch: isPrimarySlot ? undefined : resolvedPrimary,
          vipBatches: ordered.length > 1 ? ordered : undefined,
        };
      }
    }
  }
}

export const OwnerSeatPlannerView: React.FC<OwnerSeatPlannerViewProps> = ({
  students,
  applicants,
  onCommitSeatPlan,
}) => {
  const [seatMap, setSeatMap] = useState<SeatMapByBatch>(() =>
    buildInitialSeatMap(students)
  );
  const [explicitUnseatedIds, setExplicitUnseatedIds] = useState<Set<string>>(
    () => new Set()
  );
  const [applicantQuery, setApplicantQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<PageFilterMode>('all');
  const [selectedDragItem, setSelectedDragItem] = useState<DragPayload | null>(
    null
  );
  const [hoverTarget, setHoverTarget] = useState<{
    batch: BatchNumber;
    pc: number;
  } | null>(null);
  const [hoverPool, setHoverPool] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isApplicantsPanelHidden, setIsApplicantsPanelHidden] =
    useState<boolean>(() => {
      try {
        return (
          typeof window !== 'undefined' &&
          window.localStorage.getItem('ids_seat_planner_pool_hidden_v1') === '1'
        );
      } catch {
        return false;
      }
    });

  const toggleApplicantsPanel = () => {
    setIsApplicantsPanelHidden((prev) => {
      const next = !prev;
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(
            'ids_seat_planner_pool_hidden_v1',
            next ? '1' : '0'
          );
        }
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const draftChanges = useMemo(
    () => computeDraftChanges(seatMap, students, explicitUnseatedIds),
    [seatMap, students, explicitUnseatedIds]
  );
  const hasUnsavedChanges =
    draftChanges.studentMoves.length > 0 ||
    draftChanges.applicantPlacements.length > 0 ||
    draftChanges.studentUnseats.length > 0;

  // Keep floorplan synchronized with Firestore: promote newly assigned students, clear committed drafts
  useEffect(() => {
    setSeatMap((prev) =>
      reconcileSeatMapWithData(prev, students, applicants, explicitUnseatedIds)
    );
  }, [students, applicants, explicitUnseatedIds]);

  const placedSeatByApplicantId = useMemo(() => {
    const map = new Map<string, { batch: BatchNumber; pc: number }>();
    for (const b of FLOORPLAN_BATCHES) {
      const seats = seatMap[b] ?? {};
      for (const [pcStr, occ] of Object.entries(seats)) {
        if (occ?.kind === 'applicant' && !occ.isVipLock) {
          map.set(occ.id, { batch: b, pc: Number(pcStr) });
        }
      }
    }
    return map;
  }, [seatMap]);

  const filteredApplicants = useMemo(() => {
    const q = applicantQuery.trim().toLowerCase();
    return applicants.filter((app) => {
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        (app.studentCode ?? '').toLowerCase().includes(q) ||
        app.schoolOrigin.toLowerCase().includes(q)
      );
    });
  }, [applicants, applicantQuery]);

  const unseatedStudentsList = useMemo(() => {
    const unseatedSet = new Set(draftChanges.studentUnseats);
    const q = applicantQuery.trim().toLowerCase();
    return students.filter((stu) => {
      if (!unseatedSet.has(stu.id)) return false;
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        (stu.studentCode ?? '').toLowerCase().includes(q) ||
        stu.schoolOrigin.toLowerCase().includes(q)
      );
    });
  }, [students, draftChanges.studentUnseats, applicantQuery]);

  const batchOccupancy = useMemo(() => {
    return FLOORPLAN_BATCHES.map((b) => {
      const seats = seatMap[b] ?? {};
      const filled = LAB_FLOORPLAN_PCS.filter((pc) => Boolean(seats[pc])).length;
      return { batch: b, filled, total: LAB_FLOORPLAN_PCS.length };
    });
  }, [seatMap]);

  const clearOccupantEverywhere = (
    map: SeatMapByBatch,
    occupantId: string
  ) => {
    for (const b of FLOORPLAN_BATCHES) {
      for (const [pcStr, occ] of Object.entries(map[b] ?? {})) {
        if (occ?.id === occupantId) {
          delete map[b][Number(pcStr)];
        }
      }
    }
  };

  const applyDropToSeat = (
    payload: DragPayload,
    targetBatch: BatchNumber,
    targetPc: number
  ) => {
    setStatusNotice(null);

    // Handle manual VIP extra-batch placement ("+")
    if (payload.source === 'vip-add') {
      const srcOcc = seatMap[payload.batch]?.[payload.pc];
      if (!srcOcc) return;
      const existingInTargetBatch = Object.values(
        seatMap[targetBatch] ?? {}
      ).some((occ) => occ?.id === srcOcc.id);
      if (existingInTargetBatch) {
        setStatusNotice(
          `${srcOcc.name} sudah berada di Batch ${targetBatch}. Pilih batch lain yang masih kosong.`
        );
        return;
      }
      const existingTarget = seatMap[targetBatch]?.[targetPc];
      if (existingTarget) {
        setStatusNotice(
          `PC ${targetPc} di Batch ${targetBatch} sudah terisi. Pilih kursi kosong.`
        );
        return;
      }
      const currentBatches = collectVipBatchesForOccupant(seatMap, srcOcc.id);
      if (currentBatches.length >= 3) {
        setStatusNotice(
          `Maksimal 3 batch per siswa VIP (${currentBatches.map((b) => `B${b}`).join(', ')}). Hapus salah satu slot (×) dulu jika ingin mengganti.`
        );
        return;
      }

      setSeatMap((prev) => {
        const next: SeatMapByBatch = { ...prev };
        for (const b of FLOORPLAN_BATCHES) {
          next[b] = { ...(prev[b] ?? {}) };
        }
        next[targetBatch][targetPc] = {
          ...srcOcc,
          isVipLock: true,
          lockFromBatch: payload.batch,
        };
        syncVipBatchesMetadata(next, srcOcc.id, payload.batch);
        return next;
      });
      setStatusNotice(
        `${srcOcc.name} ditambahkan ke Batch ${targetBatch} PC ${targetPc}. Klik Save untuk menyimpan.`
      );
      setSelectedDragItem(null);
      setHoverTarget(null);
      return;
    }

    setSeatMap((prev) => {
      const next: SeatMapByBatch = { ...prev };
      for (const b of FLOORPLAN_BATCHES) {
        next[b] = { ...(prev[b] ?? {}) };
      }

      if (payload.source === 'pool') {
        const app = applicants.find((a) => a.id === payload.applicantId);
        if (!app) return prev;
        clearOccupantEverywhere(next, app.id);

        const occupant = applicantToSeatOccupant(app);
        const existingTarget = next[targetBatch][targetPc];
        if (existingTarget?.kind === 'student') {
          const freePc = LAB_FLOORPLAN_PCS.find(
            (pc) => pc !== targetPc && !next[targetBatch][pc]
          );
          if (!freePc) {
            setStatusNotice(
              `Batch ${targetBatch} has no free seat to move ${existingTarget.name}. Drag ${existingTarget.name} first or pick another batch.`
            );
            return prev;
          }
          next[targetBatch][freePc] = existingTarget;
        }
        next[targetBatch][targetPc] = occupant;
        return next;
      }

      if (payload.source === 'unseated-student') {
        const stu = students.find((s) => s.id === payload.studentId);
        if (!stu) return prev;
        setExplicitUnseatedIds((prevSet) => {
          const nextSet = new Set(prevSet);
          nextSet.delete(stu.id);
          return nextSet;
        });
        clearOccupantEverywhere(next, stu.id);

        const occupant = studentToSeatOccupant(stu);
        const existingTarget = next[targetBatch][targetPc];
        if (existingTarget?.kind === 'student') {
          const freePc = LAB_FLOORPLAN_PCS.find(
            (pc) => pc !== targetPc && !next[targetBatch][pc]
          );
          if (!freePc) {
            setStatusNotice(
              `Batch ${targetBatch} has no free seat to move ${existingTarget.name}. Drag ${existingTarget.name} first or pick another batch.`
            );
            return prev;
          }
          next[targetBatch][freePc] = existingTarget;
        }
        next[targetBatch][targetPc] = occupant;
        return next;
      }

      // Source is an existing seat (same batch or cross-batch): move or swap cleanly
      const sourceOcc = next[payload.batch]?.[payload.pc];
      if (!sourceOcc) return prev;
      if (payload.batch === targetBatch && payload.pc === targetPc) {
        return prev;
      }

      const targetOcc = next[targetBatch]?.[targetPc];
      next[targetBatch][targetPc] = sourceOcc;
      if (targetOcc) {
        next[payload.batch][payload.pc] = targetOcc;
        if (targetOcc.isVip) {
          syncVipBatchesMetadata(next, targetOcc.id);
        }
      } else {
        delete next[payload.batch][payload.pc];
      }

      if (sourceOcc.isVip) {
        const nextPrimary = sourceOcc.isVipLock
          ? sourceOcc.lockFromBatch
          : targetBatch;
        syncVipBatchesMetadata(next, sourceOcc.id, nextPrimary);
      }
      return next;
    });
    setSelectedDragItem(null);
    setHoverTarget(null);
  };

  const handleUnseatOccupant = (batchNum: BatchNumber, pc: number) => {
    const target = seatMap[batchNum]?.[pc];
    if (!target) return;

    // If removing only a secondary VIP continuation slot, keep the student seated in their primary batch
    if (target.isVipLock) {
      setSeatMap((prev) => {
        const next: SeatMapByBatch = { ...prev };
        for (const b of FLOORPLAN_BATCHES) {
          next[b] = { ...(prev[b] ?? {}) };
        }
        delete next[batchNum][pc];
        syncVipBatchesMetadata(next, target.id, target.lockFromBatch);
        return next;
      });
      setSelectedDragItem(null);
      return;
    }

    if (target.kind === 'student') {
      setExplicitUnseatedIds((prev) => {
        const next = new Set(prev);
        next.add(target.id);
        return next;
      });
    }
    setSeatMap((prev) => {
      const next: SeatMapByBatch = { ...prev };
      for (const b of FLOORPLAN_BATCHES) {
        next[b] = { ...(prev[b] ?? {}) };
      }
      clearOccupantEverywhere(next, target.id);
      return next;
    });
    setSelectedDragItem(null);
  };

  const handleDropToPool = (payload: DragPayload) => {
    if (payload.source === 'seat') {
      handleUnseatOccupant(payload.batch, payload.pc);
      setStatusNotice(
        'Removed from seat and returned to New Applicants (click Save to apply).'
      );
    }
    setSelectedDragItem(null);
    setHoverPool(false);
  };

  const handleSavePermanently = () => {
    if (!hasUnsavedChanges) return;
    const summaryMsg = `Saved permanently: ${draftChanges.applicantPlacements.length} new placement(s), ${draftChanges.studentMoves.length} seat update(s), ${draftChanges.studentUnseats.length} returned to New Applicants.`;
    setExplicitUnseatedIds(new Set());
    onCommitSeatPlan(draftChanges);
    setSelectedDragItem(null);
    setStatusNotice(summaryMsg);
  };

  const renderSeatTile = (
    batchNum: BatchNumber,
    pc: number,
    orientation: 'horizontal' | 'vertical'
  ) => {
    const occupant: SeatOccupant | undefined = seatMap[batchNum]?.[pc];
    const isDropTarget =
      hoverTarget?.batch === batchNum && hoverTarget?.pc === pc;

    const isSelectedSource =
      (selectedDragItem?.source === 'seat' &&
        selectedDragItem.batch === batchNum &&
        selectedDragItem.pc === pc) ||
      (selectedDragItem?.source === 'vip-add' &&
        selectedDragItem.batch === batchNum &&
        selectedDragItem.pc === pc);

    const isDraftNew = occupant?.kind === 'applicant';
    const isMovedStudent =
      occupant?.kind === 'student' &&
      !occupant.isVipLock &&
      (occupant.sourceBatch !== batchNum || occupant.sourcePc !== pc);
    const trackTheme = occupant ? resolveSeatTrackTheme(occupant) : null;

    const occupiedSurfaceClass =
      trackTheme === 'vip'
        ? occupant?.isVipLock
          ? 'border-dashed border-violet-400/70 dark:border-violet-400/45 bg-violet-100/80 dark:bg-violet-950/40 cursor-grab active:cursor-grabbing'
          : 'border-violet-400 dark:border-violet-400/70 bg-violet-100/95 dark:bg-violet-950/55 cursor-grab active:cursor-grabbing'
        : trackTheme === 'accelerate'
          ? 'border-emerald-400 dark:border-emerald-500/65 bg-emerald-100/90 dark:bg-emerald-950/45 cursor-grab active:cursor-grabbing'
          : 'border-amber-300 dark:border-[#E5B94C]/55 bg-[#FEF9C3]/85 dark:bg-[#FACC15]/15 cursor-grab active:cursor-grabbing';

    const pcBadgeClass =
      trackTheme === 'vip'
        ? 'bg-violet-600 text-white'
        : trackTheme === 'accelerate'
          ? 'bg-emerald-600 text-white'
          : occupant
            ? 'bg-[#FACC15] text-[#090D16]'
            : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-neutral-300';

    const vipBatchCount =
      occupant && trackTheme === 'vip'
        ? collectVipBatchesForOccupant(seatMap, occupant.id).length
        : 0;

    return (
      <div
        key={`b-${batchNum}-pc-${pc}`}
        draggable={Boolean(occupant)}
        onDragStart={(e) => {
          if (!occupant) return;
          const payload: DragPayload = {
            source: 'seat',
            batch: batchNum,
            pc,
          };
          e.dataTransfer.setData('application/json', JSON.stringify(payload));
          e.dataTransfer.effectAllowed = 'move';
          setSelectedDragItem(payload);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (
            hoverTarget?.batch !== batchNum ||
            hoverTarget?.pc !== pc
          ) {
            setHoverTarget({ batch: batchNum, pc });
          }
        }}
        onDragLeave={() => {
          if (hoverTarget?.batch === batchNum && hoverTarget?.pc === pc) {
            setHoverTarget(null);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setHoverTarget(null);
          try {
            const raw = e.dataTransfer.getData('application/json');
            if (raw) {
              const parsed = JSON.parse(raw) as DragPayload;
              applyDropToSeat(parsed, batchNum, pc);
              return;
            }
          } catch {
            // Fall through to click selection payload if present
          }
          if (selectedDragItem) {
            applyDropToSeat(selectedDragItem, batchNum, pc);
          }
        }}
        onClick={() => {
          if (selectedDragItem) {
            applyDropToSeat(selectedDragItem, batchNum, pc);
          } else if (occupant) {
            setSelectedDragItem({
              source: 'seat',
              batch: batchNum,
              pc,
            });
          }
        }}
        className={`group relative rounded-xl border transition-all select-none ${
          orientation === 'vertical'
            ? 'w-full min-h-[104px] p-2 flex flex-col justify-between'
            : 'w-full min-h-[78px] p-2 flex flex-col justify-between'
        } ${
          isDropTarget
            ? 'border-amber-400 bg-amber-400/20 ring-2 ring-amber-400/50 scale-[1.02]'
            : isSelectedSource
              ? 'border-[#C81E1E] dark:border-[#E5B94C] ring-2 ring-[#C81E1E]/35 dark:ring-[#E5B94C]/45 ' +
                (occupant ? occupiedSurfaceClass : 'bg-amber-50 dark:bg-amber-500/15')
              : occupant
                ? occupiedSurfaceClass
                : selectedDragItem
                  ? 'border-dashed border-amber-400/75 dark:border-[#E5B94C]/65 bg-amber-50/40 dark:bg-[#E5B94C]/[0.06] hover:bg-amber-100/50 dark:hover:bg-[#E5B94C]/15 cursor-pointer'
                  : pc === 9
                    ? 'border-dashed border-slate-300 dark:border-white/25 bg-slate-200/70 dark:bg-[#2D3139] hover:border-amber-400 dark:hover:border-[#E5B94C]/60 cursor-pointer'
                    : 'border-dashed border-slate-300 dark:border-white/20 bg-slate-50/80 dark:bg-white/[0.03] hover:border-amber-400 dark:hover:border-[#E5B94C]/60 cursor-pointer'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-mono text-[10px] font-black ${pcBadgeClass}`}
          >
            PC {pc}
          </span>

          <div className="flex items-center gap-1">
            {occupant?.isVipLock && (
              <span
                title={`Lanjutan dari Batch ${occupant.lockFromBatch ?? batchNum}`}
                className="inline-flex items-center justify-center w-4.5 h-4.5 rounded bg-violet-600/85 text-white"
              >
                <Lock className="w-2.5 h-2.5" />
              </span>
            )}
            {isDraftNew && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-800/85 text-white dark:bg-white/90 dark:text-[#090D16]">
                Draft
              </span>
            )}
            {isMovedStudent && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500 text-[#090D16]">
                {occupant.sourceBatch !== batchNum
                  ? `Dari B${occupant.sourceBatch}`
                  : 'Moved'}
              </span>
            )}
            {occupant &&
              trackTheme === 'vip' &&
              !occupant.isVipLock &&
              vipBatchCount < 3 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDragItem({
                      source: 'vip-add',
                      batch: batchNum,
                      pc,
                      occupantId: occupant.id,
                    });
                    setStatusNotice(
                      `Pilih kursi kosong di batch lain untuk menambahkan ${occupant.name} secara manual.`
                    );
                  }}
                  title="Tambah ke batch lain (manual)"
                  aria-label={`Add ${occupant.name} to another batch`}
                  className="w-4.5 h-4.5 rounded bg-violet-600 hover:bg-violet-700 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              )}
            {occupant && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUnseatOccupant(batchNum, pc);
                }}
                title={
                  occupant.isVipLock
                    ? 'Hapus slot lanjutan ini'
                    : 'Remove from seat & return to New Applicants'
                }
                aria-label={`Remove ${occupant.name} from Batch ${batchNum} PC ${pc}`}
                className="w-4.5 h-4.5 rounded bg-white/85 dark:bg-black/40 hover:bg-rose-500 hover:text-white text-slate-600 dark:text-slate-300 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {occupant ? (
          <div className="mt-1.5 flex items-center gap-1.5 min-w-0">
            {occupant.photoDataUrl ? (
              <img
                src={occupant.photoDataUrl}
                alt={occupant.name}
                className="w-7 h-7 rounded-md object-cover border border-white/60 shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-md bg-[#0E2240] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                {occupant.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                {occupant.name}
              </p>
              <p className="text-[9.5px] font-mono text-slate-600 dark:text-neutral-300 truncate">
                {occupant.isVipLock && occupant.lockFromBatch
                  ? `Lanjutan B${occupant.lockFromBatch}`
                  : occupant.code
                    ? `${occupant.code} · ${occupant.levelLabel}`
                    : occupant.levelLabel}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-1.5 flex flex-col items-center justify-center text-center py-1 gap-0.5">
            {pc === 9 && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200">
                Mentor
              </span>
            )}
            <span
              className={`text-[10px] font-semibold ${
                pc === 9
                  ? 'text-slate-500 dark:text-slate-400'
                  : 'text-slate-400 dark:text-neutral-500'
              }`}
            >
              {selectedDragItem ? 'Tap / Drop' : 'Empty'}
            </span>
          </div>
        )}
      </div>
    );
  };

  const visibleBatches = useMemo(() => {
    return batchOccupancy.filter((b) => {
      if (batchFilter === 'open') return b.filled < b.total;
      return true;
    });
  }, [batchOccupancy, batchFilter]);

  return (
    <div className="space-y-4">
      {/* Header + Draft Save Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-[#E5B94C]">
            IDS Command Center · Lab Workstation Layout
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5 flex items-center gap-2.5">
            <Armchair className="w-6 h-6 text-[#C81E1E] dark:text-[#E5B94C]" />
            <span>Seat Planner (All Batches · 1 Page)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
            All Batch 1–8 floorplans appear on one page for direct cross-batch placement before saving permanently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasUnsavedChanges && (
            <span className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/50 border border-amber-300/70 dark:border-amber-500/35 text-xs font-bold text-amber-800 dark:text-amber-300">
              Unsaved: {draftChanges.applicantPlacements.length} new ·{' '}
              {draftChanges.studentMoves.length} moved ·{' '}
              {draftChanges.studentUnseats.length} unseated
            </span>
          )}
          <button
            type="button"
            onClick={handleSavePermanently}
            disabled={!hasUnsavedChanges}
            className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#090D16] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300/70 dark:border-emerald-500/35 bg-emerald-50/85 dark:bg-emerald-950/35 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="text-[11px] underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Quick Filter & Color Legend Bar */}
      <div className="bg-white dark:bg-[#1E1F20] px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Batches (1–8)' },
              { id: 'open', label: 'Available Seats' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setBatchFilter(f.id)}
              className={`h-8 px-3 rounded-lg font-semibold transition-colors cursor-pointer ${
                batchFilter === f.id
                  ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#090D16]'
                  : 'bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
          {isApplicantsPanelHidden && (
            <button
              type="button"
              onClick={toggleApplicantsPanel}
              title="Show New Applicants panel"
              aria-label="Show New Applicants panel"
              className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-neutral-200 font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PanelLeftOpen className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>
                Show New Applicants (
                {applicants.length + unseatedStudentsList.length})
              </span>
            </button>
          )}
        </div>

        {selectedDragItem ? (
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
              {selectedDragItem.source === 'vip-add'
                ? 'Click any empty seat in another batch to add this VIP slot'
                : 'Selection active — click any seat across Batch 1–8 to place or swap'}
            </span>
            <button
              type="button"
              onClick={() => setSelectedDragItem(null)}
              className="px-2 py-0.5 rounded border border-slate-200 dark:border-white/15 text-[11px] font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
              <span className="w-3 h-3 rounded bg-[#FACC15] border border-amber-400 inline-block" />
              Regular
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
              <span className="w-3 h-3 rounded bg-emerald-500 border border-emerald-400 inline-block" />
              Accelerasi
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-neutral-300">
              <span className="w-3 h-3 rounded bg-violet-600 border border-violet-400 inline-block" />
              VIP
            </span>
          </div>
        )}
      </div>

      {/* Main 1-Page Workspace: Sticky New Applicants Pool + Unified Batch 1-9 Floorplan Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Sticky Pool: New Applicants + Drop zone to unseat */}
        {!isApplicantsPanelHidden && (
        <aside
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (!hoverPool) setHoverPool(true);
          }}
          onDragLeave={() => {
            if (hoverPool) setHoverPool(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setHoverPool(false);
            try {
              const raw = e.dataTransfer.getData('application/json');
              if (raw) {
                handleDropToPool(JSON.parse(raw) as DragPayload);
                return;
              }
            } catch {
              // ignore
            }
            if (selectedDragItem) {
              handleDropToPool(selectedDragItem);
            }
          }}
          className={`xl:col-span-3 bg-white dark:bg-[#1E1F20] rounded-2xl border p-4 space-y-3 xl:sticky xl:top-4 transition-all ${
            hoverPool
              ? 'border-amber-400 ring-2 ring-amber-400/40'
              : 'border-slate-200 dark:border-white/10'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>
                New Applicants ({applicants.length + unseatedStudentsList.length})
              </span>
            </h2>
            <div className="flex items-center gap-1.5 shrink-0">
              {placedSeatByApplicantId.size > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {placedSeatByApplicantId.size} seated
                </span>
              )}
              <button
                type="button"
                onClick={toggleApplicantsPanel}
                title="Hide New Applicants panel"
                aria-label="Hide New Applicants panel"
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={applicantQuery}
              onChange={(e) => setApplicantQuery(e.target.value)}
              placeholder="Search name or school..."
              className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredApplicants.length === 0 &&
            unseatedStudentsList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 dark:text-neutral-500 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
                No new applicants waiting in Registrations.
              </div>
            ) : (
              <>
                {unseatedStudentsList.map((stu) => {
                  const isSelected =
                    selectedDragItem?.source === 'unseated-student' &&
                    selectedDragItem.studentId === stu.id;
                  const age = computeAgeFromBirthDate(stu.birthDate);
                  return (
                    <div
                      key={`unseated-${stu.id}`}
                      draggable
                      onDragStart={(e) => {
                        const payload: DragPayload = {
                          source: 'unseated-student',
                          studentId: stu.id,
                        };
                        e.dataTransfer.setData(
                          'application/json',
                          JSON.stringify(payload)
                        );
                        e.dataTransfer.effectAllowed = 'move';
                        setSelectedDragItem(payload);
                      }}
                      onClick={() =>
                        setSelectedDragItem(
                          isSelected
                            ? null
                            : { source: 'unseated-student', studentId: stu.id }
                        )
                      }
                      className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all cursor-grab active:cursor-grabbing ${
                        isSelected
                          ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50 dark:bg-amber-500/15 ring-2 ring-[#C81E1E]/25 dark:ring-[#E5B94C]/35'
                          : resolveSeatTrackTheme(stu) === 'vip'
                            ? 'border-violet-400 dark:border-violet-400/70 bg-violet-100/90 dark:bg-violet-950/50'
                            : resolveSeatTrackTheme(stu) === 'accelerate'
                              ? 'border-emerald-400 dark:border-emerald-500/60 bg-emerald-100/90 dark:bg-emerald-950/45'
                              : 'border-amber-300 dark:border-[#E5B94C]/55 bg-[#FEF9C3]/85 dark:bg-[#FACC15]/15'
                      }`}
                    >
                      <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {stu.photoDataUrl ? (
                        <img
                          src={stu.photoDataUrl}
                          alt={stu.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-[#0E2240] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {stu.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {stu.name}
                          </p>
                          {age !== null && (
                            <span className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/30 text-[10px] font-mono font-bold text-slate-800 dark:text-amber-300 shrink-0">
                              Age {age}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-neutral-300 truncate">
                          {stu.schoolOrigin}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {filteredApplicants.map((app) => {
                  const isSelected =
                    selectedDragItem?.source === 'pool' &&
                    selectedDragItem.applicantId === app.id;
                  const placedSeat = placedSeatByApplicantId.get(app.id);
                  const age = computeAgeFromBirthDate(app.birthDate);
                  const isVip = isVipSeatCandidate(app);
                  return (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={(e) => {
                        const payload: DragPayload = {
                          source: 'pool',
                          applicantId: app.id,
                        };
                        e.dataTransfer.setData(
                          'application/json',
                          JSON.stringify(payload)
                        );
                        e.dataTransfer.effectAllowed = 'move';
                        setSelectedDragItem(payload);
                      }}
                      onClick={() =>
                        setSelectedDragItem(
                          isSelected
                            ? null
                            : { source: 'pool', applicantId: app.id }
                        )
                      }
                      className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all cursor-grab active:cursor-grabbing ${
                        isSelected
                          ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50 dark:bg-amber-500/15 ring-2 ring-[#C81E1E]/25 dark:ring-[#E5B94C]/35'
                          : isVip
                            ? 'border-violet-400 dark:border-violet-400/70 bg-violet-100/90 dark:bg-violet-950/50'
                            : 'border-amber-300 dark:border-[#E5B94C]/55 bg-[#FEF9C3]/85 dark:bg-[#FACC15]/15'
                      }`}
                    >
                      <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {app.photoDataUrl ? (
                        <img
                          src={app.photoDataUrl}
                          alt={app.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-[#0E2240] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {app.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {app.name}
                          </p>
                          {age !== null && (
                            <span className="px-1.5 py-0.5 rounded bg-white/80 dark:bg-black/30 text-[10px] font-mono font-bold text-slate-800 dark:text-amber-300 shrink-0">
                              Age {age}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-neutral-300 truncate">
                          {app.schoolOrigin}
                        </p>
                        {placedSeat && (
                          <span className="mt-1 inline-block px-1.5 py-0.5 rounded bg-slate-900/85 dark:bg-white/90 text-white dark:text-[#090D16] text-[9px] font-bold">
                            Seated · Batch {placedSeat.batch} · PC {placedSeat.pc}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </aside>
        )}

        {/* Right: All Batches Visible on 1 Single Page, Preserving Exact Deployed PC Room Floorplan */}
        <section
          aria-label="IDS Lab Unified All-Batch Floorplan"
          className={`${
            isApplicantsPanelHidden ? 'xl:col-span-12' : 'xl:col-span-9'
          } grid grid-cols-1 lg:grid-cols-2 gap-4`}
        >
          {visibleBatches.map((b) => {
            const isFull = b.filled >= b.total;
            return (
              <div
                key={`batch-card-${b.batch}`}
                className="bg-white dark:bg-[#1E1F20] rounded-2xl border-2 border-slate-200 dark:border-white/15 p-3.5 sm:p-4 space-y-3 shadow-xs"
              >
                {/* Batch Header */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-white/10">
                  <h3 className="text-xs sm:text-sm font-bold text-[#1E293B] dark:text-white truncate min-w-0">
                    {`Batch ${b.batch}: `}
                    <span className="font-medium text-slate-500 dark:text-neutral-400">
                      {(BATCH_TIME_MAP[b.batch] ?? '').replace(/^Minggu,/i, 'Sunday,')}
                    </span>
                  </h3>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold shrink-0 ${
                      isFull
                        ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-400 border border-sky-300/60 dark:border-sky-400/35 font-extrabold'
                        : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className={
                        b.filled === 0
                          ? 'text-red-600 dark:text-red-400 font-extrabold'
                          : undefined
                      }
                    >
                      {b.filled}
                    </span>
                    /{b.total}
                  </span>
                </div>

                {/* Main Lab Area (PC 4 - PC 9): Exact Room Floorplan */}
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#131314]/60 p-2.5 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Main Lab Area (PC 4 – PC 9)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-stretch">
                    {/* Left Wall: PC 6 */}
                    <div className="sm:col-span-3 flex items-center">
                      {renderSeatTile(b.batch, 6, 'vertical')}
                    </div>

                    {/* Center Island: (5, 4) top, Center Aisle, (7, 8) bottom */}
                    <div className="sm:col-span-6 flex flex-col justify-between gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        {renderSeatTile(b.batch, 5, 'horizontal')}
                        {renderSeatTile(b.batch, 4, 'horizontal')}
                      </div>

                      <div className="hidden sm:flex items-center justify-center py-0.5 rounded border border-dashed border-slate-200 dark:border-white/10 text-[9px] font-semibold uppercase tracking-widest text-slate-400 dark:text-neutral-500">
                        Center Aisle
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {renderSeatTile(b.batch, 7, 'horizontal')}
                        {renderSeatTile(b.batch, 8, 'horizontal')}
                      </div>
                    </div>

                    {/* Right Wall: PC 9 */}
                    <div className="sm:col-span-3 flex items-center">
                      {renderSeatTile(b.batch, 9, 'vertical')}
                    </div>
                  </div>
                </div>

                {/* Front Row Desk (PC 1 - PC 3) */}
                <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-[#131314]/60 p-2.5 space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                    Front Row Desk (PC 1 – PC 3)
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {renderSeatTile(b.batch, 1, 'horizontal')}
                    {renderSeatTile(b.batch, 2, 'horizontal')}
                    {renderSeatTile(b.batch, 3, 'horizontal')}
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
};
