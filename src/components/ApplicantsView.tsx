import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Database,
  Download,
  ExternalLink,
  Eye,
  Filter,
  Globe,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import { resolveStudentLearningTrack } from '../data/accelerateData';
import {
  BATCH_LIST,
  BATCH_TIME_MAP,
  CURRICULUM_LEVELS,
  MAX_LAB_PC,
  ONLINE_BATCH_NUMBER,
  formatBatchLabel,
} from '../data/mockData';
import { ApplicantRecord, BatchNumber, LearningTrack, StudentRecord } from '../types/lms';
import {
  evaluateStudentSubscription,
  formatSubscriptionDateId,
} from '../utils/subscription';
import { computeAgeFromBirthDate } from '../utils/seatPlanner';

const ASSIGNABLE_BATCHES: BatchNumber[] = [
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  ONLINE_BATCH_NUMBER,
];

interface ApplicantsViewProps {
  applicants: ApplicantRecord[];
  students: StudentRecord[];
  initialSubMenu?: 'pendaftar' | 'database-siswa';
  onVerifyApplicant: (applicantId: string) => void;
  onAssignApplicantToBatch: (
    applicantId: string,
    assignment: { batch: BatchNumber; pcNumber: number; initialLevel: number }
  ) => void;
  onDeleteApplicant: (applicantId: string) => void;
  onViewPublicReport?: (studentId: string) => void;
  onPreviewStudent?: (studentId: string) => void;
  onRenewSubscription?: (studentId: string) => void;
  onChangeStudentLearningTrack?: (studentId: string, nextTrack: LearningTrack) => void;
  onDeleteStudent?: (studentId: string) => void;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

type StudentColumnKey =
  | 'name'
  | 'studentCode'
  | 'batch'
  | 'pc'
  | 'schedule'
  | 'level'
  | 'track'
  | 'score'
  | 'birthPlace'
  | 'birthDate'
  | 'age'
  | 'phoneNumber'
  | 'email'
  | 'schoolOrigin'
  | 'gradeClass'
  | 'parentName'
  | 'parentPhoneNumber'
  | 'address'
  | 'modeSubs'
  | 'createdAt';

const STUDENT_COLUMN_LABELS: Record<StudentColumnKey, string> = {
  name: 'Student Name',
  studentCode: 'ID',
  batch: 'Batch',
  pc: 'PC',
  schedule: 'Schedule',
  level: 'Level',
  track: 'Track',
  score: 'Score',
  birthPlace: 'Birth Place',
  birthDate: 'Birth Date',
  age: 'Age',
  phoneNumber: 'Student Phone',
  email: 'Email',
  schoolOrigin: 'School',
  gradeClass: 'Grade',
  parentName: 'Parent Name',
  parentPhoneNumber: 'Parent Phone',
  address: 'Address',
  modeSubs: 'Mode & Subs',
  createdAt: 'Registered At',
};

const SCROLLABLE_STUDENT_COLUMNS: Array<{
  key: StudentColumnKey;
  label: string;
}> = [
  { key: 'studentCode', label: 'ID' },
  { key: 'batch', label: 'Batch' },
  { key: 'pc', label: 'PC' },
  { key: 'schedule', label: 'Schedule' },
  { key: 'level', label: 'Level' },
  { key: 'track', label: 'Track' },
  { key: 'score', label: 'Score' },
  { key: 'birthPlace', label: 'Birth Place' },
  { key: 'birthDate', label: 'Birth Date' },
  { key: 'age', label: 'Age' },
  { key: 'phoneNumber', label: 'Student Phone' },
  { key: 'email', label: 'Email' },
  { key: 'schoolOrigin', label: 'School' },
  { key: 'gradeClass', label: 'Grade' },
  { key: 'parentName', label: 'Parent Name' },
  { key: 'parentPhoneNumber', label: 'Parent Phone' },
  { key: 'address', label: 'Address' },
  { key: 'modeSubs', label: 'Mode & Subs' },
  { key: 'createdAt', label: 'Registered At' },
];

function getStudentColumnValue(
  stu: StudentRecord,
  key: StudentColumnKey
): { label: string; sortValue: string | number } {
  switch (key) {
    case 'name':
      return { label: stu.name || '(Blank)', sortValue: stu.name.toLowerCase() };
    case 'studentCode':
      return {
        label: stu.studentCode || '(Blank)',
        sortValue: stu.studentCode.toLowerCase(),
      };
    case 'batch':
      return { label: formatBatchLabel(stu.batch), sortValue: stu.batch };
    case 'pc': {
      const pcLabel =
        stu.batch === ONLINE_BATCH_NUMBER || stu.learningMode === 'online'
          ? 'Online'
          : `PC-${String(stu.pcNumber).padStart(2, '0')}`;
      return {
        label: pcLabel,
        sortValue:
          stu.batch === ONLINE_BATCH_NUMBER || stu.learningMode === 'online'
            ? 999
            : stu.pcNumber,
      };
    }
    case 'schedule':
      return {
        label: BATCH_TIME_MAP[stu.batch] || '(Blank)',
        sortValue: BATCH_TIME_MAP[stu.batch] || '',
      };
    case 'level': {
      const lvlLabel = stu.graduated ? 'Graduated 10/10' : `Level ${stu.level}`;
      return {
        label: lvlLabel,
        sortValue: stu.graduated ? 99 : stu.level,
      };
    }
    case 'track': {
      const track = resolveStudentLearningTrack(stu);
      const trackLabel =
        track === 'accelerate-vip'
          ? 'Accelerate VIP (Progress)'
          : track === 'accelerate'
            ? 'Accelerate (4 Tiers)'
            : 'Regular (L0–10)';
      return { label: trackLabel, sortValue: trackLabel };
    }
    case 'score':
      return { label: `${stu.score}%`, sortValue: stu.score };
    case 'birthPlace': {
      const v = (stu.birthPlace || '').trim();
      return { label: v || '(Blank)', sortValue: v.toLowerCase() };
    }
    case 'birthDate': {
      const v = (stu.birthDate || '').trim();
      return { label: v || '(Blank)', sortValue: v };
    }
    case 'age': {
      const age = computeAgeFromBirthDate(stu.birthDate);
      return {
        label: age !== null ? `${age} yrs` : '(Blank)',
        sortValue: age ?? -1,
      };
    }
    case 'phoneNumber': {
      const v = (stu.phoneNumber || '').trim();
      return { label: v || '(Blank)', sortValue: v };
    }
    case 'email': {
      const v = (stu.email || '').trim();
      return { label: v || '(Blank)', sortValue: v.toLowerCase() };
    }
    case 'schoolOrigin': {
      const v = (stu.schoolOrigin || '').trim();
      return { label: v || '(Blank)', sortValue: v.toLowerCase() };
    }
    case 'gradeClass': {
      const v = (stu.gradeClass || '').trim();
      return { label: v || '(Blank)', sortValue: v.toLowerCase() };
    }
    case 'parentName': {
      const v = (stu.parentName || '').trim();
      return { label: v || '(Blank)', sortValue: v.toLowerCase() };
    }
    case 'parentPhoneNumber': {
      const v = (stu.parentPhoneNumber || '').trim();
      return { label: v || '(Blank)', sortValue: v };
    }
    case 'address': {
      const v = (stu.address || '').trim();
      return { label: v || '(Blank)', sortValue: v.toLowerCase() };
    }
    case 'modeSubs': {
      const sub = evaluateStudentSubscription(stu);
      const label = !sub.isEnforced
        ? stu.learningMode === 'offline'
          ? 'Offline'
          : stu.learningMode === 'voucher'
            ? 'Voucher'
            : stu.learningMode === 'vip'
              ? 'VIP'
              : 'Regular'
        : sub.kind === 'expired'
          ? `Inactive · Expired ${formatSubscriptionDateId(sub.expiresAtIso)}`
          : sub.kind === 'expiring-soon'
            ? `Online · D-${sub.remainingDays} Reminder`
            : `Online · Active (${sub.remainingDays}d)`;
      return { label, sortValue: label.toLowerCase() };
    }
    case 'createdAt': {
      const ts = Date.parse(stu.createdAt) || 0;
      return { label: formatDateTime(stu.createdAt), sortValue: ts };
    }
  }
}

export const ApplicantsView: React.FC<ApplicantsViewProps> = ({
  applicants,
  students,
  initialSubMenu,
  onVerifyApplicant,
  onAssignApplicantToBatch,
  onDeleteApplicant,
  onViewPublicReport,
  onPreviewStudent,
  onRenewSubscription,
  onChangeStudentLearningTrack,
  onDeleteStudent,
}) => {
  const [activeSubMenu, setActiveSubMenu] = useState<
    'pendaftar' | 'database-siswa'
  >(
    initialSubMenu ?? (applicants.length > 0 ? 'pendaftar' : 'database-siswa')
  );

  useEffect(() => {
    if (initialSubMenu) {
      setActiveSubMenu(initialSubMenu);
    }
  }, [initialSubMenu]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified'>(
    'all'
  );
  const [studentQuery, setStudentQuery] = useState('');
  const [studentModeTab, setStudentModeTab] = useState<'offline' | 'online'>(
    'offline'
  );
  const [batchFilter, setBatchFilter] = useState<BatchNumber | 'all'>('all');
  const [columnFilters, setColumnFilters] = useState<
    Partial<Record<StudentColumnKey, string[]>>
  >({});
  const [columnSort, setColumnSort] = useState<{
    key: StudentColumnKey;
    dir: 'asc' | 'desc';
  } | null>(null);
  const [openFilterMenu, setOpenFilterMenu] = useState<{
    key: StudentColumnKey;
    top: number;
    left: number;
  } | null>(null);
  const [filterValueQuery, setFilterValueQuery] = useState('');
  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const topScrollRef = useRef<HTMLDivElement>(null);
  const syncingScrollRef = useRef<'top' | 'table' | null>(null);
  const [tableScrollWidth, setTableScrollWidth] = useState(0);
  const [draftAssignments, setDraftAssignments] = useState<
    Record<string, { batch: BatchNumber; pcNumber: number; initialLevel: number }>
  >({});
  const [previewProof, setPreviewProof] = useState<{
    name: string;
    studentCode?: string;
    learningMode?: 'online' | 'offline' | 'voucher' | 'vip';
    url: string;
  } | null>(null);

  const getNextAvailablePc = (batchNum: BatchNumber): number => {
    const used = new Set(
      students.filter((s) => s.batch === batchNum).map((s) => s.pcNumber)
    );
    for (let pc = 1; pc <= MAX_LAB_PC; pc++) {
      if (!used.has(pc)) return pc;
    }
    return 1;
  };

  const getAssignment = (applicantId: string) => {
    const app = applicants.find((a) => a.id === applicantId);
    const defaultBatch: BatchNumber =
      app?.learningMode === 'online' ? ONLINE_BATCH_NUMBER : 1;
    return (
      draftAssignments[applicantId] ?? {
        batch: defaultBatch,
        pcNumber: getNextAvailablePc(defaultBatch),
        initialLevel: 0,
      }
    );
  };

  const updateAssignment = (
    applicantId: string,
    patch: Partial<{
      batch: BatchNumber;
      pcNumber: number;
      initialLevel: number;
    }>
  ) => {
    setDraftAssignments((prev) => {
      const current = prev[applicantId] ?? {
        batch: 1 as BatchNumber,
        pcNumber: getNextAvailablePc(1),
        initialLevel: 0,
      };
      const nextBatch = patch.batch ?? current.batch;
      const nextPc =
        patch.batch !== undefined && patch.pcNumber === undefined
          ? getNextAvailablePc(nextBatch)
          : (patch.pcNumber ?? current.pcNumber);
      return {
        ...prev,
        [applicantId]: {
          batch: nextBatch,
          pcNumber: nextPc,
          initialLevel: patch.initialLevel ?? current.initialLevel,
        },
      };
    });
  };

  const pendingCount = useMemo(
    () =>
      applicants.filter((a) => (a.verificationStatus ?? 'pending') === 'pending')
        .length,
    [applicants]
  );

  const verifiedCount = useMemo(
    () =>
      applicants.filter((a) => a.verificationStatus === 'verified').length,
    [applicants]
  );

  const filteredApplicants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applicants.filter((a) => {
      const st = a.verificationStatus ?? 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.schoolOrigin.toLowerCase().includes(q)
      );
    });
  }, [applicants, query, statusFilter]);

  const offlineStudents = useMemo(
    () => students.filter((s) => s.learningMode !== 'online'),
    [students]
  );

  const onlineStudents = useMemo(
    () => students.filter((s) => s.learningMode === 'online'),
    [students]
  );

  const studentsInActiveMode =
    studentModeTab === 'online' ? onlineStudents : offlineStudents;

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    const activeColumnEntries = Object.entries(columnFilters) as Array<
      [StudentColumnKey, string[]]
    >;
    const list = studentsInActiveMode.filter((s) => {
      if (batchFilter !== 'all' && s.batch !== batchFilter) return false;
      if (q) {
        const matchesSearch =
          s.name.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.schoolOrigin ?? '').toLowerCase().includes(q) ||
          (s.phoneNumber ?? '').toLowerCase().includes(q) ||
          (s.parentName ?? '').toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }
      for (const [colKey, allowedLabels] of activeColumnEntries) {
        const val = getStudentColumnValue(s, colKey).label;
        if (!allowedLabels.includes(val)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (columnSort) {
        const va = getStudentColumnValue(a, columnSort.key).sortValue;
        const vb = getStudentColumnValue(b, columnSort.key).sortValue;
        const cmp =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), 'id', { numeric: true });
        if (cmp !== 0) return columnSort.dir === 'asc' ? cmp : -cmp;
      }
      return (
        a.batch - b.batch ||
        a.pcNumber - b.pcNumber ||
        a.name.localeCompare(b.name)
      );
    });
  }, [studentsInActiveMode, studentQuery, batchFilter, columnFilters, columnSort]);

  const activeFilterColumns = useMemo(
    () => Object.keys(columnFilters) as StudentColumnKey[],
    [columnFilters]
  );

  const hasActiveTableFilters =
    activeFilterColumns.length > 0 || columnSort !== null;

  const uniqueColumnValues = useMemo(() => {
    if (!openFilterMenu) return [];
    const counts = new Map<string, number>();
    const sortMap = new Map<string, string | number>();
    for (const s of studentsInActiveMode) {
      if (batchFilter !== 'all' && s.batch !== batchFilter) continue;
      const { label, sortValue } = getStudentColumnValue(s, openFilterMenu.key);
      counts.set(label, (counts.get(label) ?? 0) + 1);
      if (!sortMap.has(label)) sortMap.set(label, sortValue);
    }
    const fq = filterValueQuery.trim().toLowerCase();
    return Array.from(counts.entries())
      .filter(([label]) => !fq || label.toLowerCase().includes(fq))
      .sort(([la], [lb]) => {
        const va = sortMap.get(la) ?? la;
        const vb = sortMap.get(lb) ?? lb;
        return typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb), 'id', { numeric: true });
      })
      .map(([label, count]) => ({ label, count }));
  }, [openFilterMenu, studentsInActiveMode, batchFilter, filterValueQuery]);

  const allValuesForOpenColumn = useMemo(() => {
    if (!openFilterMenu) return [];
    const set = new Set<string>();
    for (const s of studentsInActiveMode) {
      if (batchFilter !== 'all' && s.batch !== batchFilter) continue;
      set.add(getStudentColumnValue(s, openFilterMenu.key).label);
    }
    return Array.from(set);
  }, [openFilterMenu, studentsInActiveMode, batchFilter]);

  useEffect(() => {
    if (!openFilterMenu) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        filterPopoverRef.current &&
        target &&
        !filterPopoverRef.current.contains(target) &&
        !target.closest('[data-col-filter-trigger]')
      ) {
        setOpenFilterMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenFilterMenu(null);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openFilterMenu]);

  const toggleColumnFilterMenu = (
    key: StudentColumnKey,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    if (openFilterMenu?.key === key) {
      setOpenFilterMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const popoverWidth = 256;
    const estimatedHeight = 340;
    const left = Math.max(
      12,
      Math.min(rect.left - 180, window.innerWidth - popoverWidth - 12)
    );
    const top = Math.max(
      12,
      Math.min(rect.bottom + 6, window.innerHeight - estimatedHeight - 12)
    );
    setFilterValueQuery('');
    setOpenFilterMenu({ key, top, left });
  };

  const toggleColumnFilterValue = (key: StudentColumnKey, val: string) => {
    setColumnFilters((prev) => {
      const current = prev[key] ?? allValuesForOpenColumn;
      const next = current.includes(val)
        ? current.filter((v) => v !== val)
        : [...current, val];
      if (next.length === allValuesForOpenColumn.length) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return { ...prev, [key]: next };
    });
  };

  const clearColumnFilter = (key: StudentColumnKey) => {
    setColumnFilters((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const renderFilterHeaderButton = (key: StudentColumnKey, label: string) => {
    const isFiltered = columnFilters[key] !== undefined;
    const isSorted = columnSort?.key === key;
    const isOpen = openFilterMenu?.key === key;
    const isActive = isFiltered || isSorted || isOpen;
    return (
      <div className="inline-flex items-center gap-1.5">
        <span>{label}</span>
        <button
          type="button"
          data-col-filter-trigger={key}
          onClick={(e) => toggleColumnFilterMenu(key, e)}
          title={`Filter & sort ${label}`}
          aria-label={`Filter & sort ${label}`}
          className={`w-5 h-5 rounded inline-flex items-center justify-center transition-colors cursor-pointer ${
            isActive
              ? 'bg-[#C81E1E]/15 dark:bg-[#E5B94C]/20 text-[#C81E1E] dark:text-[#E5B94C]'
              : 'text-slate-400 dark:text-neutral-500 hover:text-[#1E293B] dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/10'
          }`}
        >
          <Filter className="w-3 h-3" />
        </button>
      </div>
    );
  };

  const handleExportCsv = () => {
    const escapeCell = (v: string | number | undefined | null) =>
      `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'No',
      'Student Name',
      'ID',
      'Batch',
      'Lab PC',
      'Schedule',
      'Level',
      'Score (%)',
      'Birth Place',
      'Birth Date',
      'Age',
      'Student Phone',
      'Email',
      'School',
      'Grade',
      'Parent Name',
      'Parent Phone',
      'Full Address',
      'Registered At',
    ];
    const rows = filteredStudents.map((s, idx) => {
      const age = computeAgeFromBirthDate(s.birthDate);
      return [
        idx + 1,
        s.name,
        s.studentCode,
        formatBatchLabel(s.batch),
        s.batch === ONLINE_BATCH_NUMBER || s.learningMode === 'online'
          ? 'Online'
          : `PC-${String(s.pcNumber).padStart(2, '0')}`,
        BATCH_TIME_MAP[s.batch],
        s.graduated ? 'Graduated (0-10)' : `Level ${s.level}`,
        s.score,
        s.birthPlace,
        s.birthDate,
        age !== null ? `${age} yrs` : '',
        s.phoneNumber,
        s.email,
        s.schoolOrigin,
        s.gradeClass,
        s.parentName ?? '',
        s.parentPhoneNumber ?? '',
        s.address,
        formatDateTime(s.createdAt),
      ]
        .map(escapeCell)
        .join(',');
    });
    const csvContent = `\uFEFF${headers.map(escapeCell).join(',')}\n${rows.join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `database-siswa-ids-lab-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const el = tableScrollRef.current;
    if (!el || activeSubMenu !== 'database-siswa') {
      setTableScrollWidth(0);
      return;
    }
    const updateWidth = () => {
      setTableScrollWidth(el.scrollWidth > el.clientWidth + 4 ? el.scrollWidth : 0);
    };
    updateWidth();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateWidth) : null;
    ro?.observe(el);
    window.addEventListener('resize', updateWidth);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [activeSubMenu, filteredStudents.length, studentModeTab, batchFilter]);

  const syncScrollPositions = (source: 'top' | 'table') => {
    const src = source === 'top' ? topScrollRef.current : tableScrollRef.current;
    const dst = source === 'top' ? tableScrollRef.current : topScrollRef.current;
    if (!src || !dst) return;
    const maxSrc = Math.max(1, src.scrollWidth - src.clientWidth);
    const maxDst = Math.max(0, dst.scrollWidth - dst.clientWidth);
    const targetLeft = (src.scrollLeft / maxSrc) * maxDst;
    if (Math.abs(dst.scrollLeft - targetLeft) < 1) return;
    syncingScrollRef.current = source;
    dst.scrollLeft = targetLeft;
    window.requestAnimationFrame(() => {
      if (syncingScrollRef.current === source) {
        syncingScrollRef.current = null;
      }
    });
  };

  const handleTableScroll = () => {
    if (syncingScrollRef.current === 'top') return;
    syncScrollPositions('table');
  };

  const handleTopScroll = () => {
    if (syncingScrollRef.current === 'table') return;
    syncScrollPositions('top');
  };

  const nudgeTableHorizontal = (delta: number) => {
    tableScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            Owner Data Center
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-white">
            {activeSubMenu === 'pendaftar'
              ? 'Registrations'
              : 'Student Database'}
          </h1>
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={activeSubMenu === 'pendaftar' ? query : studentQuery}
            onChange={(e) =>
              activeSubMenu === 'pendaftar'
                ? setQuery(e.target.value)
                : setStudentQuery(e.target.value)
            }
            placeholder={
              activeSubMenu === 'pendaftar'
                ? 'Search applicants, email, school...'
                : 'Search name, Lab ID, school, phone...'
            }
            aria-label={
              activeSubMenu === 'pendaftar'
                ? 'Search new applicants'
                : 'Search student database'
            }
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-sm text-[#1E293B] dark:text-[#E3E3E3] placeholder:text-slate-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
          />
        </div>
      </header>

      {activeSubMenu === 'pendaftar' && (
      <div className="space-y-5">

      {/* Filter Status Pills */}
      {applicants.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
            }`}
          >
            All ({applicants.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('pending')}
            className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === 'pending'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
            }`}
          >
            Pending Verification ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('verified')}
            className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              statusFilter === 'verified'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
            }`}
          >
            Ready for Batch ({verifiedCount})
          </button>
        </div>
      )}

      {applicants.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-neutral-500 flex items-center justify-center mx-auto">
            <ClipboardList className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
            No new applicants pending verification
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-md mx-auto">
            Prospective students who submit the registration form in the public portal will appear here for verification and batch assignment.
          </p>
        </div>
      ) : filteredApplicants.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 text-center space-y-2.5">
          <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
            No applicants found
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="h-9 px-4 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplicants.map((app) => {
            const isVerified = app.verificationStatus === 'verified';
            const assign = getAssignment(app.id);
            const usedPcs = new Set(
              students
                .filter((s) => s.batch === assign.batch)
                .map((s) => s.pcNumber)
            );

            return (
              <article
                key={app.id}
                className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  {/* Profile Info */}
                  <div className="flex items-start gap-4 min-w-0">
                    {app.photoDataUrl ? (
                      <img
                        src={app.photoDataUrl}
                        alt={`Pasfoto ${app.name}`}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.14] border border-[#C81E1E]/20 dark:border-[#E5B94C]/30 flex items-center justify-center font-bold text-base text-[#B91C1C] dark:text-[#E5B94C] shrink-0">
                        {getInitials(app.name)}
                      </div>
                    )}

                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                          {app.name}
                        </h2>
                        {app.studentCode && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 dark:bg-[#131314] text-[#0D274A] dark:text-[#E5B94C] border border-slate-200/80 dark:border-white/10">
                            {app.studentCode}
                          </span>
                        )}
                        {app.learningMode && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/30">
                            {app.learningMode === 'online'
                              ? 'Online · Rp 50.000/mo'
                              : app.learningMode === 'voucher'
                                ? app.voucherCode
                                  ? `Voucher Gratis · ${app.voucherCode}`
                                  : 'Voucher · Rp 400.000/2 mo'
                                : app.learningMode === 'vip'
                                  ? 'VIP · Rp 250.000/mo'
                                  : 'Offline · Rp 100.000/mo'}
                          </span>
                        )}
                        {app.learningMode !== 'voucher' && app.voucherCode && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30">
                            Voucher: {app.voucherCode}
                          </span>
                        )}
                        {app.isWaitlist && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300 border border-orange-300/70 dark:border-orange-500/35">
                            Waitlist (Quota Full)
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isVerified
                              ? 'bg-emerald-100/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-500/30'
                              : 'bg-amber-100/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300/60 dark:border-amber-500/30'
                          }`}
                        >
                          {isVerified
                            ? 'Verified · Ready for Batch'
                            : 'Pending Verification'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-neutral-300">
                        {app.schoolOrigin} · Grade {app.gradeClass} · Born {app.birthPlace}, {app.birthDate}
                      </p>

                      <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-neutral-400">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" />
                          <span>Parent/Guardian: {app.parentName || '-'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{app.email}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Student Phone: {app.phoneNumber}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Parent Phone: {app.parentPhoneNumber || '-'}</span>
                        </span>
                      </div>

                      {app.address && (
                        <p className="text-xs text-slate-500 dark:text-neutral-400 inline-flex items-start gap-1.5 pt-0.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{app.address}</span>
                        </p>
                      )}

                      {app.transferProofDataUrl && (
                        <div className="pt-2 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewProof({
                                name: app.name,
                                studentCode: app.studentCode,
                                learningMode: app.learningMode,
                                url: app.transferProofDataUrl!,
                              })
                            }
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:opacity-90 cursor-pointer"
                          >
                            <img
                              src={app.transferProofDataUrl}
                              alt={`Transfer proof ${app.name}`}
                              className="w-6 h-6 rounded object-cover border border-emerald-300/60"
                            />
                            <span>View Transfer Proof</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-neutral-500 whitespace-nowrap shrink-0">
                    Applied: {formatDateTime(app.submittedAt)}
                  </span>
                </div>

                {/* Step 1: Verification Bar | Step 2 (After Verified): Assign to Batch */}
                {!isVerified ? (
                  <div className="pt-4 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-neutral-400">
                      Review biodata completeness &amp; applicant email before verifying.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDeleteApplicant(app.id)}
                        className="h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-red-300 dark:hover:border-red-500/40 text-xs font-medium text-slate-600 dark:text-neutral-300 hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onVerifyApplicant(app.id)}
                        className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify Applicant</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-emerald-200/60 dark:border-emerald-500/20 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Applicant verified. Assign Batch &amp; PC then add student to Batch:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                      <div className="lg:col-span-4">
                        <label
                          htmlFor={`batch-${app.id}`}
                          className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                        >
                          Select Batch (1–8)
                        </label>
                        <select
                          id={`batch-${app.id}`}
                          value={assign.batch}
                          onChange={(e) =>
                            updateAssignment(app.id, {
                              batch: Number(e.target.value) as BatchNumber,
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-medium text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                        >
                          {ASSIGNABLE_BATCHES.map((b) => (
                            <option key={b} value={b}>
                              {formatBatchLabel(b)} ({BATCH_TIME_MAP[b]})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-3">
                        <label
                          htmlFor={`pc-${app.id}`}
                          className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                        >
                          Select Lab PC
                        </label>
                        <select
                          id={`pc-${app.id}`}
                          value={assign.pcNumber}
                          onChange={(e) =>
                            updateAssignment(app.id, {
                              pcNumber: Number(e.target.value),
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                        >
                          {Array.from(
                            { length: MAX_LAB_PC },
                            (_, i) => i + 1
                          ).map((pc) => (
                            <option key={pc} value={pc}>
                              PC-{String(pc).padStart(2, '0')}
                              {usedPcs.has(pc) ? ' (Occupied)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="lg:col-span-2">
                        <label
                          htmlFor={`level-${app.id}`}
                          className="block text-[11px] font-semibold text-slate-500 dark:text-neutral-400 mb-1"
                        >
                          Initial Level
                        </label>
                        <select
                          id={`level-${app.id}`}
                          value={assign.initialLevel}
                          onChange={(e) =>
                            updateAssignment(app.id, {
                              initialLevel: Number(e.target.value),
                            })
                          }
                          className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono tabular-nums text-[#1E293B] dark:text-[#E3E3E3] focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                        >
                          {CURRICULUM_LEVELS.map((lvl) => (
                            <option key={lvl.id} value={lvl.level}>
                              Level {lvl.level}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => onDeleteApplicant(app.id)}
                          aria-label={`Delete applicant ${app.name}`}
                          className="h-10 px-3 rounded-xl border border-slate-200 dark:border-white/10 hover:border-red-300 dark:hover:border-red-500/40 text-xs font-medium text-slate-600 dark:text-neutral-300 hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onAssignApplicantToBatch(app.id, assign)}
                          className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Assign Student to Batch</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
      </div>
      )}

      {activeSubMenu === 'database-siswa' && (
        <div className="space-y-5">
          {/* 2 Slice Menu: Offline Students & Online Students */}
          <div
            role="tablist"
            aria-label="Offline and Online Student Tabs"
            className="grid grid-cols-2 max-w-md gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studentModeTab === 'offline'}
              onClick={() => {
                setStudentModeTab('offline');
                setBatchFilter('all');
                setColumnFilters({});
                setColumnSort(null);
                setOpenFilterMenu(null);
              }}
              className={`h-10 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                studentModeTab === 'offline'
                  ? 'bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
              <span>Offline Students</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-neutral-200 tabular-nums">
                {offlineStudents.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={studentModeTab === 'online'}
              onClick={() => {
                setStudentModeTab('online');
                setBatchFilter('all');
                setColumnFilters({});
                setColumnSort(null);
                setOpenFilterMenu(null);
              }}
              className={`h-10 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                studentModeTab === 'online'
                  ? 'bg-white dark:bg-[#1E1F20] text-[#1E293B] dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Online Students</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-neutral-200 tabular-nums">
                {onlineStudents.length}
              </span>
            </button>
          </div>

          {/* Batch Filter Pills + Export CSV */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBatchFilter('all')}
                className={`h-9 px-4 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  batchFilter === 'all'
                    ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                    : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                }`}
              >
                All Batches ({studentsInActiveMode.length})
              </button>
              {BATCH_LIST.map((b) => {
                const count = studentsInActiveMode.filter((s) => s.batch === b).length;
                if (count === 0 && batchFilter !== b) return null;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBatchFilter(b)}
                    className={`h-9 px-3.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      batchFilter === b
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-[#C81E1E] dark:border-[#E5B94C]'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {formatBatchLabel(b)} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {hasActiveTableFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setColumnFilters({});
                    setColumnSort(null);
                    setOpenFilterMenu(null);
                  }}
                  className="h-9 px-3 rounded-xl border border-[#C81E1E]/35 dark:border-[#E5B94C]/40 bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    Reset Filter
                    {activeFilterColumns.length > 0
                      ? ` (${activeFilterColumns.length})`
                      : ''}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredStudents.length === 0}
                className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-xs font-semibold text-[#1E293B] dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV ({filteredStudents.length})</span>
              </button>
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-neutral-500 flex items-center justify-center mx-auto">
                <Users className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[#1E293B] dark:text-white">
                No student records found
              </p>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Try changing your search query, column filters, or selecting another batch.
              </p>
              {hasActiveTableFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setColumnFilters({});
                    setColumnSort(null);
                  }}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Column Filters</span>
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden">
              {tableScrollWidth > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-50/90 dark:bg-[#16181D]">
                  <button
                    type="button"
                    onClick={() => nudgeTableHorizontal(-340)}
                    aria-label="Scroll table left"
                    title="Slide left"
                    className="h-6 w-6 shrink-0 rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] hover:text-[#C81E1E] dark:hover:text-[#E5B94C] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <div
                    ref={topScrollRef}
                    onScroll={handleTopScroll}
                    aria-label="Top horizontal scroll slider"
                    className="flex-1 overflow-x-auto overflow-y-hidden ids-top-scrollbar"
                  >
                    <div style={{ width: tableScrollWidth, height: 1 }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => nudgeTableHorizontal(340)}
                    aria-label="Scroll table right"
                    title="Slide right"
                    className="h-6 w-6 shrink-0 rounded-md border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] hover:text-[#C81E1E] dark:hover:text-[#E5B94C] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div
                ref={tableScrollRef}
                onScroll={handleTableScroll}
                className="overflow-auto max-h-[min(70vh,720px)]"
              >
                <table className="w-full text-left border-separate border-spacing-0 text-xs [&_th]:border-b [&_th]:border-slate-200/80 dark:[&_th]:border-white/[0.08] [&_td]:border-b [&_td]:border-slate-200/70 dark:[&_td]:border-white/[0.06]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#16181D] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                      <th className="sticky top-0 left-0 z-30 w-[44px] min-w-[44px] max-w-[44px] bg-slate-50 dark:bg-[#16181D] py-3.5 pl-4 pr-2 whitespace-nowrap shadow-[0_2px_6px_-2px_rgba(0,0,0,0.22)]">No</th>
                      <th className="sticky top-0 left-[44px] z-30 w-[56px] min-w-[56px] max-w-[56px] bg-slate-50 dark:bg-[#16181D] py-3.5 px-2.5 whitespace-nowrap shadow-[0_2px_6px_-2px_rgba(0,0,0,0.22)]">Photo</th>
                      <th className="sticky top-0 left-[100px] z-30 bg-slate-50 dark:bg-[#16181D] py-3.5 px-3 whitespace-nowrap border-r border-slate-200/80 dark:border-white/[0.1] shadow-[4px_2px_12px_-4px_rgba(0,0,0,0.3)]">
                        {renderFilterHeaderButton('name', 'Student Name')}
                      </th>
                      {SCROLLABLE_STUDENT_COLUMNS.map((col) => (
                        <th
                          key={col.key}
                          className="sticky top-0 z-20 bg-slate-50 dark:bg-[#16181D] py-3.5 px-3 whitespace-nowrap shadow-[0_2px_6px_-2px_rgba(0,0,0,0.22)]"
                        >
                          {renderFilterHeaderButton(col.key, col.label)}
                        </th>
                      ))}
                      <th className="sticky top-0 z-20 bg-slate-50 dark:bg-[#16181D] py-3.5 pl-3 pr-4 text-right whitespace-nowrap shadow-[0_2px_6px_-2px_rgba(0,0,0,0.22)]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((stu, idx) => {
                      const age = computeAgeFromBirthDate(stu.birthDate);
                      const sub = evaluateStudentSubscription(stu);
                      return (
                      <tr
                        key={stu.id}
                        className="group hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors align-middle"
                      >
                        <td className="sticky left-0 z-10 w-[44px] min-w-[44px] max-w-[44px] bg-white dark:bg-[#1E1F20] group-hover:bg-slate-50 dark:group-hover:bg-[#232528] transition-colors py-3 pl-4 pr-2 font-mono text-slate-400 dark:text-neutral-500 tabular-nums whitespace-nowrap">
                          {idx + 1}
                        </td>

                        <td className="sticky left-[44px] z-10 w-[56px] min-w-[56px] max-w-[56px] bg-white dark:bg-[#1E1F20] group-hover:bg-slate-50 dark:group-hover:bg-[#232528] transition-colors py-3 px-2.5 whitespace-nowrap">
                          {stu.photoDataUrl ? (
                            <img
                              src={stu.photoDataUrl}
                              alt={`Foto ${stu.name}`}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] border border-[#C81E1E]/20 dark:border-[#E5B94C]/30 flex items-center justify-center font-bold text-[11px] text-[#B91C1C] dark:text-[#E5B94C]">
                              {getInitials(stu.name)}
                            </div>
                          )}
                        </td>

                        <td className="sticky left-[100px] z-10 bg-white dark:bg-[#1E1F20] group-hover:bg-slate-50 dark:group-hover:bg-[#232528] transition-colors py-3 px-3 font-bold text-[#1E293B] dark:text-white whitespace-nowrap border-r border-slate-200/80 dark:border-white/[0.1] shadow-[4px_0_12px_-4px_rgba(0,0,0,0.28)]">
                          {stu.name}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] whitespace-nowrap tabular-nums">
                          {stu.studentCode}
                        </td>

                        <td className="py-3 px-3 font-semibold text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {formatBatchLabel(stu.batch)}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                          {stu.batch === ONLINE_BATCH_NUMBER || stu.learningMode === 'online'
                            ? 'Online'
                            : `PC-${String(stu.pcNumber).padStart(2, '0')}`}
                        </td>

                        <td className="py-3 px-3 text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap">
                          {BATCH_TIME_MAP[stu.batch]}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap font-mono tabular-nums">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 font-semibold text-[#1E293B] dark:text-white">
                            {stu.graduated ? 'Graduated 10/10' : `Level ${stu.level}`}
                          </span>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          {(() => {
                            const track = resolveStudentLearningTrack(stu);
                            return onChangeStudentLearningTrack ? (
                              <select
                                aria-label={`Learning track for ${stu.name}`}
                                value={track}
                                onChange={(e) =>
                                  onChangeStudentLearningTrack(
                                    stu.id,
                                    e.target.value as LearningTrack
                                  )
                                }
                                className={`h-7 px-2 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${
                                  track === 'accelerate-vip'
                                    ? 'bg-purple-50 dark:bg-[#241A36] border-purple-300/80 dark:border-purple-400/45 text-purple-800 dark:text-purple-300'
                                    : track === 'accelerate'
                                      ? 'bg-amber-50 dark:bg-[#2A2112] border-amber-300/80 dark:border-[#E5B94C]/45 text-[#B45309] dark:text-[#E5B94C]'
                                      : 'bg-slate-100 dark:bg-[#252830] border-slate-200 dark:border-white/15 text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                <option value="regular" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                                  Regular (L0–10)
                                </option>
                                <option value="accelerate" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                                  Accelerate (4 Tiers)
                                </option>
                                <option value="accelerate-vip" className="bg-white text-slate-900 dark:bg-[#1E1F20] dark:text-slate-100 font-semibold">
                                  Accelerate VIP (Progress)
                                </option>
                              </select>
                            ) : (
                              <span
                                className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  track === 'accelerate-vip'
                                    ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300'
                                    : track === 'accelerate'
                                      ? 'bg-amber-50 dark:bg-amber-950/40 text-[#B45309] dark:text-[#E5B94C]'
                                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300'
                                }`}
                              >
                                {track === 'accelerate-vip'
                                  ? 'Accelerate VIP (Progress)'
                                  : track === 'accelerate'
                                    ? 'Accelerate (4 Tiers)'
                                    : 'Regular (L0–10)'}
                              </span>
                            );
                          })()}
                        </td>

                        <td className="py-3 px-3 font-mono font-semibold text-[#B45309] dark:text-[#E5B94C] whitespace-nowrap tabular-nums">
                          {stu.score}%
                        </td>

                        <td className="py-3 px-3 text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {stu.birthPlace || '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                          {stu.birthDate || '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 whitespace-nowrap tabular-nums">
                          {age !== null ? `${age} yrs` : '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-neutral-300 whitespace-nowrap tabular-nums">
                          {stu.phoneNumber || '-'}
                        </td>

                        <td className="py-3 px-3 text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap">
                          {stu.email}
                        </td>

                        <td className="py-3 px-3 font-medium text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {stu.schoolOrigin || '-'}
                        </td>

                        <td className="py-3 px-3 text-slate-600 dark:text-neutral-300 whitespace-nowrap">
                          {stu.gradeClass || '-'}
                        </td>

                        <td className="py-3 px-3 font-medium text-[#1E293B] dark:text-neutral-200 whitespace-nowrap">
                          {stu.parentName || '-'}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-400 dark:text-neutral-500 whitespace-nowrap tabular-nums">
                          {stu.parentPhoneNumber || ''}
                        </td>

                        <td className="py-3 px-3 min-w-[240px] max-w-[320px] text-[11px] leading-relaxed text-slate-600 dark:text-neutral-300">
                          {stu.address || '-'}
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          {!sub.isEnforced ? (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[10px] font-semibold text-slate-600 dark:text-neutral-300">
                              {stu.learningMode === 'offline'
                    ? 'Offline'
                    : stu.learningMode === 'voucher'
                      ? 'Voucher'
                      : stu.learningMode === 'vip'
                        ? 'VIP'
                        : 'Regular'}
                            </span>
                          ) : sub.kind === 'expired' ? (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-red-100 dark:bg-red-950/50 text-[10px] font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                              Inactive · Expired {formatSubscriptionDateId(sub.expiresAtIso)}
                            </span>
                          ) : sub.kind === 'expiring-soon' ? (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/50 text-[10px] font-bold text-[#B45309] dark:text-[#FCD34D]">
                              Online · D-{sub.remainingDays} Reminder
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              Online · Active ({sub.remainingDays}d)
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 font-mono text-[11px] text-slate-500 dark:text-neutral-400 whitespace-nowrap tabular-nums">
                          {formatDateTime(stu.createdAt)}
                        </td>

                        <td className="py-3 pl-3 pr-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {onRenewSubscription && sub.isEnforced && (
                              <button
                                type="button"
                                onClick={() => onRenewSubscription(stu.id)}
                                title="Activate / Extend Subscription by 30 Days"
                                className="h-8 px-2.5 rounded-lg border border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/35 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:opacity-90 cursor-pointer"
                              >
                                +30 Days
                              </button>
                            )}
                            {onPreviewStudent && (
                              <button
                                type="button"
                                onClick={() => onPreviewStudent(stu.id)}
                                title={`Preview dashboard ${stu.name} (Tanpa Penilaian)`}
                                className="h-8 px-2.5 rounded-lg border border-amber-300/80 dark:border-[#E5B94C]/35 bg-amber-50 dark:bg-[#E5B94C]/10 hover:bg-amber-100/80 dark:hover:bg-[#E5B94C]/20 text-[11px] font-semibold text-amber-800 dark:text-[#E5B94C] inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Preview</span>
                              </button>
                            )}
                            {onViewPublicReport && (
                              <button
                                type="button"
                                onClick={() => onViewPublicReport(stu.id)}
                                title="Open student progress page"
                                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] text-[11px] font-semibold text-[#1E293B] dark:text-neutral-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Progress</span>
                              </button>
                            )}
                            {onDeleteStudent && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Delete ${stu.name} permanently from Student Database? (To only unseat and return to New Applicants, use Seat Planner instead.)`
                                    )
                                  ) {
                                    onDeleteStudent(stu.id);
                                  }
                                }}
                                title={`Delete ${stu.name}`}
                                aria-label={`Delete ${stu.name}`}
                                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 text-slate-400 hover:text-[#C81E1E] dark:hover:text-[#FCA5A5] hover:bg-red-50/70 dark:hover:bg-red-950/25 inline-flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Column AutoFilter Popover */}
      {openFilterMenu && (
        <div
          ref={filterPopoverRef}
          style={{ top: openFilterMenu.top, left: openFilterMenu.left }}
          className="fixed z-[70] w-64 rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden text-xs"
        >
          <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-white/10 bg-slate-50 dark:bg-[#16181D] flex items-center justify-between gap-2">
            <span className="font-bold text-[#1E293B] dark:text-white truncate">
              Filter: {STUDENT_COLUMN_LABELS[openFilterMenu.key]}
            </span>
            <button
              type="button"
              onClick={() => setOpenFilterMenu(null)}
              aria-label="Close column filter"
              className="w-6 h-6 rounded-md text-slate-400 hover:text-[#1E293B] dark:hover:text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-2.5 space-y-2 border-b border-slate-100 dark:border-white/10">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setColumnSort((prev) =>
                    prev?.key === openFilterMenu.key && prev.dir === 'asc'
                      ? null
                      : { key: openFilterMenu.key, dir: 'asc' }
                  )
                }
                className={`h-8 px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  columnSort?.key === openFilterMenu.key &&
                  columnSort.dir === 'asc'
                    ? 'bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 border-[#C81E1E]/40 dark:border-[#E5B94C]/45 text-[#C81E1E] dark:text-[#E5B94C]'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <ArrowUp className="w-3 h-3" />
                <span>Sort A–Z / Min</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setColumnSort((prev) =>
                    prev?.key === openFilterMenu.key && prev.dir === 'desc'
                      ? null
                      : { key: openFilterMenu.key, dir: 'desc' }
                  )
                }
                className={`h-8 px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  columnSort?.key === openFilterMenu.key &&
                  columnSort.dir === 'desc'
                    ? 'bg-[#C81E1E]/10 dark:bg-[#E5B94C]/15 border-[#C81E1E]/40 dark:border-[#E5B94C]/45 text-[#C81E1E] dark:text-[#E5B94C]'
                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <ArrowDown className="w-3 h-3" />
                <span>Sort Z–A / Max</span>
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterValueQuery}
                onChange={(e) => setFilterValueQuery(e.target.value)}
                placeholder="Search values..."
                className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-[11px] text-[#1E293B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
            </div>

            <div className="flex items-center justify-between px-0.5 text-[11px]">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => clearColumnFilter(openFilterMenu.key)}
                  className="font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setColumnFilters((prev) => ({
                      ...prev,
                      [openFilterMenu.key]: [],
                    }))
                  }
                  className="font-semibold text-slate-500 dark:text-neutral-400 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>
              <span className="text-[10px] text-slate-400 dark:text-neutral-500 tabular-nums">
                {uniqueColumnValues.length} values
              </span>
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto p-1.5 space-y-0.5">
            {uniqueColumnValues.length === 0 ? (
              <p className="py-4 text-center text-[11px] text-slate-400 dark:text-neutral-500">
                No matching values
              </p>
            ) : (
              uniqueColumnValues.map(({ label, count }) => {
                const selectedList = columnFilters[openFilterMenu.key];
                const checked =
                  selectedList === undefined || selectedList.includes(label);
                return (
                  <div
                    key={label}
                    className="group/item flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        toggleColumnFilterValue(openFilterMenu.key, label)
                      }
                      className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center transition-colors ${
                          checked
                            ? 'bg-[#C81E1E] dark:bg-[#E5B94C] border-[#C81E1E] dark:border-[#E5B94C] text-white dark:text-[#131314]'
                            : 'border-slate-300 dark:border-white/20 bg-white dark:bg-[#131314]'
                        }`}
                      >
                        {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span className="truncate text-[11px] text-[#1E293B] dark:text-neutral-200">
                        {label}
                      </span>
                    </button>
                    <div className="shrink-0 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setColumnFilters((prev) => ({
                            ...prev,
                            [openFilterMenu.key]: [label],
                          }))
                        }
                        className="opacity-0 group-hover/item:opacity-100 text-[10px] font-semibold text-[#C81E1E] dark:text-[#E5B94C] hover:underline cursor-pointer"
                      >
                        Only
                      </button>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-neutral-500 tabular-nums">
                        {count}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-3 py-2 border-t border-slate-100 dark:border-white/10 bg-slate-50/70 dark:bg-[#16181D] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                clearColumnFilter(openFilterMenu.key);
                if (columnSort?.key === openFilterMenu.key) setColumnSort(null);
              }}
              className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 hover:text-[#1E293B] dark:hover:text-white cursor-pointer"
            >
              Reset Column
            </button>
            <button
              type="button"
              onClick={() => setOpenFilterMenu(null)}
              className="h-7 px-3 rounded-lg bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-[11px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Transfer Proof Preview Modal */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Transfer Proof — {previewProof.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  {previewProof.studentCode ? `${previewProof.studentCode} · ` : ''}
                  {previewProof.learningMode === 'online'
                    ? 'Online Program (Rp 50.000/month)'
                    : previewProof.learningMode === 'offline'
                      ? 'Offline Program (Rp 100.000/month)'
                      : previewProof.learningMode === 'vip'
                        ? 'VIP Program (Rp 250.000/month)'
                        : previewProof.learningMode === 'voucher'
                          ? 'Voucher Program (Rp 400.000/2 months)'
                          : 'Payment Proof'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-[#1E293B] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-[#131314] flex items-center justify-center max-h-[75vh] overflow-auto">
              <img
                src={previewProof.url}
                alt={`Transfer proof ${previewProof.name}`}
                className="max-w-full max-h-[68vh] rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
