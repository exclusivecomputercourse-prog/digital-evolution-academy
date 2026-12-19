import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Calculator,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Film,
  FolderPlus,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Library,
  Link2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import {
  BOOK_MENU_STATIC_COUNTS,
  DIGITAL_LIBRARY_ITEMS,
  INITIAL_DIGITAL_BOOKS,
} from '../data/libraryData';
import {
  GOOGLE_WORKSPACE_APPS,
  INFORMATICS_GLOSSARY_ITEMS,
  MEDIA_PROMPT_ITEMS,
  SPREADSHEET_FORMULAS,
} from '../data/libraryResourcesData';
import {
  DigitalBookItem,
  DigitalBookMenu,
  DigitalBookTrack,
  FormulaTier,
  GlossaryDomain,
  MediaPromptKind,
} from '../types/lms';
import {
  deleteBookPdfBlob,
  formatFileSize,
  resolveDownloadablePdfUrl,
  saveBookPdfBlob,
} from '../utils/bookStorage';

export type DigitalLibraryTab = 'materi' | DigitalBookMenu;

interface DigitalLibraryViewProps {
  activeLevel: number;
  allowAllLevels?: boolean;
  canManageBooks?: boolean;
  initialTab?: DigitalLibraryTab;
  lockBookTabsOnly?: boolean;
  compactMobile?: boolean;
  onBookOpened?: (book: DigitalBookItem) => void;
}
type MateriSubMenu =
  | 'materi-lab'
  | 'bank-rumus'
  | 'bank-promt'
  | 'bank-istilah'
  | 'google-workspace';

const FORMULA_TIERS: (FormulaTier | 'Semua')[] = [
  'Semua',
  'Dasar',
  'Menengah',
  'Mahir',
];

const MEDIA_PROMPT_KINDS: (MediaPromptKind | 'Semua')[] = [
  'Semua',
  'Create Image',
  'Short Video',
];

const GLOSSARY_DOMAINS: (GlossaryDomain | 'Semua')[] = [
  'Semua',
  'Informatika & Sistem',
  'Keamanan & Jaringan',
  'AI & Aplikasi Web',
  'Dunia Kerja Profesional',
];

const TOTAL_MATERI_DAN_PROMT_COUNT =
  DIGITAL_LIBRARY_ITEMS.length +
  SPREADSHEET_FORMULAS.length +
  MEDIA_PROMPT_ITEMS.length +
  INFORMATICS_GLOSSARY_ITEMS.length +
  GOOGLE_WORKSPACE_APPS.length;

const BOOK_CATALOG_STORAGE_KEY = 'ids_lab_digital_books_state_v1';

interface BookCatalogState {
  customBooks: DigitalBookItem[];
  overrides: Record<string, Partial<DigitalBookItem>>;
  deletedIds: string[];
}

const EMPTY_CATALOG_STATE: BookCatalogState = {
  customBooks: [],
  overrides: {},
  deletedIds: [],
};

const MENU_META: Record<
  DigitalBookMenu,
  {
    label: string;
    heading: string;
    subtitle: string;
    folderHint: string;
    defaultTags: string[];
    badgeStyle: string;
  }
> = {
  sd: {
    label: 'SD / MI',
    heading: 'Buku Paket SD & MI (PDF)',
    subtitle:
      'Koleksi buku mapel wajib SD/MI (Kelas 1–6) & buku keagamaan MI resmi Kemenag RI (Al-Qur\'an Hadis, Akidah Akhlak, Fikih, SKI, Bahasa Arab).',
    folderHint: '/books/sd/nama-buku.pdf',
    defaultTags: [
      'Kelas 1',
      'Kelas 2',
      'Kelas 3',
      'Kelas 4',
      'Kelas 5',
      'Kelas 6',
    ],
    badgeStyle:
      'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
  },
  smp: {
    label: 'SMP / MTs',
    heading: 'Buku Paket SMP & MTs (PDF)',
    subtitle:
      'Koleksi buku mapel wajib SMP/MTs (Kelas 7–9) & buku keagamaan MTs resmi Kemenag RI (Al-Qur\'an Hadis, Akidah Akhlak, Fikih, SKI, Bahasa Arab).',
    folderHint: '/books/smp/nama-buku.pdf',
    defaultTags: ['Kelas 7', 'Kelas 8', 'Kelas 9'],
    badgeStyle:
      'bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
  },
  sma: {
    label: 'SMA / MA',
    heading: 'Buku Paket SMA & MA (PDF)',
    subtitle:
      'Koleksi buku mapel wajib & peminatan SMA/MA (Kelas 10–12) serta buku keagamaan MA resmi Kemenag RI.',
    folderHint: '/books/sma/nama-buku.pdf',
    defaultTags: ['Kelas 10', 'Kelas 11', 'Kelas 12'],
    badgeStyle:
      'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
  },
  umum: {
    label: 'Umum',
    heading: 'Buku Umum & Referensi (PDF)',
    subtitle:
      'Koleksi buku pengayaan usia SD, SMP & SMA (Teknologi & AI, Pengembangan Diri, Literasi, Komik Sains, dan Wawasan Umum).',
    folderHint: '/books/umum/nama-buku.pdf',
    defaultTags: [
      'Teknologi & AI',
      'Pengembangan Diri',
      'Literasi Digital',
      'Referensi',
    ],
    badgeStyle:
      'bg-amber-500/10 text-amber-700 dark:bg-[#E5B94C]/15 dark:text-[#E5B94C]',
  },
};

const TRACK_LABELS: Record<DigitalBookTrack, string> = {
  wajib: 'Mapel Wajib',
  keagamaan: 'Keagamaan Madrasah',
  peminatan: 'Peminatan / Lanjut',
  pengayaan: 'Pengayaan & AI',
};

function loadCatalogState(): BookCatalogState {
  try {
    const raw = window.localStorage.getItem(BOOK_CATALOG_STORAGE_KEY);
    if (!raw) return EMPTY_CATALOG_STATE;
    const parsed = JSON.parse(raw) as Partial<BookCatalogState>;
    return {
      customBooks: Array.isArray(parsed.customBooks) ? parsed.customBooks : [],
      overrides:
        parsed.overrides && typeof parsed.overrides === 'object'
          ? parsed.overrides
          : {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
    };
  } catch {
    return EMPTY_CATALOG_STATE;
  }
}

export const DigitalLibraryView: React.FC<DigitalLibraryViewProps> = ({
  activeLevel: _activeLevel,
  allowAllLevels: _allowAllLevels = false,
  canManageBooks = false,
  initialTab = 'materi',
  lockBookTabsOnly = false,
  compactMobile = false,
  onBookOpened,
}) => {
  const [activeTab, setActiveTab] = useState<DigitalLibraryTab>(
    lockBookTabsOnly && initialTab === 'materi' ? 'smp' : initialTab
  );

  useEffect(() => {
    const resolved =
      lockBookTabsOnly && initialTab === 'materi' ? 'smp' : initialTab;
    setActiveTab(resolved);
  }, [initialTab, lockBookTabsOnly]);

  // State untuk tab Materi dan Promt
  const [activeMateriSubMenu, setActiveMateriSubMenu] =
    useState<MateriSubMenu>('materi-lab');
  const [selectedFormulaTier, setSelectedFormulaTier] = useState<
    FormulaTier | 'Semua'
  >('Semua');
  const [selectedPromptKind, setSelectedPromptKind] = useState<
    MediaPromptKind | 'Semua'
  >('Semua');
  const [selectedGlossaryDomain, setSelectedGlossaryDomain] = useState<
    GlossaryDomain | 'Semua'
  >('Semua');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // State untuk menu Buku PDF (SMP, SMA, Umum)
  const [catalogState, setCatalogState] = useState<BookCatalogState>(() =>
    loadCatalogState()
  );
  const [staticCatalogs, setStaticCatalogs] = useState<
    Partial<Record<DigitalBookMenu, DigitalBookItem[]>>
  >({});
  const [loadingCatalogMenu, setLoadingCatalogMenu] =
    useState<DigitalBookMenu | null>(null);
  const [catalogLoadError, setCatalogLoadError] = useState<string | null>(null);
  const [bookQuery, setBookQuery] = useState('');
  const [selectedBookTag, setSelectedBookTag] = useState<string>('Semua');
  const [selectedBookTrack, setSelectedBookTrack] = useState<
    DigitalBookTrack | 'Semua'
  >('Semua');
  const [onlyReadyPdf, setOnlyReadyPdf] = useState(false);
  const [bookActionMessage, setBookActionMessage] = useState<string | null>(
    null
  );
  const [busyBookId, setBusyBookId] = useState<string | null>(null);

  // State Preview PDF Modal
  const [previewBook, setPreviewBook] = useState<DigitalBookItem | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewRevokeOnClose, setPreviewRevokeOnClose] = useState(false);

  // State Modal Tambah / Pasang PDF (Mentor)
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [formMenu, setFormMenu] = useState<DigitalBookMenu>('smp');
  const [formTitle, setFormTitle] = useState('');
  const [formGradeOrTag, setFormGradeOrTag] = useState('Kelas 7');
  const [formSubject, setFormSubject] = useState('Informatika');
  const [formPublisher, setFormPublisher] = useState(
    'Kemendikbudristek · Kurikulum Merdeka'
  );
  const [formPageCount, setFormPageCount] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCoverUrl, setFormCoverUrl] = useState('');
  const [formSourceMode, setFormSourceMode] = useState<'upload' | 'url'>(
    'upload'
  );
  const [formPdfUrl, setFormPdfUrl] = useState('');
  const [formSelectedFile, setFormSelectedFile] = useState<File | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingBook, setSavingBook] = useState(false);
  const [failedCoverIds, setFailedCoverIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(
        BOOK_CATALOG_STORAGE_KEY,
        JSON.stringify(catalogState)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [catalogState]);

  useEffect(() => {
    setSelectedBookTag('Semua');
    setSelectedBookTrack('Semua');
    setBookQuery('');
    setCatalogLoadError(null);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'materi') return;
    const menu = activeTab;
    if (staticCatalogs[menu]) return;

    let cancelled = false;
    setLoadingCatalogMenu(menu);
    setCatalogLoadError(null);

    fetch(`/books-catalog/${menu}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<DigitalBookItem[]>;
      })
      .then((items) => {
        if (cancelled) return;
        setStaticCatalogs((prev) => ({
          ...prev,
          [menu]: Array.isArray(items) ? items : [],
        }));
      })
      .catch(() => {
        if (cancelled) return;
        setCatalogLoadError(
          `Gagal memuat daftar buku ${MENU_META[menu].label}. Periksa koneksi lalu coba lagi.`
        );
      })
      .finally(() => {
        if (!cancelled) setLoadingCatalogMenu((prev) => (prev === menu ? null : prev));
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, staticCatalogs]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewRevokeOnClose) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl, previewRevokeOnClose]);

  const allStaticBooks = useMemo<DigitalBookItem[]>(() => {
    const merged = [
      ...INITIAL_DIGITAL_BOOKS,
      ...(staticCatalogs.sd ?? []),
      ...(staticCatalogs.smp ?? []),
      ...(staticCatalogs.sma ?? []),
      ...(staticCatalogs.umum ?? []),
    ];
    const byId = new Map<string, DigitalBookItem>();
    for (const item of merged) {
      byId.set(item.id, item);
    }
    return Array.from(byId.values());
  }, [staticCatalogs]);

  const allBooks = useMemo<DigitalBookItem[]>(() => {
    const starter = allStaticBooks
      .filter((b) => !catalogState.deletedIds.includes(b.id))
      .map((b) => ({
        ...b,
        ...(catalogState.overrides[b.id] ?? {}),
      }));
    const custom = catalogState.customBooks.filter(
      (b) => !catalogState.deletedIds.includes(b.id)
    );
    return [...starter, ...custom];
  }, [allStaticBooks, catalogState]);

  const bookCountByMenu = useMemo(() => {
    const countFor = (menu: DigitalBookMenu) => {
      if (staticCatalogs[menu]) {
        return allBooks.filter((b) => b.menu === menu).length;
      }
      const customCount = catalogState.customBooks.filter(
        (b) => b.menu === menu && !catalogState.deletedIds.includes(b.id)
      ).length;
      return BOOK_MENU_STATIC_COUNTS[menu] + customCount;
    };
    return {
      sd: countFor('sd'),
      smp: countFor('smp'),
      sma: countFor('sma'),
      umum: countFor('umum'),
    };
  }, [allBooks, catalogState, staticCatalogs]);

  const filteredMateriItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DIGITAL_LIBRARY_ITEMS;
    return DIGITAL_LIBRARY_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.toolName.toLowerCase().includes(q) ||
        item.contentOrPrompt.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPREADSHEET_FORMULAS.filter((item) => {
      if (selectedFormulaTier !== 'Semua' && item.tier !== selectedFormulaTier) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.syntax.toLowerCase().includes(q) ||
        item.exampleFormula.toLowerCase().includes(q) ||
        item.useCase.toLowerCase().includes(q)
      );
    });
  }, [query, selectedFormulaTier]);

  const filteredMediaPrompts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEDIA_PROMPT_ITEMS.filter((item) => {
      if (selectedPromptKind !== 'Semua' && item.kind !== selectedPromptKind) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.targetTool.toLowerCase().includes(q) ||
        item.promptText.toLowerCase().includes(q)
      );
    });
  }, [query, selectedPromptKind]);

  const filteredGlossary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INFORMATICS_GLOSSARY_ITEMS.filter((item) => {
      if (
        selectedGlossaryDomain !== 'Semua' &&
        item.domain !== selectedGlossaryDomain
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.fullName ?? '').toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.workplaceExample.toLowerCase().includes(q)
      );
    });
  }, [query, selectedGlossaryDomain]);

  const filteredWorkspaceApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GOOGLE_WORKSPACE_APPS;
    return GOOGLE_WORKSPACE_APPS.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.tagline.toLowerCase().includes(q) ||
        app.practicalUse.toLowerCase().includes(q) ||
        app.benefits.some((b) => b.toLowerCase().includes(q))
    );
  }, [query]);

  const activeBookMenu: DigitalBookMenu | null =
    activeTab === 'materi' ? null : activeTab;

  const menuBooks = useMemo(() => {
    if (!activeBookMenu) return [];
    return allBooks.filter((b) => b.menu === activeBookMenu);
  }, [allBooks, activeBookMenu]);

  const availableBookTags = useMemo(() => {
    if (!activeBookMenu) return ['Semua'];
    const base = [...MENU_META[activeBookMenu].defaultTags];
    menuBooks.forEach((b) => {
      if (b.gradeOrTag && !base.includes(b.gradeOrTag)) {
        base.push(b.gradeOrTag);
      }
    });
    return ['Semua', ...base];
  }, [activeBookMenu, menuBooks]);

  const availableBookTracks = useMemo<DigitalBookTrack[]>(() => {
    const seen = new Set<DigitalBookTrack>();
    menuBooks.forEach((b) => {
      if (b.track) seen.add(b.track);
    });
    const order: DigitalBookTrack[] = [
      'wajib',
      'keagamaan',
      'peminatan',
      'pengayaan',
    ];
    return order.filter((t) => seen.has(t));
  }, [menuBooks]);

  const filteredBooks = useMemo(() => {
    const q = bookQuery.trim().toLowerCase();
    return menuBooks.filter((book) => {
      if (
        selectedBookTag !== 'Semua' &&
        book.gradeOrTag.toLowerCase() !== selectedBookTag.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedBookTrack !== 'Semua' &&
        (book.track ?? 'wajib') !== selectedBookTrack
      ) {
        return false;
      }
      if (onlyReadyPdf && !book.pdfUrl) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.subjectOrCategory.toLowerCase().includes(q) ||
        book.gradeOrTag.toLowerCase().includes(q) ||
        book.publisherOrSource.toLowerCase().includes(q) ||
        book.description.toLowerCase().includes(q)
      );
    });
  }, [menuBooks, selectedBookTag, selectedBookTrack, onlyReadyPdf, bookQuery]);

  const handleCopyPrompt = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Ignore clipboard permission restrictions
    }
  };

  const showBookFeedback = (message: string) => {
    setBookActionMessage(message);
    window.setTimeout(() => {
      setBookActionMessage((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  const handleDownloadBook = async (book: DigitalBookItem) => {
    if (!book.pdfUrl) return;
    setBusyBookId(book.id);
    try {
      const resolved = await resolveDownloadablePdfUrl(book.pdfUrl);
      if (!resolved) {
        showBookFeedback(
          `File PDF untuk "${book.title}" belum ditemukan di penyimpanan browser. Silakan Mentor pasang ulang file PDF-nya.`
        );
        return;
      }
      const isExternalHttp =
        /^https?:\/\//i.test(resolved.url) &&
        !resolved.url.startsWith(window.location.origin);

      const link = document.createElement('a');
      link.href = resolved.url;
      link.download = book.fileName || `${book.title}.pdf`;
      if (isExternalHttp) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (resolved.shouldRevoke) {
        window.setTimeout(() => URL.revokeObjectURL(resolved.url), 10000);
      }
      onBookOpened?.(book);
      showBookFeedback(
        isExternalHttp
          ? `Membuka "${book.fileName}" untuk diunduh...`
          : `Mengunduh "${book.fileName}"...`
      );
    } catch {
      showBookFeedback(`Gagal mengunduh file "${book.title}".`);
    } finally {
      setBusyBookId(null);
    }
  };

  const handlePreviewBook = async (book: DigitalBookItem) => {
    if (!book.pdfUrl) return;
    setBusyBookId(book.id);
    try {
      const resolved = await resolveDownloadablePdfUrl(book.pdfUrl);
      if (!resolved) {
        showBookFeedback(
          `File PDF untuk "${book.title}" belum ditemukan di penyimpanan browser.`
        );
        return;
      }
      if (resolved.url.includes('files.cloudapp.web.id')) {
        onBookOpened?.(book);
        window.open(resolved.url, '_blank', 'noopener,noreferrer');
        showBookFeedback(`Membuka pratinjau "${book.title}" di tab baru.`);
        return;
      }
      if (previewUrl && previewRevokeOnClose) {
        URL.revokeObjectURL(previewUrl);
      }
      onBookOpened?.(book);
      setPreviewBook(book);
      setPreviewUrl(resolved.url);
      setPreviewRevokeOnClose(resolved.shouldRevoke);
    } catch {
      showBookFeedback(`Gagal membuka pratinjau "${book.title}".`);
    } finally {
      setBusyBookId(null);
    }
  };

  const closePreviewModal = () => {
    if (previewUrl && previewRevokeOnClose) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewBook(null);
    setPreviewUrl(null);
    setPreviewRevokeOnClose(false);
  };

  const openAddBookModal = (targetMenu: DigitalBookMenu) => {
    setEditingBookId(null);
    setFormMenu(targetMenu);
    setFormTitle('');
    setFormGradeOrTag(MENU_META[targetMenu].defaultTags[0]);
    setFormSubject(targetMenu === 'umum' ? 'Literasi Digital' : 'Informatika');
    setFormPublisher(
      targetMenu === 'umum'
        ? 'Referensi Umum · IDS Lab'
        : 'Kemendikbudristek · Kurikulum Merdeka'
    );
    setFormPageCount('');
    setFormDescription('');
    setFormCoverUrl('');
    setFormSourceMode('upload');
    setFormPdfUrl('');
    setFormSelectedFile(null);
    setFormError(null);
    setBookModalOpen(true);
  };

  const openEditOrAttachModal = (book: DigitalBookItem) => {
    setEditingBookId(book.id);
    setFormMenu(book.menu);
    setFormTitle(book.title);
    setFormGradeOrTag(book.gradeOrTag);
    setFormSubject(book.subjectOrCategory);
    setFormPublisher(book.publisherOrSource);
    setFormPageCount(book.pageCountLabel ?? '');
    setFormDescription(book.description);
    setFormCoverUrl(book.coverUrl ?? '');
    if (book.pdfUrl && !book.pdfUrl.startsWith('idb:')) {
      setFormSourceMode('url');
      setFormPdfUrl(book.pdfUrl);
    } else {
      setFormSourceMode('upload');
      setFormPdfUrl('');
    }
    setFormSelectedFile(null);
    setFormError(null);
    setBookModalOpen(true);
  };

  const handleSaveBookModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = formTitle.trim();
    if (!cleanTitle) {
      setFormError('Judul buku wajib diisi.');
      return;
    }

    setSavingBook(true);
    setFormError(null);
    try {
      const targetId =
        editingBookId ??
        `book-custom-${formMenu}-${Date.now().toString(36)}`;
      const existing = editingBookId
        ? allBooks.find((b) => b.id === editingBookId)
        : undefined;

      let nextPdfUrl = existing?.pdfUrl;
      let nextFileName =
        existing?.fileName ??
        `${cleanTitle.replace(/[^a-zA-Z0-9-_]+/g, '-')}.pdf`;
      let nextFileSizeLabel = existing?.fileSizeLabel;

      if (formSourceMode === 'upload') {
        if (formSelectedFile) {
          if (
            formSelectedFile.type &&
            formSelectedFile.type !== 'application/pdf' &&
            !formSelectedFile.name.toLowerCase().endsWith('.pdf')
          ) {
            setFormError('File harus berformat .pdf.');
            setSavingBook(false);
            return;
          }
          const saved = await saveBookPdfBlob(targetId, formSelectedFile);
          nextPdfUrl = `idb:${targetId}`;
          nextFileName = saved.fileName;
          nextFileSizeLabel = saved.sizeLabel || formatFileSize(formSelectedFile.size);
        }
      } else {
        const cleanUrl = formPdfUrl.trim();
        if (cleanUrl) {
          nextPdfUrl = cleanUrl;
          const tail = cleanUrl.split('/').pop()?.split('?')[0];
          if (tail && tail.toLowerCase().endsWith('.pdf')) {
            nextFileName = decodeURIComponent(tail);
          }
        }
      }

      const payload: DigitalBookItem = {
        id: targetId,
        menu: formMenu,
        title: cleanTitle,
        gradeOrTag:
          formGradeOrTag.trim() || MENU_META[formMenu].defaultTags[0],
        subjectOrCategory: formSubject.trim() || 'Umum',
        publisherOrSource: formPublisher.trim() || 'IDS Lab Digital Library',
        description: formDescription.trim(),
        pageCountLabel: formPageCount.trim() || undefined,
        fileSizeLabel: nextFileSizeLabel,
        fileName: nextFileName,
        pdfUrl: nextPdfUrl,
        coverUrl: formCoverUrl.trim() || existing?.coverUrl,
        addedAt: existing?.addedAt ?? new Date().toISOString(),
      };

      const isStarter = allStaticBooks.some((b) => b.id === targetId);
      setCatalogState((prev) => {
        if (isStarter) {
          return {
            ...prev,
            overrides: {
              ...prev.overrides,
              [targetId]: payload,
            },
          };
        }
        const existsInCustom = prev.customBooks.some((b) => b.id === targetId);
        return {
          ...prev,
          customBooks: existsInCustom
            ? prev.customBooks.map((b) => (b.id === targetId ? payload : b))
            : [payload, ...prev.customBooks],
        };
      });

      setBookModalOpen(false);
      setActiveTab(formMenu);
      showBookFeedback(
        nextPdfUrl
          ? `Buku "${cleanTitle}" siap diunduh siswa.`
          : `Data buku "${cleanTitle}" disimpan (menunggu file PDF).`
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan data buku PDF.'
      );
    } finally {
      setSavingBook(false);
    }
  };

  const handleDeleteBook = async (book: DigitalBookItem) => {
    await deleteBookPdfBlob(book.id);
    setCatalogState((prev) => ({
      customBooks: prev.customBooks.filter((b) => b.id !== book.id),
      overrides: Object.fromEntries(
        Object.entries(prev.overrides).filter(([k]) => k !== book.id)
      ),
      deletedIds: allStaticBooks.some((b) => b.id === book.id)
        ? [...prev.deletedIds, book.id]
        : prev.deletedIds,
    }));
    showBookFeedback(`"${book.title}" dihapus dari daftar.`);
  };

  return (
    <div className={compactMobile ? 'space-y-4' : 'space-y-6'}>
      <header
        className={`flex justify-between gap-3 ${
          compactMobile
            ? 'flex-col rounded-[22px] bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-4'
            : 'flex-col md:flex-row md:items-end gap-4'
        }`}
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
            <BookMarked className="w-4 h-4" />
            <span>
              {lockBookTabsOnly
                ? 'Koleksi Buku Paket Digital'
                : 'Perpustakaan Digital Terkurasi'}
            </span>
          </div>
          <h1
            className={`font-bold tracking-tight text-[#1E293B] dark:text-white ${
              compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
            }`}
          >
            {lockBookTabsOnly
              ? 'Buku Paket IDS Lab'
              : 'Digital Library IDS Lab'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl">
            {lockBookTabsOnly
              ? 'Koleksi Buku Paket SD/MI, SMP/MTs, SMA/MA, Buku Keagamaan Madrasah, dan Buku Umum format PDF.'
              : 'Akses Materi Lab terpadu, Bank Rumus Spreadsheet, Bank Promt Gambar & Short Video, Bank Istilah, Google Workspace, serta koleksi Buku Paket SD/MI, SMP/MTs, SMA/MA, dan Umum.'}
          </p>
        </div>

        {activeTab !== 'materi' &&
          canManageBooks &&
          activeBookMenu && (
            <button
              type="button"
              onClick={() => openAddBookModal(activeBookMenu)}
              className="h-10 px-4 rounded-xl text-xs font-semibold bg-[#C81E1E] hover:bg-[#B91C1C] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73B] text-white dark:text-[#131314] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Buku PDF</span>
            </button>
          )}
      </header>

      {/* Menu Navigasi Digital Library */}
      <nav
        aria-label="Menu Digital Library"
        className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#1E1F20] p-2 rounded-2xl border border-slate-200/80 dark:border-white/[0.08]"
      >
        {!lockBookTabsOnly && (
          <button
            type="button"
            onClick={() => setActiveTab('materi')}
            className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'materi'
                ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
                : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Materi dan Promt</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                activeTab === 'materi'
                  ? 'bg-white/20 dark:bg-black/15'
                  : 'bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400'
              }`}
            >
              {TOTAL_MATERI_DAN_PROMT_COUNT}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab('sd')}
          className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'sd'
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
              : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>SD / MI</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
              activeTab === 'sd'
                ? 'bg-white/20 dark:bg-black/15'
                : 'bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400'
            }`}
          >
            {bookCountByMenu.sd}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('smp')}
          className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'smp'
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
              : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>SMP / MTs</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
              activeTab === 'smp'
                ? 'bg-white/20 dark:bg-black/15'
                : 'bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400'
            }`}
          >
            {bookCountByMenu.smp}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sma')}
          className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'sma'
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
              : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>SMA / MA</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
              activeTab === 'sma'
                ? 'bg-white/20 dark:bg-black/15'
                : 'bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400'
            }`}
          >
            {bookCountByMenu.sma}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('umum')}
          className={`h-10 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'umum'
              ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314]'
              : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Umum</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
              activeTab === 'umum'
                ? 'bg-white/20 dark:bg-black/15'
                : 'bg-slate-100 dark:bg-[#131314] text-slate-500 dark:text-neutral-400'
            }`}
          >
            {bookCountByMenu.umum}
          </span>
        </button>
      </nav>

      {/* TAB 1: MATERI DAN PROMT */}
      {activeTab === 'materi' && (
        <>
          <section
            className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-4 ${
              compactMobile ? 'p-4' : 'p-5'
            }`}
          >
            <div
              className={`flex justify-between gap-3 ${
                compactMobile ? 'flex-col' : 'flex-col lg:flex-row lg:items-center'
              }`}
            >
              {/* 5 Sub-Menu */}
              <div
                className="flex flex-wrap items-center gap-2"
                role="tablist"
                aria-label="Sub Menu Materi dan Promt"
              >
                {[
                  {
                    id: 'materi-lab' as const,
                    label: 'Materi Lab',
                    count: DIGITAL_LIBRARY_ITEMS.length,
                    icon: BookOpen,
                  },
                  {
                    id: 'bank-rumus' as const,
                    label: 'Bank Rumus',
                    count: SPREADSHEET_FORMULAS.length,
                    icon: Calculator,
                  },
                  {
                    id: 'bank-promt' as const,
                    label: 'Bank Promt',
                    count: MEDIA_PROMPT_ITEMS.length,
                    icon: Wand2,
                  },
                  {
                    id: 'bank-istilah' as const,
                    label: 'Bank Istilah',
                    count: INFORMATICS_GLOSSARY_ITEMS.length,
                    icon: BookMarked,
                  },
                  {
                    id: 'google-workspace' as const,
                    label: 'Google Workspace',
                    count: GOOGLE_WORKSPACE_APPS.length,
                    icon: Layers,
                  },
                ].map((sub) => {
                  const active = activeMateriSubMenu === sub.id;
                  const SubIcon = sub.icon;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setActiveMateriSubMenu(sub.id);
                        setQuery('');
                      }}
                      className={`h-9 px-3.5 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-[#131314] border-transparent'
                          : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <SubIcon className="w-3.5 h-3.5" />
                      <span>{sub.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                          active
                            ? 'bg-white/20 dark:bg-black/15'
                            : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-500 dark:text-neutral-400'
                        }`}
                      >
                        {sub.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-64 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    activeMateriSubMenu === 'materi-lab'
                      ? 'Cari materi lab...'
                      : activeMateriSubMenu === 'bank-rumus'
                        ? 'Cari rumus (IF, SUMIF, QUERY...)'
                        : activeMateriSubMenu === 'bank-promt'
                          ? 'Cari promt image / short video...'
                          : activeMateriSubMenu === 'bank-istilah'
                            ? 'Cari istilah informatika / kerja...'
                            : 'Cari aplikasi Google Workspace...'
                  }
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            {/* Sub-filter / Keterangan kontekstual */}
            {activeMateriSubMenu === 'materi-lab' && (
              <p className="text-xs text-slate-500 dark:text-neutral-400 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                Seluruh materi inti IDS Lab disatukan berurutan ke bawah agar mudah dipelajari berkesinambungan dari dasar komputer hingga proyek terpadu.
              </p>
            )}

            {activeMateriSubMenu === 'bank-rumus' && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FORMULA_TIERS.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSelectedFormulaTier(tier)}
                      className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        selectedFormulaTier === tier
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-white dark:bg-[#131314] text-slate-500 dark:text-neutral-400 border-slate-200/70 dark:border-white/10'
                      }`}
                    >
                      {tier === 'Semua' ? 'Semua Tingkat' : `Tingkat ${tier}`}
                    </button>
                  ))}
                </div>
                <a
                  href="https://docs.google.com/spreadsheets/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1 hover:underline"
                >
                  <span>Buka Google Sheets</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            {activeMateriSubMenu === 'bank-promt' && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {MEDIA_PROMPT_KINDS.map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setSelectedPromptKind(kind)}
                      className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                        selectedPromptKind === kind
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-white dark:bg-[#131314] text-slate-500 dark:text-neutral-400 border-slate-200/70 dark:border-white/10'
                      }`}
                    >
                      {kind}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <a
                    href="https://gemini.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Buka Gemini</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href="https://labs.google/fx/tools/flow"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0D274A] dark:text-sky-300 inline-flex items-center gap-1 hover:underline"
                  >
                    <span>Buka Google Flow</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {activeMateriSubMenu === 'bank-istilah' && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                {GLOSSARY_DOMAINS.map((domain) => (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setSelectedGlossaryDomain(domain)}
                    className={`h-8 px-3 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      selectedGlossaryDomain === domain
                        ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                        : 'bg-white dark:bg-[#131314] text-slate-500 dark:text-neutral-400 border-slate-200/70 dark:border-white/10'
                    }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>
            )}

            {activeMateriSubMenu === 'google-workspace' && (
              <p className="text-xs text-slate-500 dark:text-neutral-400 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                Daftar aplikasi dan perangkat lunak resmi dalam ekosistem Google Workspace beserta manfaat praktisnya untuk belajar maupun dunia kerja.
              </p>
            )}
          </section>

          {/* SUB MENU 1: MATERI LAB (DISATUKAN KE BAWAH TANPA PEMISAHAN LEVEL) */}
          {activeMateriSubMenu === 'materi-lab' &&
            (filteredMateriItems.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
                Tidak ada materi lab yang cocok dengan kata kunci pencarian.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredMateriItems.map((item) => {
                  const isCopied = copiedId === item.id;
                  return (
                    <article
                      key={item.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-6 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
                          {item.toolName}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyPrompt(
                              item.id,
                              `${item.title}\n${item.description}\n\n${item.contentOrPrompt}`
                            )
                          }
                          className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Materi</span>
                            </>
                          )}
                        </button>
                      </div>

                      <h2 className="text-base sm:text-lg font-bold text-[#1E293B] dark:text-white leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">
                        {item.description}
                      </p>

                      <pre className="p-4 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] text-xs font-mono text-slate-700 dark:text-neutral-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                        {item.contentOrPrompt}
                      </pre>

                      {item.externalUrl && (
                        <div className="pt-1">
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                          >
                            <span>Buka Alat Praktik</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            ))}

          {/* SUB MENU 2: BANK RUMUS (SPREADSHEET DASAR S.D. MAHIR) */}
          {activeMateriSubMenu === 'bank-rumus' &&
            (filteredFormulas.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
                Tidak ada rumus spreadsheet yang cocok dengan pencarian Anda.
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
                }`}
              >
                {filteredFormulas.map((fm) => {
                  const isCopied = copiedId === fm.id;
                  const tierBadge =
                    fm.tier === 'Dasar'
                      ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30'
                      : fm.tier === 'Menengah'
                        ? 'bg-amber-50 dark:bg-amber-950/35 text-[#B45309] dark:text-[#E5B94C] border-amber-300/80 dark:border-[#E5B94C]/35'
                        : 'bg-rose-50 dark:bg-rose-950/35 text-[#B91C1C] dark:text-rose-300 border-rose-200/80 dark:border-rose-500/30';
                  return (
                    <article
                      key={fm.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${tierBadge}`}
                            >
                              {fm.tier}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300">
                              {fm.group}
                            </span>
                          </div>
                        </div>

                        <h2 className="text-base font-bold font-mono text-[#1E293B] dark:text-white">
                          {fm.name}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                          {fm.description}
                        </p>

                        <div className="space-y-2">
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Pola Sintaks
                            </p>
                            <code className="block text-[11px] font-mono text-slate-700 dark:text-neutral-200 break-all">
                              {fm.syntax}
                            </code>
                          </div>
                          <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-[#E5B94C]/25 space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
                              Contoh Siap Pakai
                            </p>
                            <code className="block text-xs font-mono font-semibold text-[#1E293B] dark:text-[#FDE68A] break-all">
                              {fm.exampleFormula}
                            </code>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                          <strong className="text-[#1E293B] dark:text-neutral-200">
                            Kegunaan:
                          </strong>{' '}
                          {fm.useCase}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => handleCopyPrompt(fm.id, fm.exampleFormula)}
                          className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Rumus Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Contoh Rumus</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}

          {/* SUB MENU 3: BANK PROMT (IMAGE & SHORT VIDEO UNTUK GEMINI / FLOW) */}
          {activeMateriSubMenu === 'bank-promt' &&
            (filteredMediaPrompts.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
                Tidak ada promt gambar / short video yang cocok dengan pencarian Anda.
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
                }`}
              >
                {filteredMediaPrompts.map((pr) => {
                  const isCopied = copiedId === pr.id;
                  const isVideo = pr.kind === 'Short Video';
                  return (
                    <article
                      key={pr.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                            <span
                              className={`px-2.5 py-0.5 rounded-md font-semibold inline-flex items-center gap-1 ${
                                isVideo
                                  ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300'
                                  : 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                              }`}
                            >
                              {isVideo ? (
                                <Film className="w-3 h-3" />
                              ) : (
                                <ImageIcon className="w-3 h-3" />
                              )}
                              <span>{pr.kind}</span>
                            </span>
                            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-[#E5B94C]/15 text-[#B45309] dark:text-[#E5B94C] font-semibold">
                              {pr.targetTool}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#131314] text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                            Rasio {pr.aspectRatio}
                          </span>
                        </div>

                        <h2 className="text-base font-bold text-[#1E293B] dark:text-white leading-snug">
                          {pr.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                          {pr.description}
                        </p>

                        <pre className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] text-[11px] font-mono text-slate-700 dark:text-neutral-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                          {pr.promptText}
                        </pre>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => handleCopyPrompt(pr.id, pr.promptText)}
                          className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Promt Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Promt (Siap Paste)</span>
                            </>
                          )}
                        </button>

                        <a
                          href={
                            pr.targetTool === 'Flow'
                              ? 'https://labs.google/fx/tools/flow'
                              : 'https://gemini.google.com'
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                        >
                          <span>
                            {pr.targetTool === 'Flow' ? 'Paste di Flow' : 'Paste di Gemini'}
                          </span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}

          {/* SUB MENU 4: BANK ISTILAH (INFORMATIKA & DUNIA KERJA PROFESIONAL) */}
          {activeMateriSubMenu === 'bank-istilah' &&
            (filteredGlossary.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
                Tidak ada istilah yang cocok dengan pencarian Anda.
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
                }`}
              >
                {filteredGlossary.map((gl) => {
                  const isCopied = copiedId === gl.id;
                  return (
                    <article
                      key={gl.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#C81E1E]/[0.08] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C]">
                            {gl.domain}
                          </span>
                          {gl.fullName && (
                            <span className="text-[11px] font-mono text-slate-400 dark:text-neutral-500">
                              {gl.fullName}
                            </span>
                          )}
                        </div>

                        <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                          {gl.term}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                          {gl.meaning}
                        </p>

                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] text-xs text-slate-600 dark:text-neutral-300 leading-relaxed">
                          <strong className="text-[#0D274A] dark:text-[#E5B94C]">
                            Contoh Dunia Kerja:{' '}
                          </strong>
                          {gl.workplaceExample}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyPrompt(
                              gl.id,
                              `${gl.term}${gl.fullName ? ` (${gl.fullName})` : ''}: ${gl.meaning} Contoh: ${gl.workplaceExample}`
                            )
                          }
                          className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Istilah</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}

          {/* SUB MENU 5: GOOGLE WORKSPACE (APLIKASI & MANFAATNYA) */}
          {activeMateriSubMenu === 'google-workspace' &&
            (filteredWorkspaceApps.length === 0 ? (
              <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
                Tidak ada aplikasi Google Workspace yang cocok dengan pencarian Anda.
              </div>
            ) : (
              <div
                className={`grid gap-4 ${
                  compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
                }`}
              >
                {filteredWorkspaceApps.map((app) => {
                  const isCopied = copiedId === app.id;
                  return (
                    <article
                      key={app.id}
                      className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                            {app.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">
                            {app.category}
                          </span>
                        </div>

                        <p className="text-xs font-medium text-slate-600 dark:text-neutral-300 leading-relaxed">
                          {app.tagline}
                        </p>

                        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.07] space-y-1.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
                            Manfaat Utama
                          </p>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-neutral-300 list-disc pl-4">
                            {app.benefits.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-neutral-400">
                          <strong className="text-[#1E293B] dark:text-neutral-200">
                            Contoh Pemakaian:{' '}
                          </strong>
                          {app.practicalUse}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyPrompt(
                              app.id,
                              `${app.name} (${app.category})\n${app.tagline}\nManfaat:\n- ${app.benefits.join('\n- ')}\nContoh: ${app.practicalUse}`
                            )
                          }
                          className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/[0.12] dark:hover:bg-white/[0.2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin Ringkasan</span>
                            </>
                          )}
                        </button>

                        <a
                          href={app.appUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                        >
                          <span>Buka {app.name}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ))}
        </>
      )}

      {/* TAB 2, 3, 4: BUKU PAKET SMP, BUKU PAKET SMA, UMUM */}
      {activeBookMenu && (
        <div className="space-y-5">
          {/* Info & Filter Bar Buku PDF */}
          <section
            className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-4 ${
              compactMobile ? 'p-4' : 'p-5'
            }`}
          >
            <div
              className={`flex justify-between gap-3 ${
                compactMobile ? 'flex-col' : 'flex-col md:flex-row md:items-center'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <Library className="w-4 h-4 text-[#C81E1E] dark:text-[#E5B94C]" />
                  <h2 className="text-base font-bold text-[#1E293B] dark:text-white">
                    {MENU_META[activeBookMenu].heading}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
                  {MENU_META[activeBookMenu].subtitle}
                </p>
              </div>

              <div className="relative w-full md:w-72 shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={bookQuery}
                  onChange={(e) => setBookQuery(e.target.value)}
                  placeholder="Cari judul buku atau mapel..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
              <div className="flex flex-wrap items-center gap-2">
                {availableBookTags.map((tag) => {
                  const active = selectedBookTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedBookTag(tag)}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-[#131314] border-transparent'
                          : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setOnlyReadyPdf((prev) => !prev)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  onlyReadyPdf
                    ? 'bg-emerald-600 text-white border-transparent'
                    : 'bg-white dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                }`}
              >
                {onlyReadyPdf
                  ? '✓ Hanya PDF Siap Download'
                  : 'Tampilkan Semua Status'}
              </button>
            </div>

            {availableBookTracks.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setSelectedBookTrack('Semua')}
                  className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    selectedBookTrack === 'Semua'
                      ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                      : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                  }`}
                >
                  Semua Jenis ({menuBooks.length})
                </button>
                {availableBookTracks.map((track) => {
                  const active = selectedBookTrack === track;
                  const count = menuBooks.filter(
                    (b) => (b.track ?? 'wajib') === track
                  ).length;
                  return (
                    <button
                      key={track}
                      type="button"
                      onClick={() => setSelectedBookTrack(track)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                          : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                      }`}
                    >
                      {TRACK_LABELS[track]} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {catalogLoadError && (
            <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs font-medium text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
              <span>{catalogLoadError}</span>
              <button
                type="button"
                onClick={() =>
                  setStaticCatalogs((prev) => {
                    const next = { ...prev };
                    delete next[activeBookMenu];
                    return next;
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
              >
                Muat Ulang
              </button>
            </div>
          )}

          {loadingCatalogMenu === activeBookMenu && (
            <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-xs text-slate-500 dark:text-neutral-400">
              Memuat katalog buku {MENU_META[activeBookMenu].label}...
            </div>
          )}

          {bookActionMessage && (
            <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {bookActionMessage}
            </div>
          )}

          {/* Grid Kartu Buku PDF */}
          {loadingCatalogMenu !== activeBookMenu && filteredBooks.length === 0 ? (
            <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-300 dark:text-neutral-600 mx-auto" />
              <p className="text-sm font-medium text-slate-600 dark:text-neutral-300">
                Belum ada buku PDF yang cocok dengan filter ini.
              </p>
              {canManageBooks && (
                <button
                  type="button"
                  onClick={() => openAddBookModal(activeBookMenu)}
                  className="mt-2 h-9 px-4 rounded-xl bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Buku PDF Sekarang</span>
                </button>
              )}
            </div>
          ) : (
            <div
              className={`grid gap-4 ${
                compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2 gap-5'
              }`}
            >
              {filteredBooks.map((book) => {
                const hasPdf = Boolean(book.pdfUrl);
                const isBusy = busyBookId === book.id;

                return (
                  <article
                    key={book.id}
                    className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      {/* Thumbnail Sampul Buku */}
                      <div className="w-20 sm:w-24 aspect-[3/4] rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#131314] shrink-0 shadow-sm flex items-center justify-center">
                        {book.coverUrl && !failedCoverIds[book.id] ? (
                          <img
                            src={book.coverUrl}
                            alt={`Sampul ${book.title}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedCoverIds((prev) => ({
                                ...prev,
                                [book.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#0D274A] to-[#1E3A5F] dark:from-[#2A2B2E] dark:to-[#18191B] text-white flex flex-col items-center justify-center p-2 text-center gap-1.5">
                            <BookOpen className="w-6 h-6 text-[#F5C55B]" />
                            <span className="text-[10px] font-semibold leading-tight line-clamp-2 text-slate-200">
                              {book.subjectOrCategory}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                            <span
                              className={`px-2 py-0.5 rounded-md ${MENU_META[book.menu].badgeStyle}`}
                            >
                              {book.gradeOrTag}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-slate-600 dark:text-neutral-300">
                              {book.subjectOrCategory}
                            </span>
                            {book.track && (
                              <span
                                className={`px-2 py-0.5 rounded-md ${
                                  book.track === 'keagamaan'
                                    ? 'bg-teal-500/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300'
                                    : book.track === 'wajib'
                                      ? 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300'
                                      : 'bg-amber-500/10 text-amber-700 dark:bg-[#E5B94C]/15 dark:text-[#E5B94C]'
                                }`}
                              >
                                {book.track === 'keagamaan'
                                  ? `Keagamaan ${
                                      book.menu === 'sd'
                                        ? 'MI'
                                        : book.menu === 'smp'
                                          ? 'MTs'
                                          : 'MA'
                                    }`
                                  : TRACK_LABELS[book.track]}
                              </span>
                            )}
                          </div>

                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              hasPdf
                                ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            {hasPdf ? 'Siap Download' : 'Menunggu File PDF'}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[#1E293B] dark:text-white leading-snug">
                          {book.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                          {book.publisherOrSource}
                        </p>
                        {book.description.trim() && (
                          <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed">
                            {book.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono text-slate-500 dark:text-neutral-400">
                          <span className="truncate max-w-[240px]">
                            {book.fileName}
                          </span>
                          {book.fileSizeLabel && (
                            <span>• {book.fileSizeLabel}</span>
                          )}
                          {book.pageCountLabel && (
                            <span>• {book.pageCountLabel}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                      <div className="flex flex-wrap items-center gap-2">
                        {hasPdf ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDownloadBook(book)}
                              className="h-9 px-3.5 rounded-xl bg-[#C81E1E] hover:bg-[#B91C1C] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73B] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>
                                {isBusy ? 'Menyiapkan...' : 'Download PDF'}
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handlePreviewBook(book)}
                              className="h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#1E293B] dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.04] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Baca PDF</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="h-9 px-3.5 rounded-xl bg-slate-100 dark:bg-white/[0.05] text-slate-400 dark:text-neutral-500 text-xs font-semibold inline-flex items-center gap-1.5 cursor-not-allowed"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>File PDF Belum Diunggah</span>
                          </button>
                        )}
                      </div>

                      {canManageBooks && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditOrAttachModal(book)}
                            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-white/[0.06] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            <span>{hasPdf ? 'Ganti PDF' : 'Pasang PDF'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBook(book)}
                            title="Hapus buku"
                            className="h-8 w-8 rounded-lg border border-slate-200 dark:border-white/10 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL PRATINJAU / BACA PDF */}
      {previewBook && previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${previewBook.title}`}
        >
          <div className="w-full max-w-5xl h-[88vh] bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                  {previewBook.title}
                </h3>
                <p className="text-[11px] font-mono text-slate-400 truncate">
                  {previewBook.fileName}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadBook(previewBook)}
                  className="h-9 px-3.5 rounded-xl bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-neutral-200 inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Tab Baru</span>
                </a>
                <button
                  type="button"
                  onClick={closePreviewModal}
                  aria-label="Tutup pratinjau PDF"
                  className="h-9 w-9 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-[#131314]">
              <iframe
                src={previewUrl}
                title={previewBook.title}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / PASANG BUKU PDF (MENTOR / OWNER) */}
      {bookModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kelola Buku PDF"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200 dark:border-white/10 p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C]">
                  <FolderPlus className="w-4 h-4" />
                  <span>Kelola Koleksi Buku PDF</span>
                </div>
                <h3 className="text-lg font-bold text-[#1E293B] dark:text-white mt-0.5">
                  {editingBookId ? 'Perbarui / Pasang File PDF' : 'Tambah Buku PDF Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookModalOpen(false)}
                className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBookModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                    Menu Kategori
                  </span>
                  <select
                    value={formMenu}
                    onChange={(e) => {
                      const nextMenu = e.target.value as DigitalBookMenu;
                      setFormMenu(nextMenu);
                      setFormGradeOrTag(MENU_META[nextMenu].defaultTags[0]);
                    }}
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                  >
                    <option value="sd">Buku Paket SD / MI</option>
                    <option value="smp">Buku Paket SMP / MTs</option>
                    <option value="sma">Buku Paket SMA / MA</option>
                    <option value="umum">Umum</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                    Kelas / Label
                  </span>
                  <input
                    type="text"
                    value={formGradeOrTag}
                    onChange={(e) => setFormGradeOrTag(e.target.value)}
                    placeholder={MENU_META[formMenu].defaultTags[0]}
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  Judul Buku *
                </span>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Contoh: Matematika SMP Kelas VII"
                  className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                    Mata Pelajaran / Topik
                  </span>
                  <input
                    type="text"
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    placeholder="Informatika"
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                    Penerbit / Sumber
                  </span>
                  <input
                    type="text"
                    value={formPublisher}
                    onChange={(e) => setFormPublisher(e.target.value)}
                    placeholder="Kemendikbudristek"
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                    Jumlah Halaman
                  </span>
                  <input
                    type="text"
                    value={formPageCount}
                    onChange={(e) => setFormPageCount(e.target.value)}
                    placeholder="Mis. 240 hlm"
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  Deskripsi Ringkas (Opsional)
                </span>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ringkasan isi buku..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white resize-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-neutral-300">
                  Link Gambar Sampul / Thumbnail (Opsional)
                </span>
                <input
                  type="text"
                  value={formCoverUrl}
                  onChange={(e) => setFormCoverUrl(e.target.value)}
                  placeholder="https://.../cover-buku.png"
                  className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs font-mono text-[#1E293B] dark:text-white"
                />
              </label>

              {/* Pilihan Sumber File PDF */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormSourceMode('upload')}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      formSourceMode === 'upload'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-[#131314]'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Unggah File .PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormSourceMode('url')}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      formSourceMode === 'url'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-[#131314]'
                        : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Path Folder / Link PDF</span>
                  </button>
                </div>

                {formSourceMode === 'upload' ? (
                  <div className="space-y-1.5">
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setFormSelectedFile(file);
                        if (file && !formTitle.trim()) {
                          setFormTitle(
                            file.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ')
                          );
                        }
                      }}
                      className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#C81E1E] file:text-white dark:file:bg-[#E5B94C] dark:file:text-[#131314] cursor-pointer"
                    />
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      {formSelectedFile
                        ? `Terpilih: ${formSelectedFile.name} (${formatFileSize(formSelectedFile.size)})`
                        : 'Pilih file .pdf dari komputer untuk disimpan dan langsung bisa didownload siswa di browser ini.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={formPdfUrl}
                      onChange={(e) => setFormPdfUrl(e.target.value)}
                      placeholder={MENU_META[formMenu].folderHint}
                      className="w-full h-9 px-3 rounded-xl bg-white dark:bg-[#1E1F20] border border-slate-200 dark:border-white/10 text-xs font-mono text-[#1E293B] dark:text-white"
                    />
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Isi path folder statis (taruh PDF di{' '}
                      <code className="font-mono">public{MENU_META[formMenu].folderHint}</code>
                      ) atau tautan langsung ke file PDF.
                    </p>
                  </div>
                )}
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBookModalOpen(false)}
                  className="h-9 px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-neutral-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingBook}
                  className="h-9 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B91C1C] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73B] text-white dark:text-[#131314] text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingBook ? 'Menyimpan...' : 'Simpan Buku PDF'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
