export type ThemeMode = 'light' | 'dark';

export type AppPage = 'general' | 'parents' | 'lab';

export type UserRole = 'student' | 'mentor';

export type LabMenu = 'practice' | 'schedule' | 'mentor' | 'add-student';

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
}

export type TaskSubmissionType = 'text' | 'url' | 'both';

export type TaskSubmissionStatus =
  | 'belum_mulai'
  | 'sedang_dikerjakan'
  | 'siap_dinilai'
  | 'pending_minggu_lalu'
  | 'lulus';

export interface StudentTaskSubmission {
  level: number;
  stepIndex: number;
  taskText: string;
  status: TaskSubmissionStatus;
  startedAt?: string;
  submittedAt?: string;
  answerText?: string;
  workUrl?: string;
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
    };

export interface PracticeTaskGuide {
  title: string;
  subtitle: string;
  steps: string[];
  appUrl?: string;
  appLabel?: string;
}

export interface PracticeTaskItem {
  text: string;
  mode: 'drive' | 'local';
  submissionType: TaskSubmissionType;
  submissionPlaceholder?: string;
  driveCopyUrl?: string | null;
  quickGuide?: PracticeTaskGuide;
}

export interface CurriculumLevel {
  level: number;
  id: string;
  year: 1 | 2 | 3;
  semester: 1 | 2 | 3 | 4 | 5 | 6;
  semesterTag: string;
  title: string;
  summarySkill: string;
  unlockedSkills: string[];
  toolName: string;
  practiceSteps: string[];
  practiceUrl: string | null; // null => "Segera Hadir"
  practiceTasks?: PracticeTaskItem[];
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

export interface StudentRecord {
  id: string;
  studentCode: string; // e.g. DEA-101
  name: string;
  birthPlace: string;
  birthDate: string;
  schoolOrigin: string;
  gradeClass: string;
  address: string;
  email: string;
  phoneNumber: string;
  photoDataUrl?: string;
  batch: BatchNumber;
  pcNumber: number;
  level: number; // 1..10
  score: number; // active level score 0..100
  levelScores: Record<number, number>;
  mentorNote: string;
  graduated?: boolean;
  lastVerifiedAt?: string;
  bestTypingWpm?: number;
  bestTypingScore?: number;
  lastTypingSession?: TypingSessionResult;
  typingHistoryCount?: number;
  liveActivity?: StudentLiveActivity;
  taskSubmissions?: Record<string, StudentTaskSubmission>;
  lastSessionDate?: string; // YYYY-MM-DD of the most recent active lab session
  createdAt: string;
}

export interface NewStudentInput {
  name: string;
  birthPlace: string;
  birthDate: string;
  schoolOrigin: string;
  gradeClass: string;
  address: string;
  email: string;
  phoneNumber: string;
  photoDataUrl?: string;
  batch: BatchNumber;
  pcNumber: number;
  initialLevel: number;
}
