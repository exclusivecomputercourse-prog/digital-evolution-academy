import React, { useEffect, useMemo, useState } from 'react';
import {
  Armchair,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Save,
  Search,
  Sparkles,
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
  LAB_FLOORPLAN_PCS,
  listAssignedApplicantIds,
  reconcileSeatMapWithData,
  SeatMapByBatch,
  SeatOccupant,
  studentToSeatOccupant,
} from '../utils/seatPlanner';

interface OwnerSeatPlannerViewProps {
  students: StudentRecord[];
  applicants: ApplicantRecord[];
  onCommitSeatPlan: (commit: BatchSeatDraftCommit) => void;
}

const FLOORPLAN_BATCHES: BatchNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

type DragPayload =
  | { source: 'pool'; applicantId: string }
  | { source: 'unseated-student'; studentId: string }
  | { source: 'seat'; batch: BatchNumber; pc: number };

export const OwnerSeatPlannerView: React.FC<OwnerSeatPlannerViewProps> = ({
  students,
  applicants,
  onCommitSeatPlan,
}) => {
  const [selectedBatch, setSelectedBatch] = useState<BatchNumber>(1);
  const [seatMap, setSeatMap] = useState<SeatMapByBatch>(() =>
    buildInitialSeatMap(students)
  );
  const [explicitUnseatedIds, setExplicitUnseatedIds] = useState<Set<string>>(
    () => new Set()
  );
  const [applicantQuery, setApplicantQuery] = useState('');
  const [selectedDragItem, setSelectedDragItem] = useState<DragPayload | null>(
    null
  );
  const [hoverPc, setHoverPc] = useState<number | null>(null);
  const [hoverPool, setHoverPool] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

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

  const assignedApplicantIds = useMemo(
    () => listAssignedApplicantIds(seatMap),
    [seatMap]
  );

  const placedSeatByApplicantId = useMemo(() => {
    const map = new Map<string, { batch: BatchNumber; pc: number }>();
    for (let b = 1; b <= 9; b++) {
      const batchNum = b as BatchNumber;
      const seats = seatMap[b] ?? {};
      for (const [pcStr, occ] of Object.entries(seats)) {
        if (occ?.kind === 'applicant') {
          map.set(occ.id, { batch: batchNum, pc: Number(pcStr) });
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

  const unplacedApplicants = useMemo(
    () => applicants.filter((app) => !assignedApplicantIds.has(app.id)),
    [applicants, assignedApplicantIds]
  );

  const batchOccupancy = useMemo(() => {
    return FLOORPLAN_BATCHES.map((b) => {
      const seats = seatMap[b] ?? {};
      const filled = LAB_FLOORPLAN_PCS.filter((pc) => Boolean(seats[pc])).length;
      return { batch: b, filled, total: LAB_FLOORPLAN_PCS.length };
    });
  }, [seatMap]);

  const currentBatchSeats = seatMap[selectedBatch] ?? {};

  const applyDropToSeat = (payload: DragPayload, targetPc: number) => {
    setStatusNotice(null);
    setSeatMap((prev) => {
      const next: SeatMapByBatch = { ...prev };
      for (let b = 1; b <= 9; b++) {
        next[b] = { ...(prev[b] ?? {}) };
      }

      if (payload.source === 'pool') {
        const app = applicants.find((a) => a.id === payload.applicantId);
        if (!app) return prev;
        // Remove previous draft placement if this applicant was already seated elsewhere
        for (let b = 1; b <= 9; b++) {
          for (const [pcStr, occ] of Object.entries(next[b] ?? {})) {
            if (occ?.kind === 'applicant' && occ.id === app.id) {
              delete next[b][Number(pcStr)];
            }
          }
        }
        const occupant = applicantToSeatOccupant(app);
        const existingTarget = next[selectedBatch][targetPc];

        if (existingTarget?.kind === 'student') {
          // Preserve enrolled student by moving them to the first empty PC in this batch if possible
          const freePc = LAB_FLOORPLAN_PCS.find(
            (pc) => pc !== targetPc && !next[selectedBatch][pc]
          );
          if (!freePc) {
            setStatusNotice(
              `Batch ${selectedBatch} has no free seat to move ${existingTarget.name}. Drag ${existingTarget.name} first or pick another batch.`
            );
            return prev;
          }
          next[selectedBatch][freePc] = existingTarget;
        }
        next[selectedBatch][targetPc] = occupant;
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
        const occupant = studentToSeatOccupant(stu);
        const existingTarget = next[selectedBatch][targetPc];
        if (existingTarget?.kind === 'student') {
          const freePc = LAB_FLOORPLAN_PCS.find(
            (pc) => pc !== targetPc && !next[selectedBatch][pc]
          );
          if (!freePc) {
            setStatusNotice(
              `Batch ${selectedBatch} has no free seat to move ${existingTarget.name}. Drag ${existingTarget.name} first or pick another batch.`
            );
            return prev;
          }
          next[selectedBatch][freePc] = existingTarget;
        }
        next[selectedBatch][targetPc] = occupant;
        return next;
      }

      // Source is an existing seat (same batch or cross-batch): move or swap cleanly!
      const sourceOcc = next[payload.batch]?.[payload.pc];
      if (!sourceOcc) return prev;
      if (payload.batch === selectedBatch && payload.pc === targetPc) {
        return prev;
      }

      const targetOcc = next[selectedBatch]?.[targetPc];
      next[selectedBatch][targetPc] = sourceOcc;
      if (targetOcc) {
        next[payload.batch][payload.pc] = targetOcc;
      } else {
        delete next[payload.batch][payload.pc];
      }
      return next;
    });
    setSelectedDragItem(null);
    setHoverPc(null);
  };

  const handleUnseatOccupant = (pc: number, batchNum: BatchNumber = selectedBatch) => {
    const target = seatMap[batchNum]?.[pc];
    if (!target) return;
    if (target.kind === 'student') {
      setExplicitUnseatedIds((prev) => {
        const next = new Set(prev);
        next.add(target.id);
        return next;
      });
    }
    setSeatMap((prev) => {
      const curr = prev[batchNum]?.[pc];
      if (!curr) return prev;
      const nextBatch = { ...(prev[batchNum] ?? {}) };
      delete nextBatch[pc];
      return { ...prev, [batchNum]: nextBatch };
    });
    setSelectedDragItem(null);
  };

  const handleDropToPool = (payload: DragPayload) => {
    if (payload.source === 'seat') {
      handleUnseatOccupant(payload.pc, payload.batch);
      setStatusNotice(
        'Removed from seat and returned to New Applicants (click Save Permanently to apply).'
      );
    }
    setSelectedDragItem(null);
    setHoverPool(false);
  };

  const handleAutoFillBatch = () => {
    if (unplacedApplicants.length === 0) {
      setStatusNotice('All pending applicants are already placed on seats.');
      return;
    }
    setSeatMap((prev) => {
      const nextBatch = { ...(prev[selectedBatch] ?? {}) };
      const freePcs = LAB_FLOORPLAN_PCS.filter((pc) => !nextBatch[pc]);
      if (freePcs.length === 0) {
        setStatusNotice(`All 9 seats in Batch ${selectedBatch} are already filled.`);
        return prev;
      }
      let placed = 0;
      for (let i = 0; i < freePcs.length && i < unplacedApplicants.length; i++) {
        nextBatch[freePcs[i]] = applicantToSeatOccupant(unplacedApplicants[i]);
        placed += 1;
      }
      setStatusNotice(
        `Placed ${placed} applicant(s) into empty seats in Batch ${selectedBatch} (draft mode — review or drag to rearrange before saving).`
      );
      return { ...prev, [selectedBatch]: nextBatch };
    });
  };

  const handleResetDraft = () => {
    setExplicitUnseatedIds(new Set());
    setSeatMap(buildInitialSeatMap(students));
    setSelectedDragItem(null);
    setStatusNotice('Draft changes cleared. Restored to saved seating.');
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
    pc: number,
    orientation: 'horizontal' | 'vertical'
  ) => {
    const occupant: SeatOccupant | undefined = currentBatchSeats[pc];
    const isDropTarget = hoverPc === pc;
    const isSelectedSource =
      selectedDragItem?.source === 'seat' &&
      selectedDragItem.batch === selectedBatch &&
      selectedDragItem.pc === pc;

    const isDraftNew = occupant?.kind === 'applicant';
    const isMovedStudent =
      occupant?.kind === 'student' &&
      (occupant.sourceBatch !== selectedBatch || occupant.sourcePc !== pc);

    return (
      <div
        key={`pc-${pc}`}
        draggable={Boolean(occupant)}
        onDragStart={(e) => {
          if (!occupant) return;
          const payload: DragPayload = {
            source: 'seat',
            batch: selectedBatch,
            pc,
          };
          e.dataTransfer.setData('application/json', JSON.stringify(payload));
          e.dataTransfer.effectAllowed = 'move';
          setSelectedDragItem(payload);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          if (hoverPc !== pc) setHoverPc(pc);
        }}
        onDragLeave={() => {
          if (hoverPc === pc) setHoverPc(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setHoverPc(null);
          try {
            const raw = e.dataTransfer.getData('application/json');
            if (raw) {
              const parsed = JSON.parse(raw) as DragPayload;
              applyDropToSeat(parsed, pc);
              return;
            }
          } catch {
            // Fall through to click selection payload if present
          }
          if (selectedDragItem) {
            applyDropToSeat(selectedDragItem, pc);
          }
        }}
        onClick={() => {
          if (selectedDragItem) {
            applyDropToSeat(selectedDragItem, pc);
          } else if (occupant) {
            setSelectedDragItem({
              source: 'seat',
              batch: selectedBatch,
              pc,
            });
          }
        }}
        className={`group relative rounded-xl border transition-all select-none ${
          orientation === 'vertical'
            ? 'w-full min-h-[124px] p-2.5 flex flex-col justify-between'
            : 'w-full min-h-[96px] p-2.5 flex flex-col justify-between'
        } ${
          isDropTarget
            ? 'border-amber-400 bg-amber-400/20 ring-2 ring-amber-400/50 scale-[1.02]'
            : isSelectedSource
              ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50 dark:bg-amber-500/15 ring-2 ring-[#C81E1E]/30 dark:ring-[#E5B94C]/40'
              : occupant
                ? isDraftNew
                  ? 'border-emerald-400 dark:border-emerald-500/60 bg-emerald-50/90 dark:bg-emerald-950/35 cursor-grab active:cursor-grabbing'
                  : isMovedStudent
                    ? 'border-amber-400 dark:border-amber-500/60 bg-amber-50/90 dark:bg-amber-950/30 cursor-grab active:cursor-grabbing'
                    : 'border-amber-300 dark:border-[#E5B94C]/45 bg-[#FEF9C3]/75 dark:bg-[#FACC15]/10 cursor-grab active:cursor-grabbing'
                : 'border-dashed border-slate-300 dark:border-white/20 bg-slate-50/80 dark:bg-white/[0.03] hover:border-amber-400 dark:hover:border-[#E5B94C]/60 cursor-pointer'
        }`}
      >
        {/* Top Yellow Workstation Bar Accent (Matches Room Sketch) */}
        <div className="flex items-center justify-between gap-1.5">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-black ${
              occupant
                ? 'bg-[#FACC15] text-[#090D16]'
                : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-neutral-300'
            }`}
          >
            PC {pc}
          </span>

          <div className="flex items-center gap-1">
            {isDraftNew && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-emerald-600 text-white">
                Draft
              </span>
            )}
            {isMovedStudent && (
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-500 text-[#090D16]">
                Moved
              </span>
            )}
            {occupant && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUnseatOccupant(pc);
                }}
                title="Remove from seat & return to New Applicants"
                aria-label={`Remove ${occupant.name} from PC ${pc}`}
                className="w-5 h-5 rounded-md bg-white/85 dark:bg-black/40 hover:bg-rose-500 hover:text-white text-slate-600 dark:text-slate-300 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {occupant ? (
          <div className="mt-2 flex items-center gap-2 min-w-0">
            {occupant.photoDataUrl ? (
              <img
                src={occupant.photoDataUrl}
                alt={occupant.name}
                className="w-8 h-8 rounded-lg object-cover border border-white/60 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-[#0E2240] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                {occupant.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                {occupant.name}
              </p>
              <p className="text-[10px] font-mono text-slate-500 dark:text-neutral-400 truncate">
                {occupant.code ? `${occupant.code} · ` : ''}
                {occupant.levelLabel}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex items-center justify-center text-center py-2">
            <span className="text-[10px] font-medium text-slate-400 dark:text-neutral-500">
              {selectedDragItem ? 'Tap / Drop here' : 'Empty Seat'}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header + Draft Save Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-[#E5B94C]">
            IDS Command Center · Lab Workstation Layout
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-white mt-0.5 flex items-center gap-2.5">
            <Armchair className="w-6 h-6 text-[#C81E1E] dark:text-[#E5B94C]" />
            <span>Seat Planner</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Drag applicants onto PC 1–9 seats or drag seated students to rearrange or swap positions before saving permanently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasUnsavedChanges && (
            <span className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/50 border border-amber-300/70 dark:border-amber-500/35 text-xs font-bold text-amber-800 dark:text-amber-300">
              Unsaved: {draftChanges.applicantPlacements.length} new ·{' '}
              {draftChanges.studentMoves.length} moved ·{' '}
              {draftChanges.studentUnseats.length} unseated
            </span>
          )}
          <button
            type="button"
            onClick={handleAutoFillBatch}
            disabled={unplacedApplicants.length === 0}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-amber-400 inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Auto-Seat Batch {selectedBatch}</span>
          </button>
          <button
            type="button"
            onClick={handleResetDraft}
            disabled={!hasUnsavedChanges}
            className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs font-semibold text-slate-600 dark:text-neutral-300 inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Draft</span>
          </button>
          <button
            type="button"
            onClick={handleSavePermanently}
            disabled={!hasUnsavedChanges}
            className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#090D16] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Permanently</span>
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
            className="text-[11px] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Slice Menu: Batch 1–9 */}
      <div className="bg-white dark:bg-[#1E1F20] p-2.5 rounded-2xl border border-slate-200 dark:border-white/10">
        <div
          role="tablist"
          aria-label="Batch Slice Menu"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {batchOccupancy.map((b) => {
            const active = selectedBatch === b.batch;
            return (
              <button
                key={b.batch}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedBatch(b.batch);
                  setSelectedDragItem(null);
                  setHoverPc(null);
                }}
                className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#090D16] shadow-xs'
                    : 'bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/10'
                }`}
              >
                <span>Batch {b.batch}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    active
                      ? 'bg-white/25 dark:bg-black/20 text-white dark:text-[#090D16]'
                      : 'bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {b.filled}/{b.total}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/[0.07] px-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-neutral-400">
          <span>
            <strong className="text-slate-800 dark:text-slate-200">
              Batch {selectedBatch}
            </strong>{' '}
            · {BATCH_TIME_MAP[selectedBatch]}
            {(selectedBatch === 1 || selectedBatch === 2) &&
              ' · Existing Batch 1–2 students loaded directly onto their seats'}
          </span>
          {selectedDragItem && (
            <span className="font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
              Selection active — click any seat to place or swap (click again to cancel)
            </span>
          )}
        </div>
      </div>

      {/* Main Split Workspace: Registered Applicants Pool + Room Floorplan */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Registered Applicants Waiting to be Seated (Also drop zone to unseat students) */}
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
          className={`xl:col-span-4 bg-white dark:bg-[#1E1F20] rounded-2xl border p-4 space-y-3.5 transition-all ${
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
            {placedSeatByApplicantId.size > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                {placedSeatByApplicantId.size} seated
              </span>
            )}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={applicantQuery}
              onChange={(e) => setApplicantQuery(e.target.value)}
              placeholder="Search applicant name or school..."
              className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {filteredApplicants.length === 0 && unseatedStudentsList.length === 0 ? (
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
                      className={`p-3 rounded-xl border flex items-center gap-3 transition-all cursor-grab active:cursor-grabbing ${
                        isSelected
                          ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50 dark:bg-amber-500/15 ring-2 ring-[#C81E1E]/25 dark:ring-[#E5B94C]/35'
                          : 'border-amber-400 dark:border-amber-500/60 bg-amber-50/70 dark:bg-amber-950/30'
                      }`}
                    >
                      <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                      {stu.photoDataUrl ? (
                        <img
                          src={stu.photoDataUrl}
                          alt={stu.name}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-[#0E2240] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                          {stu.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {stu.name}
                          </p>
                          {age !== null && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 text-[10px] font-mono font-bold text-amber-800 dark:text-amber-300 shrink-0">
                              Age {age}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                          {stu.schoolOrigin}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono text-amber-600 dark:text-[#E5B94C]">
                            {stu.studentCode}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-amber-600 text-white text-[9px] font-bold">
                            Returning to New Applicants (Draft)
                          </span>
                        </div>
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
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-[#C81E1E] dark:border-[#E5B94C] bg-amber-50 dark:bg-amber-500/15 ring-2 ring-[#C81E1E]/25 dark:ring-[#E5B94C]/35'
                        : placedSeat
                          ? 'border-emerald-400 dark:border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/40'
                          : 'border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#131314] hover:border-amber-400'
                    }`}
                  >
                    <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                    {app.photoDataUrl ? (
                      <img
                        src={app.photoDataUrl}
                        alt={app.name}
                        className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-lg bg-[#0E2240] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {app.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {app.name}
                        </p>
                        {age !== null && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 text-[10px] font-mono font-bold text-amber-800 dark:text-amber-300 shrink-0">
                            Age {age}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                        {app.schoolOrigin}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        {app.studentCode && (
                          <span className="text-[10px] font-mono text-amber-600 dark:text-[#E5B94C]">
                            {app.studentCode}
                          </span>
                        )}
                        {placedSeat && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold">
                            Seated · Batch {placedSeat.batch} · PC {placedSeat.pc}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              </>
            )}
          </div>
        </aside>

        {/* Right: Exact Room Floorplan Diagram (PC 4-9 Upper Room + PC 1-3 Lower Wall Desk) */}
        <section
          aria-label={`IDS Lab Room Floorplan Batch ${selectedBatch}`}
          className="xl:col-span-8 space-y-5"
        >
          {/* Upper Zone: PC 5, 4 (top), PC 6 (left), PC 9 (right), PC 7, 8 (bottom) */}
          <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border-2 border-slate-300 dark:border-white/20 p-4 sm:p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              <span>Main Lab Area (PC 4 – PC 9)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
              {/* Left Side Wall Station: PC 6 */}
              <div className="md:col-span-3 flex items-center">
                {renderSeatTile(6, 'vertical')}
              </div>

              {/* Center Island Columns: Top (5, 4) and Bottom (7, 8) */}
              <div className="md:col-span-6 flex flex-col justify-between gap-4">
                <div className="grid grid-cols-2 gap-3">
                  {renderSeatTile(5, 'horizontal')}
                  {renderSeatTile(4, 'horizontal')}
                </div>

                <div className="hidden md:flex items-center justify-center py-1.5 rounded-lg border border-dashed border-slate-200 dark:border-white/10 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-neutral-500">
                  Center Aisle
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {renderSeatTile(7, 'horizontal')}
                  {renderSeatTile(8, 'horizontal')}
                </div>
              </div>

              {/* Right Side Wall Station: PC 9 */}
              <div className="md:col-span-3 flex items-center">
                {renderSeatTile(9, 'vertical')}
              </div>
            </div>
          </div>

          {/* Lower Zone: PC 1, 2, 3 */}
          <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border-2 border-slate-300 dark:border-white/20 p-4 sm:p-6 space-y-3 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              <span>Front Row Desk (PC 1 – PC 3)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {renderSeatTile(1, 'horizontal')}
              {renderSeatTile(2, 'horizontal')}
              {renderSeatTile(3, 'horizontal')}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
