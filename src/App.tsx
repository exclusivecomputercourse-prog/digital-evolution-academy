import { useEffect, useMemo, useState } from 'react';
import { AddStudentView } from './components/AddStudentView';
import { DashboardView } from './components/DashboardView';
import { GeneralView } from './components/GeneralView';
import { LoginView } from './components/LoginView';
import { ParentsPortalView } from './components/ParentsPortalView';
import { ScheduleView } from './components/ScheduleView';
import { Sidebar } from './components/Sidebar';
import { StudentOnboardingView } from './components/StudentOnboardingView';
import { StudentsView } from './components/StudentsView';
import { TopBar } from './components/TopBar';
import { INITIAL_STUDENTS, MAX_LEVEL, getLevelMeta } from './data/mockData';
import { signOutAuth } from './services/firebaseAuth';
import {
  AppPage,
  AuthUser,
  BatchNumber,
  LabMenu,
  NewStudentInput,
  StudentRecord,
  StudentTaskSubmission,
  ThemeMode,
  TypingSessionResult,
  UserRole,
} from './types/lms';
import {
  applySessionRolloverPendingCheck,
  getLocalDateKey,
  markUnpassedTasksAsPending,
  normalizeTaskStatus,
} from './utils/taskStatus';

const STUDENTS_STORAGE_KEY = 'dea_students_v3';
const LEGACY_DUMMY_IDS = new Set([
  'stu-dea-101',
  'stu-dea-204',
  'stu-dea-307',
  'stu-dea-602',
  'stu-dea-805',
]);

function loadStoredStudents(): StudentRecord[] {
  try {
    const raw = window.localStorage.getItem(STUDENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((s: StudentRecord) => !LEGACY_DUMMY_IDS.has(s.id))
        : INITIAL_STUDENTS;
    }

    // Preserve any real students added under v2 while wiping the 5 dummy records
    const legacyRaw = window.localStorage.getItem('dea_students_v2');
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      window.localStorage.removeItem('dea_students_v2');
      if (Array.isArray(legacyParsed)) {
        return legacyParsed.filter(
          (s: StudentRecord) => !LEGACY_DUMMY_IDS.has(s.id)
        );
      }
    }

    return INITIAL_STUDENTS;
  } catch {
    return INITIAL_STUDENTS;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [activePage, setActivePage] = useState<AppPage>('general');

  // Shared live state connecting Umum, Orang Tua, and Lab Praktik
  const [students, setStudents] = useState<StudentRecord[]>(loadStoredStudents);
  const [trackedStudentId, setTrackedStudentId] = useState<string | null>(
    () => loadStoredStudents()[0]?.id ?? null
  );

  // Lab Praktik Auth & Navigation State
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeLabMenu, setActiveLabMenu] = useState<LabMenu>('practice');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mentorBatchFilter, setMentorBatchFilter] = useState<
    BatchNumber | 'all'
  >('all');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STUDENTS_STORAGE_KEY,
        JSON.stringify(students)
      );
    } catch {
      // Ignore storage quota issues safely
    }
  }, [students]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const currentLabStudent = useMemo<StudentRecord | null>(() => {
    if (!user || students.length === 0) return null;
    if (user.studentRecordId) {
      const exact = students.find((s) => s.id === user.studentRecordId);
      if (exact) return exact;
    }
    const byEmail = students.find(
      (s) => s.email.toLowerCase() === user.email.toLowerCase()
    );
    if (byEmail) return byEmail;
    if (user.role === 'mentor' || user.batch === 'test') {
      return students.find((s) => s.batch === user.batch) ?? students[0];
    }
    return null;
  }, [user, students]);

  const needsStudentOnboarding = useMemo(() => {
    if (!user || user.role !== 'student' || user.batch === 'test') {
      return false;
    }
    if (user.studentRecordId && students.some((s) => s.id === user.studentRecordId)) {
      return false;
    }
    return !students.some(
      (s) => s.email.toLowerCase() === user.email.toLowerCase()
    );
  }, [user, students]);

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    const matched =
      authenticatedUser.role === 'student'
        ? students.find(
            (s) =>
              s.email.toLowerCase() === authenticatedUser.email.toLowerCase()
          )
        : undefined;

    if (matched) {
      const todayKey = getLocalDateKey();
      setStudents((prev) =>
        prev.map((s) =>
          s.id === matched.id
            ? applySessionRolloverPendingCheck(s, todayKey)
            : s
        )
      );
    }

    setUser(
      matched
        ? {
            ...authenticatedUser,
            name: matched.name,
            batch: matched.batch,
            studentRecordId: matched.id,
          }
        : authenticatedUser
    );
    setActivePage('lab');
    setActiveLabMenu(authenticatedUser.role === 'mentor' ? 'mentor' : 'practice');
    setMentorBatchFilter('all');
  };

  const handleLogout = async () => {
    await signOutAuth();
    setUser(null);
    setMobileSidebarOpen(false);
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    if (!user || user.role === nextRole) return;
    const batchStudent =
      students.find((s) => s.batch === user.batch) ?? students[0];
    setUser({
      ...user,
      role: nextRole,
      name:
        nextRole === 'mentor'
          ? 'Mentor DEA'
          : batchStudent?.name ?? `Siswa Batch ${user.batch}`,
      email:
        nextRole === 'mentor'
          ? 'mentor@digitalevolution.id'
          : batchStudent?.email ?? `siswa.batch${user.batch}@digitalevolution.id`,
      studentRecordId: nextRole === 'student' ? batchStudent?.id : undefined,
    });
  };

  const handleAddStudent = (input: NewStudentInput): StudentRecord => {
    const maxCodeNum = students.reduce((max, s) => {
      const match = s.studentCode.match(/DEA-(\d+)/);
      const num = match ? Number(match[1]) : 0;
      return num > max ? num : max;
    }, 0);

    const nextCode = `DEA-${String(maxCodeNum + 1).padStart(3, '0')}`;
    const levelScores: Record<number, number> = {};
    for (let lvl = 1; lvl < input.initialLevel; lvl++) {
      levelScores[lvl] = 90;
    }
    levelScores[input.initialLevel] = 0;

    const startMeta = getLevelMeta(input.initialLevel);
    const newRecord: StudentRecord = {
      id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentCode: nextCode,
      name: input.name,
      birthPlace: input.birthPlace,
      birthDate: input.birthDate,
      schoolOrigin: input.schoolOrigin,
      gradeClass: input.gradeClass,
      address: input.address,
      email: input.email,
      phoneNumber: input.phoneNumber,
      photoDataUrl: input.photoDataUrl,
      batch: input.batch,
      pcNumber: input.pcNumber,
      level: input.initialLevel,
      score: 0,
      levelScores,
      mentorNote: `Siswa baru terdaftar pada Level ${input.initialLevel} (${startMeta.title}). Siap memulai sesi praktik mingguan.`,
      lastSessionDate: getLocalDateKey(),
      createdAt: new Date().toISOString(),
    };

    setStudents((prev) => [...prev, newRecord]);
    setTrackedStudentId(newRecord.id);
    return newRecord;
  };

  const handleCompleteStudentOnboarding = (input: NewStudentInput) => {
    const created = handleAddStudent(input);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            name: created.name,
            email: created.email,
            batch: created.batch,
            studentRecordId: created.id,
          }
        : null
    );
    setActiveLabMenu('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => {
      const next = prev.filter((s) => s.id !== studentId);
      if (trackedStudentId === studentId) {
        setTrackedStudentId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleVerifyGraduation = (studentId: string) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId || student.graduated) return student;

        const passedLevel = student.level;
        const passedScore = student.score;
        const updatedScores: Record<number, number> = {
          ...student.levelScores,
          [passedLevel]: passedScore,
        };

        // Mark all tasks in passedLevel as 'lulus'
        const levelMeta = getLevelMeta(passedLevel);
        const levelTexts =
          levelMeta.practiceTasks?.map((t) => t.text) ?? levelMeta.practiceSteps;
        const nextSubmissions: Record<string, StudentTaskSubmission> = {
          ...(student.taskSubmissions ?? {}),
        };
        levelTexts.forEach((taskText, idx) => {
          const key = `L${passedLevel}-S${idx}`;
          const existing = nextSubmissions[key];
          nextSubmissions[key] = {
            level: passedLevel,
            stepIndex: idx,
            taskText,
            status: 'lulus',
            startedAt: existing?.startedAt,
            submittedAt: existing?.submittedAt ?? new Date().toISOString(),
            answerText: existing?.answerText,
            workUrl: existing?.workUrl,
          };
        });

        if (passedLevel >= MAX_LEVEL) {
          return {
            ...student,
            graduated: true,
            levelScores: updatedScores,
            taskSubmissions: nextSubmissions,
            mentorNote: `Lulus seluruh 10 Level Program 3 Tahun dengan skor akhir ${passedScore}%. Portofolio web dan Capstone Project telah terverifikasi.`,
            lastVerifiedAt: new Date().toISOString(),
          };
        }

        const nextLevel = passedLevel + 1;
        const nextLevelMeta = getLevelMeta(nextLevel);
        const initialNextScore = 82;
        return {
          ...student,
          level: nextLevel,
          score: initialNextScore,
          levelScores: {
            ...updatedScores,
            [nextLevel]: initialNextScore,
          },
          taskSubmissions: nextSubmissions,
          liveActivity: {
            kind: 'idle',
            label: 'Belum Mulai',
            updatedAt: new Date().toISOString(),
          },
          mentorNote: `Lulus Level ${passedLevel} dengan skor ${passedScore}%. Kini melanjutkan praktik Level ${nextLevel} (${nextLevelMeta.title}).`,
          lastVerifiedAt: new Date().toISOString(),
        };
      })
    );

    setTrackedStudentId(studentId);
  };

  const handleAdjustScore = (studentId: string, delta: number) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId || student.graduated) return student;
        const nextScore = Math.max(0, Math.min(100, student.score + delta));
        return {
          ...student,
          score: nextScore,
          levelScores: {
            ...student.levelScores,
            [student.level]: nextScore,
          },
        };
      })
    );
  };

  const handleSaveTypingScore = (
    studentId: string,
    result: TypingSessionResult
  ) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        return {
          ...student,
          bestTypingWpm: Math.max(student.bestTypingWpm ?? 0, result.wpm),
          bestTypingScore: Math.max(student.bestTypingScore ?? 0, result.score),
          lastTypingSession: result,
          typingHistoryCount: (student.typingHistoryCount ?? 0) + 1,
        };
      })
    );
    setTrackedStudentId(studentId);
  };

  const handleTypingStart = (studentId: string) => {
    const now = new Date().toISOString();
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        return {
          ...student,
          liveActivity: {
            kind: 'typing',
            label: 'Mengetik 10 Menit',
            updatedAt: now,
          },
        };
      })
    );
  };

  const handleStartTask = (
    studentId: string,
    params: { level: number; stepIndex: number; taskText: string }
  ) => {
    const now = new Date().toISOString();
    const key = `L${params.level}-S${params.stepIndex}`;
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        const existing = student.taskSubmissions?.[key];
        const curStatus = normalizeTaskStatus(existing?.status);
        const nextStatus =
          curStatus === 'siap_dinilai' ||
          curStatus === 'lulus' ||
          curStatus === 'pending_minggu_lalu'
            ? curStatus
            : 'sedang_dikerjakan';
        return {
          ...student,
          lastSessionDate: getLocalDateKey(),
          liveActivity: {
            kind: 'working',
            level: params.level,
            stepIndex: params.stepIndex,
            label: `Sedang Mengerjakan Tugas ${params.stepIndex + 1}`,
            updatedAt: now,
          },
          taskSubmissions: {
            ...student.taskSubmissions,
            [key]: {
              level: params.level,
              stepIndex: params.stepIndex,
              taskText: params.taskText,
              status: nextStatus,
              startedAt: existing?.startedAt ?? now,
              submittedAt: existing?.submittedAt,
              answerText: existing?.answerText,
              workUrl: existing?.workUrl,
            },
          },
        };
      })
    );
  };

  const handleSubmitTaskWork = (
    studentId: string,
    params: {
      level: number;
      stepIndex: number;
      taskText: string;
      answerText?: string;
      workUrl?: string;
    }
  ) => {
    const now = new Date().toISOString();
    const key = `L${params.level}-S${params.stepIndex}`;
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id !== studentId) return student;
        const existing = student.taskSubmissions?.[key];
        return {
          ...student,
          lastSessionDate: getLocalDateKey(),
          liveActivity: {
            kind: 'ready',
            level: params.level,
            stepIndex: params.stepIndex,
            label: `Siap Dinilai (Tugas ${params.stepIndex + 1})`,
            updatedAt: now,
          },
          taskSubmissions: {
            ...student.taskSubmissions,
            [key]: {
              level: params.level,
              stepIndex: params.stepIndex,
              taskText: params.taskText,
              status: 'siap_dinilai',
              startedAt: existing?.startedAt ?? now,
              submittedAt: now,
              answerText:
                params.answerText !== undefined
                  ? params.answerText
                  : existing?.answerText,
              workUrl:
                params.workUrl !== undefined ? params.workUrl : existing?.workUrl,
            },
          },
        };
      })
    );
  };

  const handleMarkSessionPending = (studentId: string) => {
    const todayKey = getLocalDateKey();
    setStudents((prev) =>
      prev.map((student) =>
        student.id === studentId
          ? markUnpassedTasksAsPending(student, todayKey)
          : student
      )
    );
  };

  const handleViewParentsReport = (studentId: string) => {
    setTrackedStudentId(studentId);
    setActivePage('parents');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#131314] text-[#1E293B] dark:text-[#E3E3E3]">
      {/* Unified Persistent Top Bar: Umum · Orang Tua · Lab Praktik */}
      <TopBar
        activePage={activePage}
        user={user}
        theme={theme}
        onSelectPage={(page) => {
          setActivePage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleTheme={toggleTheme}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      {/* BAGIAN 1: Halaman Umum (Akses Terbuka Tanpa Login) */}
      {activePage === 'general' && (
        <main className="flex-1">
          <GeneralView
            students={students}
            onGoToParents={() => {
              setActivePage('parents');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToLab={() => {
              setActivePage('lab');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      )}

      {/* BAGIAN 2: Halaman Orang Tua (Akses Terbuka Tanpa Login Khusus) */}
      {activePage === 'parents' && (
        <main className="flex-1">
          <ParentsPortalView
            students={students}
            trackedStudentId={trackedStudentId}
            onSelectTrackedStudent={setTrackedStudentId}
            onGoToLab={() => {
              setActivePage('lab');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      )}

      {/* BAGIAN 3: Halaman Lab Praktik (Login Akun Google / OTP) */}
      {activePage === 'lab' && !user && (
        <main className="flex-1">
          <LoginView
            students={students}
            onAuthenticated={handleAuthenticated}
          />
        </main>
      )}

      {activePage === 'lab' && user && needsStudentOnboarding && user.batch !== 'test' && (
        <main className="flex-1">
          <StudentOnboardingView
            user={user}
            batch={user.batch}
            students={students}
            onCompleteOnboarding={handleCompleteStudentOnboarding}
            onLogout={handleLogout}
          />
        </main>
      )}

      {activePage === 'lab' && user && !needsStudentOnboarding && (
        <div className="flex-1 flex min-w-0">
          <Sidebar
            user={user}
            activeMenu={activeLabMenu}
            collapsed={sidebarCollapsed}
            mobileOpen={mobileSidebarOpen}
            onSelectMenu={setActiveLabMenu}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onSwitchRole={handleSwitchRole}
            onLogout={handleLogout}
          />

          <main className="flex-1 min-w-0 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-8 sm:py-10">
            {activeLabMenu === 'practice' && (
              <DashboardView
                user={user}
                currentStudent={currentLabStudent}
                allStudents={students}
                onTypingStart={handleTypingStart}
                onStartTask={handleStartTask}
                onSubmitTaskWork={handleSubmitTaskWork}
                onSaveTypingScore={handleSaveTypingScore}
                onOpenMentorPanel={() => setActiveLabMenu('mentor')}
                onOpenAddStudent={() => setActiveLabMenu('add-student')}
                onOpenSchedule={() => setActiveLabMenu('schedule')}
              />
            )}

            {activeLabMenu === 'schedule' && (
              <ScheduleView
                activeBatch={user.batch === 'test' ? 1 : user.batch}
                userRole={user.role}
                students={students}
                onInspectBatchStudents={(batch) => {
                  setMentorBatchFilter(batch);
                  setActiveLabMenu('mentor');
                }}
              />
            )}

            {activeLabMenu === 'mentor' && (
              <StudentsView
                userRole={user.role}
                students={students}
                initialBatchFilter={mentorBatchFilter}
                onVerifyGraduation={handleVerifyGraduation}
                onAdjustScore={handleAdjustScore}
                onMarkSessionPending={handleMarkSessionPending}
                onDeleteStudent={handleDeleteStudent}
                onSwitchToMentor={() => handleSwitchRole('mentor')}
                onOpenAddStudent={() => setActiveLabMenu('add-student')}
                onViewPublicReport={handleViewParentsReport}
              />
            )}

            {activeLabMenu === 'add-student' && (
              <AddStudentView
                userRole={user.role}
                defaultBatch={user.batch === 'test' ? 1 : user.batch}
                students={students}
                onAddStudent={handleAddStudent}
                onSwitchToMentor={() => handleSwitchRole('mentor')}
                onGoToMentorList={() => setActiveLabMenu('mentor')}
                onViewPublicReport={handleViewParentsReport}
              />
            )}
          </main>
        </div>
      )}
    </div>
  );
}
