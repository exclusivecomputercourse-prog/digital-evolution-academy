import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileSpreadsheet,
  ListChecks,
  PlaySquare,
  Search,
  StickyNote,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { resolveStudentLearningTrack } from '../data/accelerateData';
import {
  MODUL_VIP_CURRICULUM_ITEMS,
  MODUL_VIP_DAFTAR_TUGAS_HEADERS,
  MODUL_VIP_DAFTAR_TUGAS_ITEMS,
  MODUL_VIP_HEADERS,
  MODUL_VIP_LATIHAN_GUIDES,
  MODUL_VIP_RUBRIK_ITEMS,
  MODUL_VIP_SHEET_META,
  MODUL_VIP_SIMULASI_HEADERS,
  MODUL_VIP_SIMULASI_ITEMS,
  MODUL_VIP_TEACHING_STAGES,
} from '../data/modulVipCurriculumData';
import { ModulVipChecklistState, StudentRecord } from '../types/lms';
import {
  getAssignedStudentIdsForModulItem,
  getModulVipEligibleStudents,
} from '../utils/modulVipCompetencies';

export type ModulVipTab =
  | 'kurikulum'
  | 'daftar-tugas'
  | 'simulasi'
  | 'rubrik'
  | 'panduan';

interface OwnerModulVipViewProps {
  checklistState: ModulVipChecklistState;
  students?: StudentRecord[];
  initialTab?: ModulVipTab;
  onToggleItem: (itemNo: string) => void;
  onUpdateNote: (itemNo: string, note: string) => void;
  onToggleItemStudent?: (itemNo: string, studentId: string) => void;
  onSetItemStudents?: (itemNo: string, studentIds: string[]) => void;
}

type KurikulumFilter =
  | 'all'
  | 'kurikulum'
  | 'operasional'
  | 'checked'
  | 'unchecked';
type PickerTrackFilter = 'all' | 'accelerate-vip' | 'accelerate';

interface StudentPickerTarget {
  key: string;
  title: string;
  subtitle?: string;
}

export const OwnerModulVipView: React.FC<OwnerModulVipViewProps> = ({
  checklistState,
  students = [],
  initialTab = 'kurikulum',
  onToggleItem,
  onUpdateNote,
  onToggleItemStudent,
  onSetItemStudents,
}) => {
  const [activeTab, setActiveTab] = useState<ModulVipTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [kurikulumFilter, setKurikulumFilter] = useState<KurikulumFilter>('all');
  const [selectedStageId, setSelectedStageId] = useState<string>('all');
  const [activeLatihanNum, setActiveLatihanNum] = useState<number | null>(null);
  const [activePickerTarget, setActivePickerTarget] =
    useState<StudentPickerTarget | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerTrackFilter, setPickerTrackFilter] =
    useState<PickerTrackFilter>('all');

  const eligibleStudents = useMemo(
    () => getModulVipEligibleStudents(students),
    [students]
  );

  const eligibleStudentMap = useMemo(
    () => new Map(eligibleStudents.map((s) => [s.id, s])),
    [eligibleStudents]
  );

  const uniqueAssignedStudentCount = useMemo(() => {
    const ids = new Set<string>();
    Object.values(checklistState.itemStudents ?? {}).forEach((list) => {
      if (!Array.isArray(list)) return;
      list.forEach((id) => {
        if (eligibleStudentMap.has(id)) {
          ids.add(id);
        }
      });
    });
    return ids.size;
  }, [checklistState.itemStudents, eligibleStudentMap]);

  const totalKurikulum = MODUL_VIP_CURRICULUM_ITEMS.length;
  const totalTugas = MODUL_VIP_DAFTAR_TUGAS_ITEMS.length;
  const totalSimulasi = MODUL_VIP_SIMULASI_ITEMS.length;
  const totalRubrik = MODUL_VIP_RUBRIK_ITEMS.length;

  const kurikulumChecked = useMemo(
    () =>
      MODUL_VIP_CURRICULUM_ITEMS.filter((i) =>
        Boolean(checklistState.checkedItems[i.no])
      ).length,
    [checklistState.checkedItems]
  );

  const tugasChecked = useMemo(
    () =>
      MODUL_VIP_DAFTAR_TUGAS_ITEMS.filter((i) =>
        Boolean(checklistState.checkedItems[i.kurikulumKey])
      ).length,
    [checklistState.checkedItems]
  );

  const simulasiChecked = useMemo(
    () =>
      MODUL_VIP_SIMULASI_ITEMS.filter((i) =>
        Boolean(checklistState.checkedItems[i.key])
      ).length,
    [checklistState.checkedItems]
  );

  const rubrikChecked = useMemo(
    () =>
      MODUL_VIP_RUBRIK_ITEMS.filter((i) =>
        Boolean(checklistState.checkedItems[i.key])
      ).length,
    [checklistState.checkedItems]
  );

  const mandatoryRubrikPassed = useMemo(
    () =>
      MODUL_VIP_RUBRIK_ITEMS.filter((i) => i.wajib).every((i) =>
        Boolean(checklistState.checkedItems[i.key])
      ),
    [checklistState.checkedItems]
  );

  const notedCount = useMemo(
    () =>
      Object.values(checklistState.notes).filter(
        (v) => typeof v === 'string' && v.trim().length > 0
      ).length,
    [checklistState.notes]
  );

  const filteredKurikulum = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MODUL_VIP_CURRICULUM_ITEMS.filter((item) => {
      if (kurikulumFilter === 'kurikulum' && item.section !== 'kurikulum')
        return false;
      if (kurikulumFilter === 'operasional' && item.section !== 'operasional')
        return false;
      if (
        kurikulumFilter === 'checked' &&
        !checklistState.checkedItems[item.no]
      )
        return false;
      if (
        kurikulumFilter === 'unchecked' &&
        checklistState.checkedItems[item.no]
      )
        return false;

      if (!q) return true;
      const noteText = checklistState.notes[item.no] ?? '';
      const assignedNames = getAssignedStudentIdsForModulItem(
        checklistState,
        item.no
      )
        .map((id) => eligibleStudentMap.get(id)?.name ?? '')
        .join(' ');
      return (
        item.no.toLowerCase().includes(q) ||
        item.kompetensi.toLowerCase().includes(q) ||
        item.materi.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        noteText.toLowerCase().includes(q) ||
        assignedNames.toLowerCase().includes(q)
      );
    });
  }, [
    searchQuery,
    kurikulumFilter,
    checklistState,
    eligibleStudentMap,
  ]);

  const filteredTugas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MODUL_VIP_DAFTAR_TUGAS_ITEMS.filter((item) => {
      if (
        kurikulumFilter === 'checked' &&
        !checklistState.checkedItems[item.kurikulumKey]
      )
        return false;
      if (
        kurikulumFilter === 'unchecked' &&
        checklistState.checkedItems[item.kurikulumKey]
      )
        return false;
      if (!q) return true;
      const noteText = checklistState.notes[item.kurikulumKey] ?? '';
      const assignedNames = getAssignedStudentIdsForModulItem(
        checklistState,
        item.kurikulumKey
      )
        .map((id) => eligibleStudentMap.get(id)?.name ?? '')
        .join(' ');
      return (
        item.no.toLowerCase().includes(q) ||
        item.fase.toLowerCase().includes(q) ||
        item.keterampilan.toLowerCase().includes(q) ||
        item.alatUtama.toLowerCase().includes(q) ||
        item.hasilLatihan.toLowerCase().includes(q) ||
        noteText.toLowerCase().includes(q) ||
        assignedNames.toLowerCase().includes(q)
      );
    });
  }, [
    searchQuery,
    kurikulumFilter,
    checklistState,
    eligibleStudentMap,
  ]);

  const filteredSimulasi = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MODUL_VIP_SIMULASI_ITEMS.filter((item) => {
      if (
        kurikulumFilter === 'checked' &&
        !checklistState.checkedItems[item.key]
      )
        return false;
      if (
        kurikulumFilter === 'unchecked' &&
        checklistState.checkedItems[item.key]
      )
        return false;
      if (!q) return true;
      const noteText = checklistState.notes[item.key] ?? '';
      const assignedNames = getAssignedStudentIdsForModulItem(
        checklistState,
        item.key
      )
        .map((id) => eligibleStudentMap.get(id)?.name ?? '')
        .join(' ');
      return (
        item.no.toLowerCase().includes(q) ||
        item.tugas.toLowerCase().includes(q) ||
        item.bukti.toLowerCase().includes(q) ||
        item.materiTerkait.toLowerCase().includes(q) ||
        noteText.toLowerCase().includes(q) ||
        assignedNames.toLowerCase().includes(q)
      );
    });
  }, [
    searchQuery,
    kurikulumFilter,
    checklistState,
    eligibleStudentMap,
  ]);

  const kurikulumByKey = useMemo(
    () => new Map(MODUL_VIP_CURRICULUM_ITEMS.map((item) => [item.no, item])),
    []
  );

  const simulasiByKey = useMemo(
    () => new Map(MODUL_VIP_SIMULASI_ITEMS.map((item) => [item.key, item])),
    []
  );

  const totalTeachingSteps = useMemo(
    () =>
      MODUL_VIP_TEACHING_STAGES.reduce(
        (sum, stage) => sum + stage.items.length,
        0
      ),
    []
  );

  const teachingStepsChecked = useMemo(
    () =>
      MODUL_VIP_TEACHING_STAGES.reduce(
        (sum, stage) =>
          sum +
          stage.items.filter((step) =>
            Boolean(checklistState.checkedItems[step.key])
          ).length,
        0
      ),
    [checklistState.checkedItems]
  );

  const activeLatihanGuide =
    activeLatihanNum !== null
      ? MODUL_VIP_LATIHAN_GUIDES[activeLatihanNum] ?? null
      : null;
  const activeDaftarTugasMeta = useMemo(
    () =>
      activeLatihanNum !== null
        ? MODUL_VIP_DAFTAR_TUGAS_ITEMS.find((t) => t.num === activeLatihanNum) ??
          null
        : null,
    [activeLatihanNum]
  );

  const handleOpenSimulasiRef = (refTarget: string) => {
    if (refTarget.toLowerCase().includes('latihan 27')) {
      setActiveLatihanNum(27);
      return;
    }
    if (/^P\d{2}$/i.test(refTarget)) {
      setActiveTab('kurikulum');
      setKurikulumFilter('operasional');
      setSearchQuery(refTarget.toUpperCase());
    }
  };

  const renderChecklistCell = (key: string, label: string) => {
    const checked = Boolean(checklistState.checkedItems[key]);
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={`Checklist ${label}`}
        onClick={() => onToggleItem(key)}
        className={`w-7 h-7 rounded-lg border inline-flex items-center justify-center transition-all cursor-pointer ${
          checked
            ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
            : 'bg-white dark:bg-white/[0.04] border-slate-300 dark:border-white/20 text-transparent hover:border-emerald-500'
        }`}
      >
        <Check className="w-4 h-4 stroke-[2.5]" />
      </button>
    );
  };

  const renderNoteCell = (key: string, label: string) => {
    const noteVal = checklistState.notes[key] ?? '';
    return (
      <textarea
        rows={2}
        value={noteVal}
        onChange={(e) => onUpdateNote(key, e.target.value)}
        placeholder="Tulis note..."
        aria-label={`Note untuk ${label}`}
        className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1119] px-2.5 py-1.5 text-[11px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-y"
      />
    );
  };

  const openStudentPicker = (
    key: string,
    title: string,
    subtitle?: string
  ) => {
    setPickerSearch('');
    setPickerTrackFilter('all');
    setActivePickerTarget({ key, title, subtitle });
  };

  const renderStudentAssignCell = (
    key: string,
    title: string,
    subtitle?: string
  ) => {
    const assignedStudents = getAssignedStudentIdsForModulItem(
      checklistState,
      key
    )
      .map((id) => eligibleStudentMap.get(id))
      .filter((stu): stu is StudentRecord => Boolean(stu));

    return (
      <div className="space-y-1.5">
        {assignedStudents.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {assignedStudents.map((stu) => {
              const isVip =
                resolveStudentLearningTrack(stu) === 'accelerate-vip';
              return (
                <span
                  key={`${key}-${stu.id}`}
                  className={`inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-full text-[10px] font-bold border max-w-[165px] ${
                    isVip
                      ? 'bg-violet-100/90 dark:bg-violet-950/60 border-violet-300 dark:border-violet-500/40 text-violet-800 dark:text-violet-200'
                      : 'bg-emerald-100/90 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
                  }`}
                  title={`${stu.name} (${isVip ? 'VIP' : 'Accelerate'})`}
                >
                  <span className="truncate">{stu.name}</span>
                  {onToggleItemStudent && (
                    <button
                      type="button"
                      onClick={() => onToggleItemStudent(key, stu.id)}
                      aria-label={`Hapus ${stu.name} dari ${title}`}
                      className="w-3.5 h-3.5 rounded-full hover:bg-black/15 dark:hover:bg-white/20 inline-flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        )}
        <button
          type="button"
          onClick={() => openStudentPicker(key, title, subtitle)}
          className="h-7 px-2.5 rounded-lg border border-dashed border-violet-300 dark:border-violet-500/45 bg-violet-50/70 dark:bg-violet-950/30 hover:bg-violet-100 dark:hover:bg-violet-900/45 text-[11px] font-bold text-violet-700 dark:text-violet-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <UserPlus className="w-3 h-3 shrink-0" />
          <span>Add Siswa</span>
          {assignedStudents.length > 0 && (
            <span className="px-1 py-0.2 rounded bg-violet-600 text-white text-[9px] font-mono">
              {assignedStudents.length}
            </span>
          )}
        </button>
      </div>
    );
  };

  const pickerAssignedIdSet = useMemo(() => {
    if (!activePickerTarget) return new Set<string>();
    return new Set(
      getAssignedStudentIdsForModulItem(checklistState, activePickerTarget.key)
    );
  }, [activePickerTarget, checklistState]);

  const filteredPickerStudents = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return eligibleStudents.filter((stu) => {
      const tr = resolveStudentLearningTrack(stu);
      if (pickerTrackFilter !== 'all' && tr !== pickerTrackFilter) {
        return false;
      }
      if (!q) return true;
      return (
        stu.name.toLowerCase().includes(q) ||
        stu.studentCode.toLowerCase().includes(q) ||
        `batch ${stu.batch}`.includes(q)
      );
    });
  }, [eligibleStudents, pickerSearch, pickerTrackFilter]);

  const handleSelectGroupInPicker = (mode: 'vip-only' | 'all-filtered' | 'clear') => {
    if (!activePickerTarget) return;
    if (mode === 'clear') {
      if (onSetItemStudents) {
        onSetItemStudents(activePickerTarget.key, []);
      } else if (onToggleItemStudent) {
        for (const id of pickerAssignedIdSet) {
          onToggleItemStudent(activePickerTarget.key, id);
        }
      }
      return;
    }

    const candidates =
      mode === 'vip-only'
        ? eligibleStudents.filter(
            (s) => resolveStudentLearningTrack(s) === 'accelerate-vip'
          )
        : filteredPickerStudents;
    const merged = Array.from(
      new Set([...pickerAssignedIdSet, ...candidates.map((s) => s.id)])
    );
    if (onSetItemStudents) {
      onSetItemStudents(activePickerTarget.key, merged);
    } else if (onToggleItemStudent) {
      for (const s of candidates) {
        if (!pickerAssignedIdSet.has(s.id)) {
          onToggleItemStudent(activePickerTarget.key, s.id);
        }
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Workbook Summary */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 dark:bg-[#E5B94C]/15 border border-amber-500/30 dark:border-[#E5B94C]/35 text-amber-700 dark:text-[#E5B94C] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-black tracking-[0.16em] uppercase text-amber-700 dark:text-[#E5B94C]">
                MODUL VIP · KURIKULUM ADMIN
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {MODUL_VIP_SHEET_META.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Checklist: {kurikulumChecked} / {totalKurikulum}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50 dark:bg-sky-950/30 text-xs font-bold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1.5">
              <PlaySquare className="w-4 h-4" />
              <span>
                Simulasi: {simulasiChecked} / {totalSimulasi}
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-xl border border-amber-200 dark:border-[#E5B94C]/30 bg-amber-50 dark:bg-[#E5B94C]/10 text-xs font-bold text-amber-800 dark:text-[#E5B94C] inline-flex items-center gap-1.5">
              <StickyNote className="w-4 h-4" />
              <span>Note: {notedCount}</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl border border-violet-200 dark:border-violet-500/35 bg-violet-50 dark:bg-violet-950/35 text-xs font-bold text-violet-700 dark:text-violet-200 inline-flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>
                Accel/VIP: {uniqueAssignedStudentCount}/{eligibleStudents.length} Siswa
              </span>
            </div>
          </div>
        </div>

        {/* Sheet Tabs + Search/Filter */}
        <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center gap-2">
          {(
            [
              {
                id: 'kurikulum',
                label: `Kurikulum Admin (${totalKurikulum})`,
                icon: FileSpreadsheet,
              },
              {
                id: 'panduan',
                label: `Panduan Mengajar 5 Tahap (${teachingStepsChecked}/${totalTeachingSteps})`,
                icon: Compass,
              },
              {
                id: 'daftar-tugas',
                label: `Daftar Tugas Excel (${tugasChecked}/${totalTugas})`,
                icon: ListChecks,
              },
              {
                id: 'simulasi',
                label: `Simulasi Admin (${simulasiChecked}/${totalSimulasi})`,
                icon: PlaySquare,
              },
              {
                id: 'rubrik',
                label: `Rubrik Ujian 37 (${rubrikChecked}/${totalRubrik})`,
                icon: ClipboardCheck,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchQuery('');
                  if (tab.id !== 'kurikulum') setKurikulumFilter('all');
                }}
                className={`h-9 px-3.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#E5B94C] dark:text-[#131314] dark:border-[#E5B94C]'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab !== 'rubrik' && (
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari No., Kompetensi, Materi, Detail, atau Note..."
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(activeTab === 'kurikulum'
                ? ([
                    { id: 'all', label: `Semua (${totalKurikulum})` },
                    { id: 'kurikulum', label: 'Utama (01–12)' },
                    { id: 'operasional', label: 'Operasional (P01–P25)' },
                    { id: 'checked', label: `Ceklis (${kurikulumChecked})` },
                    {
                      id: 'unchecked',
                      label: `Belum (${totalKurikulum - kurikulumChecked})`,
                    },
                  ] as const)
                : ([
                    { id: 'all', label: 'Semua' },
                    { id: 'checked', label: 'Sudah Ceklis' },
                    { id: 'unchecked', label: 'Belum Ceklis' },
                  ] as const)
              ).map((tab) => {
                const active = kurikulumFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setKurikulumFilter(tab.id)}
                    className={`h-8 px-3 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-[#E5B94C]'
                        : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: KURIKULUM ADMIN (71) */}
      {activeTab === 'kurikulum' && (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] overflow-hidden">
          <div className="overflow-x-auto max-h-[calc(100vh-16rem)]">
            <table className="w-full text-left border-collapse min-w-[1120px]">
              <thead className="sticky top-0 z-10 bg-slate-900 text-white dark:bg-[#0D1119] border-b border-slate-700/80">
                <tr>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-20">
                    {MODUL_VIP_HEADERS[0]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-44">
                    {MODUL_VIP_HEADERS[1]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                    {MODUL_VIP_HEADERS[2]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider">
                    {MODUL_VIP_HEADERS[3]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                    Siswa (Accel / VIP)
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider text-center w-24">
                    Checklist
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-60">
                    Note
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/10 text-xs">
                {filteredKurikulum.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-slate-500 dark:text-slate-400"
                    >
                      Tidak ada baris kurikulum yang cocok dengan filter atau
                      pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredKurikulum.map((item, idx) => {
                    const prevItem = idx > 0 ? filteredKurikulum[idx - 1] : null;
                    const showOperasionalDivider =
                      item.section === 'operasional' &&
                      (!prevItem || prevItem.section !== 'operasional');
                    const checked = Boolean(
                      checklistState.checkedItems[item.no]
                    );

                    return (
                      <React.Fragment key={item.no}>
                        {showOperasionalDivider && (
                          <tr className="bg-[#086D69] text-white">
                            <td
                              colSpan={7}
                              className="py-2 px-3 text-[11px] font-bold tracking-wide"
                            >
                              {MODUL_VIP_SHEET_META.operasionalBanner}
                            </td>
                          </tr>
                        )}
                        <tr
                          className={`align-top transition-colors ${
                            checked
                              ? 'bg-emerald-50/60 dark:bg-emerald-950/20'
                              : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.02]'
                          }`}
                        >
                          <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            {item.no}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-100">
                            {item.kompetensi}
                          </td>
                          <td className="py-3 px-3">
                            {item.latihanNum !== null ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setActiveLatihanNum(item.latihanNum)
                                }
                                title="Klik untuk melihat Langkah 1–3, Cek hasil, dan Petunjuk"
                                className="text-left font-semibold text-blue-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                <span>{item.materi}</span>
                              </button>
                            ) : (
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {item.materi}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.detail}
                          </td>
                          <td className="py-2.5 px-3">
                            {renderStudentAssignCell(
                              item.no,
                              `${item.no} · ${item.materi}`,
                              item.kompetensi
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {renderChecklistCell(
                              item.no,
                              `${item.no} ${item.materi}`
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {renderNoteCell(
                              item.no,
                              `${item.no} ${item.materi}`
                            )}
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-black/20 px-4 py-2.5 space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">
              {MODUL_VIP_SHEET_META.penilaianNote}
            </p>
            <p>{MODUL_VIP_SHEET_META.pengayaanNote}</p>
          </div>
        </div>
      )}

      {/* TAB 2: DAFTAR TUGAS 37 EXCEL (LINKED 1:1 TO 05.01–05.37) */}
      {activeTab === 'daftar-tugas' && (
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] overflow-hidden">
          <div className="overflow-x-auto max-h-[calc(100vh-16rem)]">
            <table className="w-full text-left border-collapse min-w-[1120px]">
              <thead className="sticky top-0 z-10 bg-slate-900 text-white dark:bg-[#0D1119] border-b border-slate-700/80">
                <tr>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-16">
                    {MODUL_VIP_DAFTAR_TUGAS_HEADERS[0]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                    {MODUL_VIP_DAFTAR_TUGAS_HEADERS[1]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-44">
                    {MODUL_VIP_DAFTAR_TUGAS_HEADERS[2]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider">
                    {MODUL_VIP_DAFTAR_TUGAS_HEADERS[3]}
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                    Siswa (Accel / VIP)
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider text-center w-24">
                    Checklist
                  </th>
                  <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-60">
                    Note
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/10 text-xs">
                {filteredTugas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-slate-500 dark:text-slate-400"
                    >
                      Tidak ada tugas latihan Excel yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredTugas.map((item, idx) => {
                    const prevFase = idx > 0 ? filteredTugas[idx - 1].fase : '';
                    const showPhaseHeader = item.fase !== prevFase;
                    const checked = Boolean(
                      checklistState.checkedItems[item.kurikulumKey]
                    );

                    return (
                      <React.Fragment key={item.no}>
                        {showPhaseHeader && (
                          <tr className="bg-[#086D69] text-white">
                            <td
                              colSpan={7}
                              className="py-2 px-3 text-[11px] font-bold tracking-wide"
                            >
                              {item.fase}
                            </td>
                          </tr>
                        )}
                        <tr
                          className={`align-top transition-colors ${
                            checked
                              ? 'bg-emerald-50/60 dark:bg-emerald-950/20'
                              : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.02]'
                          }`}
                        >
                          <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-200">
                            {item.no}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => setActiveLatihanNum(item.num)}
                              className="text-left font-semibold text-blue-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-75" />
                              <span>{item.keterampilan}</span>
                            </button>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-200">
                            {item.alatUtama}
                          </td>
                          <td className="py-3 px-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.hasilLatihan}
                          </td>
                          <td className="py-2.5 px-3">
                            {renderStudentAssignCell(
                              item.kurikulumKey,
                              `Latihan ${item.no} · ${item.keterampilan}`,
                              item.fase
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {renderChecklistCell(
                              item.kurikulumKey,
                              `Latihan ${item.no} ${item.keterampilan}`
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {renderNoteCell(
                              item.kurikulumKey,
                              `Latihan ${item.no} ${item.keterampilan}`
                            )}
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SIMULASI ADMIN 17 LANGKAH */}
      {activeTab === 'simulasi' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-teal-200 dark:border-teal-500/30 bg-teal-50/70 dark:bg-teal-950/20 p-4 space-y-1.5">
            <div className="text-[11px] font-black tracking-wider uppercase text-teal-800 dark:text-teal-300">
              {MODUL_VIP_SHEET_META.simulasiTitle}
            </div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
              {MODUL_VIP_SHEET_META.simulasiScenario}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {MODUL_VIP_SHEET_META.simulasiNote}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] overflow-hidden">
            <div className="overflow-x-auto max-h-[calc(100vh-19rem)]">
              <table className="w-full text-left border-collapse min-w-[1120px]">
                <thead className="sticky top-0 z-10 bg-slate-900 text-white dark:bg-[#0D1119] border-b border-slate-700/80">
                  <tr>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-16">
                      {MODUL_VIP_SIMULASI_HEADERS[0]}
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-48">
                      {MODUL_VIP_SIMULASI_HEADERS[1]}
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider">
                      {MODUL_VIP_SIMULASI_HEADERS[2]}
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-32">
                      {MODUL_VIP_SIMULASI_HEADERS[3]}
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                      Siswa (Accel / VIP)
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider text-center w-24">
                      Checklist
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-60">
                      Note
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10 text-xs">
                  {filteredSimulasi.map((item) => {
                    const checked = Boolean(
                      checklistState.checkedItems[item.key]
                    );
                    return (
                      <tr
                        key={item.key}
                        className={`align-top transition-colors ${
                          checked
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/20'
                            : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-200">
                          {item.no}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-100">
                          {item.tugas}
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.bukti}
                        </td>
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenSimulasiRef(item.refTarget)
                            }
                            className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-500/30 text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/50 cursor-pointer"
                          >
                            {item.materiTerkait}
                          </button>
                        </td>
                        <td className="py-2.5 px-3">
                          {renderStudentAssignCell(
                            item.key,
                            `Simulasi ${item.no} · ${item.tugas}`,
                            item.materiTerkait
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {renderChecklistCell(
                            item.key,
                            `Simulasi ${item.no} ${item.tugas}`
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {renderNoteCell(
                            item.key,
                            `Simulasi ${item.no} ${item.tugas}`
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RUBRIK UJIAN AKHIR LATIHAN 37 */}
      {activeTab === 'rubrik' && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-amber-200 dark:border-[#E5B94C]/35 bg-amber-50/70 dark:bg-[#1E1A10] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-black tracking-wider uppercase text-amber-800 dark:text-[#E5B94C]">
                {MODUL_VIP_SHEET_META.rubrikTitle}
              </div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {MODUL_VIP_SHEET_META.rubrikTargetNote}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    rubrikChecked >= 9 && mandatoryRubrikPassed
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Skor Simulasi: {rubrikChecked * 10} / 100
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                    mandatoryRubrikPassed
                      ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {!mandatoryRubrikPassed && (
                    <AlertCircle className="w-3 h-3" />
                  )}
                  <span>
                    Syarat Wajib (1, 3, 6):{' '}
                    {mandatoryRubrikPassed ? 'Terpenuhi' : 'Belum Lengkap'}
                  </span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveLatihanNum(37)}
              className="h-9 px-3.5 rounded-xl bg-slate-900 dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Buka Soal &amp; Langkah Latihan 37</span>
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead className="bg-slate-900 text-white dark:bg-[#0D1119] border-b border-slate-700/80">
                  <tr>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-16">
                      No.
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-28">
                      Status
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider">
                      Kriteria Penilaian Mentor (Latihan 37)
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider text-center w-24">
                      Checklist
                    </th>
                    <th className="py-3 px-3 text-[11px] font-bold uppercase tracking-wider w-64">
                      Note
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/10 text-xs">
                  {MODUL_VIP_RUBRIK_ITEMS.map((item) => {
                    const checked = Boolean(
                      checklistState.checkedItems[item.key]
                    );
                    return (
                      <tr
                        key={item.key}
                        className={`align-top transition-colors ${
                          checked
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/20'
                            : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.02]'
                        }`}
                      >
                        <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-200">
                          {item.num}
                        </td>
                        <td className="py-3 px-3">
                          {item.wajib ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                              Wajib
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                              Standar
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-700 dark:text-slate-200 leading-relaxed">
                          {item.kriteria}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {renderChecklistCell(
                            item.key,
                            `Rubrik Butir ${item.num}`
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {renderNoteCell(item.key, `Rubrik Butir ${item.num}`)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PANDUAN MENGAJAR URUT (5 TAHAP) */}
      {activeTab === 'panduan' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 dark:border-[#E5B94C]/35 bg-amber-50/75 dark:bg-[#1E1A10] p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
              <div>
                <div className="text-[11px] font-black tracking-wider uppercase text-amber-800 dark:text-[#E5B94C]">
                  ALUR MENGAJAR TERURUT · PRA-EXCEL HINGGA SIMULASI KANTOR (5 TAHAP)
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                  Panduan ini menyusun ulang seluruh <strong>{totalTeachingSteps}</strong> materi{' '}
                  (<strong>01–12</strong> utama, <strong>37</strong> Latihan Excel,{' '}
                  <strong>P01–P25</strong> operasional, &amp; <strong>17</strong> Simulasi Admin) sesuai urutan prasyarat mengajar. Status{' '}
                  <strong>Checklist</strong>, <strong>Note</strong>, dan <strong>Add Siswa</strong> tersinkron langsung dengan tab lainnya.
                </p>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#131926] border border-amber-300/80 dark:border-[#E5B94C]/30 text-xs font-bold text-amber-800 dark:text-[#E5B94C] shrink-0">
                Progres Panduan: {teachingStepsChecked} / {totalTeachingSteps} Selesai
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedStageId('all')}
                className={`h-8 px-3 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                  selectedStageId === 'all'
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-[#E5B94C] dark:text-[#131314] dark:border-[#E5B94C]'
                    : 'bg-white dark:bg-[#131926] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                }`}
              >
                Semua 5 Tahap ({totalTeachingSteps})
              </button>
              {MODUL_VIP_TEACHING_STAGES.map((stage) => {
                const doneCount = stage.items.filter((st) =>
                  Boolean(checklistState.checkedItems[st.key])
                ).length;
                const active = selectedStageId === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setSelectedStageId(stage.id)}
                    className={`h-8 px-3 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:border-teal-500'
                        : 'bg-white dark:bg-[#131926] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                    }`}
                  >
                    Tahap {stage.stageNumber} ({doneCount}/{stage.items.length})
                  </button>
                );
              })}
            </div>
          </div>

          {MODUL_VIP_TEACHING_STAGES.filter(
            (stage) => selectedStageId === 'all' || stage.id === selectedStageId
          ).map((stage) => {
            const q = searchQuery.trim().toLowerCase();
            const stageDoneCount = stage.items.filter((st) =>
              Boolean(checklistState.checkedItems[st.key])
            ).length;

            const resolvedRows = stage.items
              .map((step, stepIdx) => {
                const cur = kurikulumByKey.get(step.key);
                const sim = simulasiByKey.get(step.key);
                const code = cur?.no ?? sim?.no ?? step.key;
                const domain = cur
                  ? cur.section === 'operasional'
                    ? `Operasional · ${cur.kompetensi}`
                    : cur.kompetensi
                  : `Simulasi Admin · ${sim?.materiTerkait ?? ''}`;
                const title = cur?.materi ?? sim?.tugas ?? step.key;
                const detail = cur?.detail ?? sim?.bukti ?? '';
                const latihanNum = cur?.latihanNum ?? null;
                return {
                  stepIdx: stepIdx + 1,
                  key: step.key,
                  code,
                  domain,
                  title,
                  detail,
                  latihanNum,
                  badge: step.badge,
                  mentorNote: step.mentorNote,
                };
              })
              .filter((row) => {
                const isChecked = Boolean(checklistState.checkedItems[row.key]);
                if (kurikulumFilter === 'checked' && !isChecked) return false;
                if (kurikulumFilter === 'unchecked' && isChecked) return false;
                if (!q) return true;
                const noteText = checklistState.notes[row.key] ?? '';
                const assignedNames = getAssignedStudentIdsForModulItem(
                  checklistState,
                  row.key
                )
                  .map((id) => eligibleStudentMap.get(id)?.name ?? '')
                  .join(' ');
                return (
                  row.key.toLowerCase().includes(q) ||
                  row.code.toLowerCase().includes(q) ||
                  row.domain.toLowerCase().includes(q) ||
                  row.title.toLowerCase().includes(q) ||
                  row.detail.toLowerCase().includes(q) ||
                  (row.mentorNote ?? '').toLowerCase().includes(q) ||
                  noteText.toLowerCase().includes(q) ||
                  assignedNames.toLowerCase().includes(q)
                );
              });

            if ((q || kurikulumFilter !== 'all') && resolvedRows.length === 0) {
              return null;
            }

            return (
              <section
                key={stage.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] overflow-hidden"
              >
                <div className="p-4 sm:p-5 bg-slate-50/90 dark:bg-[#0D1119] border-b border-slate-200 dark:border-white/10 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        {stage.focusLabel}
                      </div>
                      <h2 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                        {stage.title}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {stage.id === 'tahap-4' && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('rubrik')}
                          className="h-8 px-3 rounded-lg bg-amber-500/15 border border-amber-500/35 text-[11px] font-bold text-amber-800 dark:text-[#E5B94C] hover:bg-amber-500/25 cursor-pointer"
                        >
                          Buka Rubrik Ujian 37 →
                        </button>
                      )}
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          stageDoneCount === stage.items.length
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {stageDoneCount} / {stage.items.length} Selesai
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {stage.summary}
                  </p>

                  <div className="rounded-xl border border-teal-200/80 dark:border-teal-500/30 bg-teal-50/70 dark:bg-teal-950/20 px-3.5 py-2.5 text-[11.5px] text-teal-950 dark:text-teal-200 leading-relaxed">
                    <strong>Panduan Mentor:</strong> {stage.mentorGuidance}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[1120px]">
                    <thead className="bg-slate-900 text-white dark:bg-[#0D1119] border-b border-slate-700/80">
                      <tr>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider w-16">
                          Urut
                        </th>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider w-24">
                          Kode
                        </th>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                          Materi &amp; Domain
                        </th>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider">
                          Pokok Bahasan &amp; Catatan Urutan
                        </th>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                          Siswa (Accel / VIP)
                        </th>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider text-center w-24">
                          Checklist
                        </th>
                        <th className="py-2.5 px-3 text-[11px] font-bold uppercase tracking-wider w-56">
                          Note
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-white/10 text-xs">
                      {resolvedRows.map((row) => {
                        const checked = Boolean(
                          checklistState.checkedItems[row.key]
                        );
                        return (
                          <tr
                            key={`${stage.id}-${row.key}`}
                            className={`align-top transition-colors ${
                              checked
                                ? 'bg-emerald-50/60 dark:bg-emerald-950/20'
                                : 'hover:bg-slate-50/80 dark:hover:bg-white/[0.02]'
                            }`}
                          >
                            <td className="py-3 px-3 font-mono font-bold text-slate-500 dark:text-slate-400">
                              #{row.stepIdx}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                              {row.key}
                            </td>
                            <td className="py-3 px-3 space-y-1">
                              <div className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
                                {row.domain}
                              </div>
                              {row.latihanNum !== null ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveLatihanNum(row.latihanNum)
                                  }
                                  title="Klik untuk membuka Langkah 1–3, Cek hasil, dan Petunjuk"
                                  className="text-left font-bold text-blue-700 dark:text-sky-300 hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-75" />
                                  <span>{row.title}</span>
                                </button>
                              ) : (
                                <div className="font-bold text-slate-800 dark:text-slate-100">
                                  {row.title}
                                </div>
                              )}
                              {row.badge && (
                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-[#E5B94C] border border-amber-500/30">
                                  {row.badge}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 space-y-1.5">
                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                {row.detail}
                              </p>
                              {row.mentorNote && (
                                <p className="text-[11px] font-medium text-teal-800 dark:text-teal-300 bg-teal-50/70 dark:bg-teal-950/25 border border-teal-200/70 dark:border-teal-500/25 rounded-lg px-2.5 py-1.5">
                                  <strong>Tips Urutan:</strong> {row.mentorNote}
                                </p>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              {renderStudentAssignCell(
                                row.key,
                                `${row.key} · ${row.title}`,
                                row.domain
                              )}
                            </td>
                            <td className="py-3 px-3 text-center">
                              {renderChecklistCell(
                                row.key,
                                `${row.key} ${row.title}`
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              {renderNoteCell(
                                row.key,
                                `${row.key} ${row.title}`
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* DETAIL LATIHAN 01–37 MODAL */}
      {activeLatihanGuide && activeLatihanNum !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Panduan Latihan ${activeLatihanGuide.num}`}
        >
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131926] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-start justify-between gap-3 bg-slate-900 text-white">
              <div>
                <div className="text-[11px] font-black tracking-[0.16em] uppercase text-[#E5B94C]">
                  LATIHAN {String(activeLatihanGuide.num).padStart(2, '0')} / 37
                  {activeDaftarTugasMeta ? ` · ${activeDaftarTugasMeta.alatUtama}` : ''}
                </div>
                <h2 className="text-base sm:text-lg font-bold mt-0.5">
                  {activeLatihanGuide.title}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {activeLatihanGuide.goal}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLatihanNum(null)}
                aria-label="Tutup panduan latihan"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {activeDaftarTugasMeta && (
                <div className="px-3 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-500/30 text-[11px] font-bold text-teal-800 dark:text-teal-300">
                  {activeDaftarTugasMeta.fase}
                </div>
              )}

              <div className="space-y-2.5">
                {activeLatihanGuide.steps.map((step) => (
                  <div
                    key={step.label}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] p-3"
                  >
                    <div className="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400">
                      {step.label}
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 p-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Cek Hasil
                  </div>
                  <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeLatihanGuide.cekHasil}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-200 dark:border-[#E5B94C]/30 bg-amber-50/70 dark:bg-[#E5B94C]/10 p-3">
                  <div className="text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-[#E5B94C]">
                    Petunjuk
                  </div>
                  <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeLatihanGuide.petunjuk}
                  </p>
                </div>
              </div>

              {/* Quick Checklist & Note inside Modal (synced to curriculum key) */}
              {(() => {
                const syncKey =
                  activeDaftarTugasMeta?.kurikulumKey ??
                  `07.${String(activeLatihanGuide.num).padStart(2, '0')}`;
                const checked = Boolean(checklistState.checkedItems[syncKey]);
                return (
                  <div className="rounded-xl border border-slate-200 dark:border-white/10 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        Status Checklist &amp; Note Owner ({syncKey})
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleItem(syncKey)}
                        className={`h-7 px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          checked
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{checked ? 'Sudah Diceklis' : 'Tandai Selesai'}</span>
                      </button>
                    </div>
                    {renderNoteCell(syncKey, activeLatihanGuide.title)}
                    <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-1.5">
                      <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        Siswa Accelerate &amp; VIP (Auto-Kompetensi Sertifikat)
                      </span>
                      {renderStudentAssignCell(
                        syncKey,
                        activeLatihanGuide.title,
                        `Latihan ${String(activeLatihanGuide.num).padStart(2, '0')}`
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1119] flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeLatihanNum <= 1}
                onClick={() =>
                  setActiveLatihanNum((n) => (n && n > 1 ? n - 1 : n))
                }
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={activeLatihanNum >= 37}
                onClick={() =>
                  setActiveLatihanNum((n) => (n && n < 37 ? n + 1 : n))
                }
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Latihan Berikutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD SISWA PICKER MODAL (ACCELERATE & VIP ONLY) */}
      {activePickerTarget && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Add Siswa ke ${activePickerTarget.title}`}
          onClick={() => setActivePickerTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131926] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 bg-slate-900 text-white flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-black tracking-[0.16em] uppercase text-violet-300">
                  ADD SISWA KE MATERI · {activePickerTarget.key}
                </div>
                <h2 className="text-sm sm:text-base font-bold mt-0.5 leading-snug">
                  {activePickerTarget.title}
                </h2>
                {activePickerTarget.subtitle && (
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {activePickerTarget.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActivePickerTarget(null)}
                aria-label="Tutup pemilih siswa"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 border-b border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#0D1119]/60">
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                Menampilkan khusus siswa jalur <strong>Accelerate</strong> dan{' '}
                <strong>Accelerate VIP</strong>. Materi yang dipilih otomatis
                mengisi daftar <strong>Kompetensi Teruji</strong> pada sertifikat
                siswa.
              </p>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Cari nama, kode IDS, atau batch siswa..."
                  className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131926] text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: `Semua (${eligibleStudents.length})` },
                      {
                        id: 'accelerate-vip',
                        label: `VIP (${
                          eligibleStudents.filter(
                            (s) =>
                              resolveStudentLearningTrack(s) ===
                              'accelerate-vip'
                          ).length
                        })`,
                      },
                      {
                        id: 'accelerate',
                        label: `Accelerate (${
                          eligibleStudents.filter(
                            (s) =>
                              resolveStudentLearningTrack(s) === 'accelerate'
                          ).length
                        })`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPickerTrackFilter(tab.id)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        pickerTrackFilter === tab.id
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {eligibleStudents.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectGroupInPicker('vip-only')}
                      className="h-7 px-2 rounded-lg border border-violet-300 dark:border-violet-500/40 bg-violet-50 dark:bg-violet-950/40 text-[10px] font-bold text-violet-700 dark:text-violet-200 hover:bg-violet-100 cursor-pointer"
                    >
                      + Semua VIP
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectGroupInPicker('clear')}
                      className="h-7 px-2 rounded-lg border border-slate-200 dark:border-white/10 text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      Kosongkan
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {filteredPickerStudents.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-white/10 rounded-xl">
                  {eligibleStudents.length === 0
                    ? 'Belum ada siswa terdaftar di jalur Accelerate atau Accelerate VIP.'
                    : 'Tidak ada siswa Accelerate / VIP yang cocok dengan pencarian.'}
                </div>
              ) : (
                filteredPickerStudents.map((stu) => {
                  const isAssigned = pickerAssignedIdSet.has(stu.id);
                  const isVip =
                    resolveStudentLearningTrack(stu) === 'accelerate-vip';
                  return (
                    <button
                      key={`picker-${stu.id}`}
                      type="button"
                      onClick={() =>
                        onToggleItemStudent?.(activePickerTarget.key, stu.id)
                      }
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isAssigned
                          ? isVip
                            ? 'border-violet-400 dark:border-violet-500/60 bg-violet-50/90 dark:bg-violet-950/45'
                            : 'border-emerald-400 dark:border-emerald-500/60 bg-emerald-50/90 dark:bg-emerald-950/40'
                          : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            isAssigned
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-white/25 bg-white dark:bg-white/[0.04] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </div>
                        {stu.photoDataUrl ? (
                          <img
                            src={stu.photoDataUrl}
                            alt={stu.name}
                            className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-[#0D274A] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {stu.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {stu.name}
                          </p>
                          <p className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 truncate">
                            {stu.studentCode} · Batch {stu.batch} · PC-{String(stu.pcNumber).padStart(2, '0')}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                          isVip
                            ? 'bg-violet-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {isVip ? 'VIP' : 'ACCEL'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-3 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1119] flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {pickerAssignedIdSet.size} siswa dipilih pada materi ini
              </span>
              <button
                type="button"
                onClick={() => setActivePickerTarget(null)}
                className="h-8 px-4 rounded-xl bg-slate-900 dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-bold cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
