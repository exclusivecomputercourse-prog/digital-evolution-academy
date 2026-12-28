export type ThemeMode = 'light' | 'dark';

export type AppPage = 'public' | 'lab';

export type PublicSectionKey =
  | 'visi-misi'
  | 'kurikulum'
  | 'daftar-siswa'
  | 'fasilitas'
  | 'mentor'
  | 'detail-progress-level';

export type UserRole = 'student' | 'mentor';

export type LabMenu =
  | 'owner-dashboard'
  | 'student-dashboard'
  | 'student-assessment'
  | 'subscription'
  | 'cash-journal'
  | 'wa-center'
  | 'rank-level'
  | 'modul-vip'
  | 'seat-planner'
  | 'typing'
  | 'practice'
  | 'games'
  | 'library'
  | 'english'
  | 'schedule'
  | 'badges'
  | 'certificates'
  | 'chat'
  | 'mentor'
  | 'applicants'
  | 'database-siswa';

export type BatchNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type LabBatchSelection = BatchNumber | 'test';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  batch: LabBatchSelection;
  authProvider: 'google' | 'email-code';
  studentRecordId?: string;
  canUseMentorTools?: boolean;
  isPreviewMode?: boolean;
}

export interface ModulVipChecklistState {
  checkedItems: Record<string, boolean>;
  notes: Record<string, string>;
  itemStudents?: Record<string, string[]>;
  updatedAt: string;
  updatedBy?: string;
}

export type TaskSubmissionType = 'text' | 'url' | 'both';

export type TaskSubmissionStatus =
  | 'belum_mulai'
  | 'sedang_dikerjakan'
  | 'siap_dinilai'
  | 'pending_minggu_lalu'
  | 'lulus';

export type ProjectEvidenceProofType = 'image' | 'url';

export type ProjectEvidenceSlotSyncStatus =
  | 'empty'
  | 'local_saved'
  | 'sync_failed'
  | 'synced';

export interface ProjectEvidenceSlot {
  slot: 'spreadsheet' | 'document';
  type?: ProjectEvidenceProofType;
  workUrl?: string;
  captureDataUrl?: string;
  driveFileUrl?: string;
  driveFolderUrl?: string;
  urlHost?: string;
  detectedService?: 'spreadsheet' | 'document' | 'drive_generic';
  isGenericDriveLink?: boolean;
  serviceWarning?: string;
  syncStatus?: ProjectEvidenceSlotSyncStatus;
  syncError?: string;
  updatedAt?: string;
}

export interface StudentProjectEvidence {
  spreadsheet?: ProjectEvidenceSlot;
  document?: ProjectEvidenceSlot;
  storageConfirmed?: boolean;
  storageError?: string;
  legacySingleProofLabel?: string;
}

export interface StudentTaskSubmission {
  level: number;
  stepIndex: number;
  taskText: string;
  status: TaskSubmissionStatus;
  startedAt?: string;
  submittedAt?: string;
  answerText?: string;
  workUrl?: string;
  captureDataUrl?: string;
  driveFileUrl?: string;
  driveFolderUrl?: string;
  projectEvidence?: StudentProjectEvidence;
}

export type StudentLiveActivity =
  | {
      kind: 'idle';
      label: string;
      updatedAt?: string;
    }
  | {
      kind: 'typing';
      label: string;
      updatedAt: string;
    }
  | {
      kind: 'working';
      level: number;
      stepIndex: number;
      label: string;
      updatedAt: string;
    }
  | {
      kind: 'ready';
      level: number;
      stepIndex: number;
      label: string;
      updatedAt: string;
    }
  | {
      kind: 'help';
      level: number;
      label: string;
      updatedAt: string;
    };

export interface StudentHelpRequest {
  code: string;
  taskTitle: string;
  note?: string;
  requestedAt: string;
}

export interface PracticeTaskGuide {
  title: string;
  subtitle: string;
  steps: string[];
  appUrl?: string;
  appLabel?: string;
}

export interface SyllabusSessionItem {
  code: string;
  meetingNumber: number;
  level: number;
  meetingLabel: string;
  title: string;
  typingDrill: string;
  practiceGuide: string;
  outputTarget: string;
}

export type DigitalLibraryCategory =
  | 'Materi Lab'
  | 'Modul Bacaan'
  | 'Template Latihan'
  | 'Bank Prompt AI & Vibe Coding';

export interface DigitalLibraryItem {
  id: string;
  level: number;
  category: DigitalLibraryCategory;
  title: string;
  description: string;
  toolName: string;
  contentOrPrompt: string;
  externalUrl?: string;
}

export type FormulaTier = 'Dasar' | 'Menengah' | 'Mahir';

export interface SpreadsheetFormulaItem {
  id: string;
  name: string;
  tier: FormulaTier;
  group: string;
  description: string;
  syntax: string;
  exampleFormula: string;
  useCase: string;
}

export type MediaPromptKind = 'Create Image' | 'Short Video';

export interface MediaPromptItem {
  id: string;
  kind: MediaPromptKind;
  targetTool: 'Gemini' | 'Flow' | 'Gemini & Flow';
  aspectRatio: string;
  title: string;
  description: string;
  promptText: string;
}

export type GlossaryDomain =
  | 'Informatika & Sistem'
  | 'Keamanan & Jaringan'
  | 'AI & Aplikasi Web'
  | 'Dunia Kerja Profesional';

export interface GlossaryTermItem {
  id: string;
  term: string;
  fullName?: string;
  domain: GlossaryDomain;
  meaning: string;
  workplaceExample: string;
}

export interface WorkspaceAppItem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  benefits: string[];
  practicalUse: string;
  appUrl: string;
}

export type DigitalBookMenu = 'sd' | 'smp' | 'sma' | 'umum';

export type DigitalBookTrack =
  | 'wajib'
  | 'keagamaan'
  | 'peminatan'
  | 'pengayaan';

export interface DigitalBookItem {
  id: string;
  menu: DigitalBookMenu;
  track?: DigitalBookTrack;
  title: string;
  subjectOrCategory: string;
  gradeOrTag: string;
  publisherOrSource: string;
  description: string;
  pageCountLabel?: string;
  fileSizeLabel?: string;
  fileName: string;
  pdfUrl?: string;
  coverUrl?: string;
  addedAt?: string;
}

export interface StructuredAddress {
  province: string;
  regency: string;
  district: string;
  village: string;
  detail: string;
}

export type ReadingVisualKind =
  | 'ecosystem'
  | 'informatics-vs-skill'
  | 'ipo-architecture'
  | 'four-pillars-overview'
  | 'decomposition'
  | 'pattern'
  | 'abstraction'
  | 'algorithm';

export interface ReadingParagraphItem {
  id: string;
  heading: string;
  body: string;
  keyTakeaway?: string;
  visualKind?: ReadingVisualKind;
}

export interface ReadingMaterialSpec {
  title: string;
  subtitle: string;
  visualCaption: string;
  paragraphs: ReadingParagraphItem[];
  quickCheckQuestion?: {
    question: string;
    options: [string, string, string];
    correctIndex: 0 | 1 | 2;
  };
  reflectionPrompt?: string;
}

export type Level1ModuleKind =
  | 'p5-window'
  | 'p6-shortcut'
  | 'p7-folder'
  | 'p8-naming'
  | 'p9-extension'
  | 'p10-zip'
  | 'p11-pagesetup'
  | 'p12-headerfooter'
  | 'p13-pdf'
  | 'p14-printdialog'
  | 'p15-printerfix'
  | 'p16-integrated';

export type Level2ModuleKind =
  | 'p17-security'
  | 'p18-gmail-filter'
  | 'p19-email-etiquette'
  | 'p20-drive-cloud'
  | 'p21-drive-share'
  | 'p22-docs-collab'
  | 'p23-docs-format'
  | 'p24-sheets-basics'
  | 'p25-sheets-formula'
  | 'p26-slides-master'
  | 'p27-forms-types'
  | 'p28-forms-logic'
  | 'p29-calendar'
  | 'p30-meet'
  | 'p31-event-flow'
  | 'p32-final-audit';

export type Level3ModuleKind =
  | 'p33-official-letter'
  | 'p35-formal-report'
  | 'p36-print-form'
  | 'p37-sheets-agg'
  | 'p38-if-basic'
  | 'p39-if-nested'
  | 'p40-sumif-countif'
  | 'p41-sumifs-countifs'
  | 'p42-vlookup'
  | 'p43-xlookup-iferror'
  | 'p44-data-validation'
  | 'p45-sort-filter'
  | 'p46-cashbook'
  | 'p47-inventory-archive'
  | 'p48-admin-exam';

export interface PracticeTaskItem {
  code?: string;
  meetingNumber?: number;
  text: string;
  typingDrill?: string;
  outputTarget?: string;
  mode: 'drive' | 'local';
  submissionType: TaskSubmissionType;
  submissionPlaceholder?: string;
  driveCopyUrl?: string | null;
  quickGuide?: PracticeTaskGuide;
  readingMaterial?: ReadingMaterialSpec;
  interactiveModule?: 'ipo-simulator' | 'thinking-lab' | 'algorithm-lab';
  level1Module?: Level1ModuleKind;
  level2Module?: Level2ModuleKind;
  level3Module?: Level3ModuleKind;
  practiceGuide?: string;
}

export interface LevelContinuationProject {
  title: string;
  brief: string;
  deliverables: string[];
  estimatedMeetings: string;
}

export interface CurriculumLevel {
  level: number;
  id: string;
  year: 1 | 2 | 3;
  semester: 1 | 2 | 3 | 4 | 5 | 6;
  semesterTag: string;
  sessionCount?: number;
  title: string;
  summarySkill: string;
  targetCheckpoint?: string;
  badgeTitle?: string;
  badgeSubtitle?: string;
  unlockedSkills: string[];
  toolName: string;
  practiceSteps: string[];
  practiceUrl: string | null; // null => "Segera Hadir"
  practiceTasks?: PracticeTaskItem[];
  continuationProject?: LevelContinuationProject;
}

export interface GraduateProfileItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface BatchScheduleSlot {
  id: string;
  time: string;
  batches: BatchNumber[];
  batchLabel: string;
  activeTopic: string;
  mentorName: string;
  maxPc: number;
}

export type TypingPredicate = 'Sangat Baik' | 'Baik' | 'Perlu Latihan';

export interface TypingSessionResult {
  wpm: number;
  accuracy: number;
  score: number;
  predicate: TypingPredicate;
  targetWpm: number;
  durationSeconds: number;
  correctChars: number;
  totalKeystrokes: number;
  completedAt: string;
}

export interface TypingHistoryEntry {
  wpm: number;
  score: number;
  accuracy: number;
  predicate: TypingPredicate;
  completedAt: string;
  label?: string;
}

export interface QuizQuestion {
  id: string;
  relatedTask: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LevelQuizAttemptSnapshot {
  correctCount: number;
  totalQuestions: number;
  score: number; // 0..100
  completedAt: string;
  bankVersion?: string;
  questionIds?: string[];
  answers?: number[];
  selectedByQuestionId?: Record<string, number>;
  optionOrderByQuestionId?: Record<string, number[]>;
}

export interface LevelQuizResult {
  level: number;
  correctCount: number;
  totalQuestions: number;
  score: number; // Official level score (0..100), preserved across bank upgrades
  bonusPointsAwarded: number;
  answers: number[];
  completedAt: string;
  bankVersion?: string;
  questionIds?: string[];
  selectedByQuestionId?: Record<string, number>;
  optionOrderByQuestionId?: Record<string, number[]>;
  officialScore?: number;
  officialCorrectCount?: number;
  officialTotalQuestions?: number;
  officialCompletedAt?: string;
  isCrossVersionRetake?: boolean;
  legacyOfficialRecord?: {
    correctCount: number;
    totalQuestions: number;
    score: number;
    bonusPointsAwarded: number;
    completedAt: string;
  };
  bestByVersion?: Record<string, LevelQuizAttemptSnapshot>;
  latestAttempt?: LevelQuizAttemptSnapshot;
}

export type LearningMode = 'online' | 'offline' | 'voucher' | 'vip';

export type LearningTrack = 'regular' | 'accelerate' | 'accelerate-vip';

export type AccelerateTierNumber = 1 | 2 | 3 | 4;

export type AccelerateTierStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'needs_revision'
  | 'passed';

export type AccelerateSyncStatus =
  | 'idle'
  | 'local_draft'
  | 'saving'
  | 'sync_failed'
  | 'synced';

export interface AccelerateVerifiedSnapshot {
  versionId: string;
  tier: AccelerateTierNumber;
  score: number;
  verifiedAt: string;
  verifiedBy?: string;
  workUrl?: string;
  secondaryUrl?: string;
  notes?: string;
  captureDataUrl?: string;
  checklistDone: string[];
  mentorCriteriaChecked: string[];
  mentorFeedback?: string;
}

export interface AccelerateScoreCorrection {
  previousScore?: number;
  newScore: number;
  previousStatus: AccelerateTierStatus;
  newStatus: AccelerateTierStatus;
  reason: string;
  correctedAt: string;
  correctedBy?: string;
}

export interface AccelerateTierSubmission {
  tier: AccelerateTierNumber;
  status: AccelerateTierStatus;
  syncStatus?: AccelerateSyncStatus;
  syncError?: string;
  storageConfirmed?: boolean;
  submissionId?: string;
  score?: number;
  workUrl?: string;
  secondaryUrl?: string;
  notes?: string;
  captureDataUrl?: string;
  checklistDone?: string[];
  mentorCriteriaChecked?: string[];
  mentorReviewed?: boolean;
  submittedAt?: string;
  verifiedAt?: string;
  mentorFeedback?: string;
  verifiedSnapshot?: AccelerateVerifiedSnapshot;
  revisionStatus?: 'none' | 'in_progress' | 'submitted';
  revisionWorkUrl?: string;
  revisionSecondaryUrl?: string;
  revisionNotes?: string;
  revisionCaptureDataUrl?: string;
  revisionChecklistDone?: string[];
  revisionUpdatedAt?: string;
  correctionHistory?: AccelerateScoreCorrection[];
}

export interface AccelerateStudentProgress {
  activeTier: AccelerateTierNumber;
  graduated?: boolean;
  graduatedAt?: string;
  updatedAt?: string;
  tiers: Record<number, AccelerateTierSubmission>;
}

export type AccelerateVipModuleNumber =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12;

export type AccelerateVipModuleStatus =
  | 'not_started'
  | 'in_progress'
  | 'submitted'
  | 'needs_revision'
  | 'passed';

export interface AccelerateVipVerifiedSnapshot {
  workUrl: string;
  notes?: string;
  captureDataUrl?: string;
  submittedAt: string;
  verifiedAt: string;
  score: number;
  mentorReviewed: true;
}

export interface AccelerateVipModuleSubmission {
  moduleNumber: AccelerateVipModuleNumber;
  status: AccelerateVipModuleStatus;
  syncStatus?: AccelerateSyncStatus;
  syncError?: string;
  storageConfirmed?: boolean;
  workUrl?: string;
  notes?: string;
  captureDataUrl?: string;
  submittedAt?: string;
  verifiedAt?: string;
  score?: number;
  mentorReviewed?: boolean;
  mentorFeedback?: string;
  verifiedSnapshot?: AccelerateVipVerifiedSnapshot;
  revisionWorkUrl?: string;
  revisionNotes?: string;
  revisionCaptureDataUrl?: string;
  revisionStatus?: 'draft' | 'submitted' | 'needs_revision';
  revisionSubmittedAt?: string;
  correctionHistory?: AccelerateScoreCorrection[];
}

export interface AccelerateVipProgress {
  activeModule: AccelerateVipModuleNumber;
  completedCount: number;
  totalModules: 12;
  progressPct: number;
  graduated?: boolean;
  graduatedAt?: string;
  certificateScore?: number;
  certificateIssuedAt?: string;
  updatedAt?: string;
  modules: Record<number, AccelerateVipModuleSubmission>;
}

export type SubscriptionType = 'regular' | 'free' | 'voucher';

export type CashEntrySource =
  | 'manual-subscription'
  | 'transfer-proof'
  | 'voucher'
  | 'manual-journal';

export interface CashJournalEntry {
  id: string;
  studentId?: string;
  studentCode?: string;
  studentName: string;
  batch?: BatchNumber;
  subscriptionType?: SubscriptionType;
  learningMode?: LearningMode;
  amount: number;
  paymentMethod: 'Cash / Manual' | 'Bank Transfer' | 'Voucher';
  source: CashEntrySource;
  validityLabel?: string;
  note?: string;
  recordedBy?: string;
  recordedAt: string;
}

export interface StudentGameProgress {
  highestLevelCompleted: number; // 0..100
  totalSolved: number;
  totalAttempts: number;
  level50CompletedAt?: string;
  level100CompletedAt?: string;
  lastPlayedAt?: string;
  englishMasteredCount?: number;
  englishScorePct?: number;
  booksOpenedCount?: number;
}

export interface StudentRecord {
  id: string;
  studentCode: string; // e.g. IDS-2026-0001
  name: string;
  birthPlace: string;
  birthDate: string;
  parentName?: string;
  parentPhoneNumber?: string;
  schoolOrigin: string;
  gradeClass: string;
  address: string;
  structuredAddress?: StructuredAddress;
  email: string;
  phoneNumber: string;
  photoDataUrl?: string;
  batch: BatchNumber;
  pcNumber: number;
  vipReservedBatches?: BatchNumber[];
  level: number; // 0..10
  score: number; // active level score 0..100
  levelScores: Record<number, number>;
  mentorNote: string;
  graduated?: boolean;
  lastVerifiedAt?: string;
  bestTypingWpm?: number;
  bestTypingScore?: number;
  lastTypingSession?: TypingSessionResult;
  typingHistoryCount?: number;
  typingCompletedKeys?: string[];
  typingHistory?: TypingHistoryEntry[];
  liveActivity?: StudentLiveActivity;
  helpRequest?: StudentHelpRequest;
  taskSubmissions?: Record<string, StudentTaskSubmission>;
  quizResults?: Record<number, LevelQuizResult>;
  lastSessionDate?: string; // YYYY-MM-DD of the most recent active lab session
  attendanceDates?: string[]; // Unique YYYY-MM-DD dates when student logged in
  gameProgress?: StudentGameProgress;
  accessPin?: string; // 6-digit personal dashboard PIN created by student
  learningMode?: LearningMode;
  learningTrack?: LearningTrack;
  accelerateProgress?: AccelerateStudentProgress;
  accelerateVipProgress?: AccelerateVipProgress;
  subscriptionType?: SubscriptionType;
  voucherCode?: string;
  monthlyFee?: number;
  transferProofDataUrl?: string;
  transferUploadedAt?: string;
  subscriptionStartDate?: string;
  subscriptionExpiresAt?: string;
  subscriptionDeactivated?: boolean;
  subscriptionDeactivatedAt?: string;
  subscriptionGraduated?: boolean;
  subscriptionGraduatedAt?: string;
  agreedToTerms?: boolean;
  agreedMonthlyFee?: boolean;
  createdAt: string;
}

export interface ChatRoomMessage {
  id: string;
  roomId: string; // 'all' | 'batch-1' .. 'batch-10'
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  senderBatch?: BatchNumber | 'test';
  senderPc?: number;
  senderLevel?: number;
  senderPhotoUrl?: string;
  text: string;
  createdAt: string;
}

export interface ApplicantRecord {
  id: string;
  studentCode?: string;
  name: string;
  birthPlace: string;
  birthDate: string;
  parentName?: string;
  parentPhoneNumber?: string;
  schoolOrigin: string;
  gradeClass: string;
  address: string;
  structuredAddress?: StructuredAddress;
  email: string;
  phoneNumber: string;
  photoDataUrl?: string;
  learningMode?: LearningMode;
  subscriptionType?: SubscriptionType;
  voucherCode?: string;
  monthlyFee?: number;
  transferProofDataUrl?: string;
  transferUploadedAt?: string;
  subscriptionStartDate?: string;
  subscriptionExpiresAt?: string;
  subscriptionDeactivated?: boolean;
  subscriptionDeactivatedAt?: string;
  subscriptionGraduated?: boolean;
  subscriptionGraduatedAt?: string;
  agreedToTerms?: boolean;
  agreedMonthlyFee?: boolean;
  isWaitlist?: boolean;
  submittedAt: string;
  verificationStatus?: 'pending' | 'verified';
  verifiedAt?: string;
}

export interface NewStudentInput {
  studentCode?: string;
  name: string;
  birthPlace: string;
  birthDate: string;
  parentName?: string;
  parentPhoneNumber?: string;
  schoolOrigin: string;
  gradeClass: string;
  address: string;
  structuredAddress?: StructuredAddress;
  email: string;
  phoneNumber: string;
  photoDataUrl?: string;
  learningMode?: LearningMode;
  subscriptionType?: SubscriptionType;
  voucherCode?: string;
  monthlyFee?: number;
  transferProofDataUrl?: string;
  transferUploadedAt?: string;
  subscriptionStartDate?: string;
  subscriptionExpiresAt?: string;
  subscriptionDeactivated?: boolean;
  subscriptionDeactivatedAt?: string;
  subscriptionGraduated?: boolean;
  subscriptionGraduatedAt?: string;
  agreedToTerms?: boolean;
  agreedMonthlyFee?: boolean;
  isWaitlist?: boolean;
  batch: BatchNumber;
  pcNumber: number;
  vipReservedBatches?: BatchNumber[];
  initialLevel: number;
}

export interface LabAttentionState {
  active: boolean;
  message: string;
  updatedAt: string;
  activatedBy?: string;
}

export type VipScreenTimePreset =
  | 'intl-60-15'
  | 'intl-50-10'
  | 'who-aap-120'
  | 'off';

export interface VipScreenTimeSettings {
  enabled: boolean;
  preset: VipScreenTimePreset;
  workBlockMinutes: number;
  mandatoryBreakMinutes: number;
  dailyMaxMinutes: number;
  eyeReminderIntervalMinutes: number;
  updatedAt: string;
  updatedBy?: string;
}
