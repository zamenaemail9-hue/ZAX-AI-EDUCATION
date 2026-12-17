import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENTS, COURSES, LESSONS } from '../data/teachersAndCourses';
import { getLessonTranslationStatus } from '../data/curriculumCore';
import { TranslationDict, translations } from '../i18n/translations';
import {
  AIConversationThread,
  AdminConfig,
  AppNotification,
  AuditLogEntry,
  ChatMessage,
  ContentReviewStatus,
  CourseModule,
  ExamAttempt,
  GatewayAuthSession,
  GatewayStatusInfo,
  Language,
  LessonItem,
  LessonScoreRecord,
  LocalizedText,
  SkillKey,
  StudyTask,
  TeacherRecommendation,
  ThemeMode,
  UserProfile,
  VocabReviewRecord,
  WritingSubmission,
} from '../types';
import { apiFetchJson } from '../lib/aiClient';
import {
  getFreshFirebaseIdToken,
  signInWithGooglePopup,
  signOutFirebase,
  subscribeFirebaseAuth,
} from '../lib/firebase';

const STORAGE_KEY = 'zax_ai_education_local_v1';

interface SpeakingSessionRecord {
  id: string;
  topicId: string;
  title: string;
  durationSec: number;
  checkedCount: number;
  completedAt: string;
}

interface GrammarAttempt {
  selectedIndex: number;
  correct: boolean;
  answeredAt: string;
}

interface LabCompletion {
  score: number;
  total: number;
  completedAt: string;
}

interface PersistedState {
  language: Language;
  theme: ThemeMode;
  profile: UserProfile;
  xp: number;
  awardedActivityIds: string[];
  completedLessons: string[];
  savedLessons: string[];
  difficultLessons: string[];
  lessonPositions: Record<string, number>;
  lessonScores: Record<string, LessonScoreRecord>;
  lessonExerciseProgress: Record<string, Record<string, { isCorrect: boolean; selectedText: string }>>;
  speechRate: number;
  customCourses: CourseModule[];
  customLessons: LessonItem[];
  lessonOverrides: Record<string, LessonItem>;
  grammarAttempts: Record<string, GrammarAttempt>;
  readingCompletions: Record<string, LabCompletion>;
  listeningCompletions: Record<string, LabCompletion>;
  speakingSessions: SpeakingSessionRecord[];
  writingSubmissions: WritingSubmission[];
  examAttempts: ExamAttempt[];
  examDrafts: Record<string, Record<string, string>>;
  vocabReviews: Record<string, VocabReviewRecord>;
  studyTasks: StudyTask[];
  dailyActivityMinutes: Record<string, number>;
  teacherChats: Record<string, ChatMessage[]>;
  aiConversations: Record<string, AIConversationThread[]>;
  activeConversationIds: Record<string, string>;
  notifications: AppNotification[];
  adminConfig: AdminConfig;
  auditLogs: AuditLogEntry[];
}

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_PROFILE: UserProfile = {
  id: 'local-adult-demo',
  displayName: 'Adult Learner',
  email: 'learner@local.preview',
  role: 'student',
  preferredLanguage: 'uz',
  isAdultConfirmed: true,
  currentLevel: 'Intermediate (B1-B2)',
  targetExam: 'IELTS Academic',
  targetScore: '7.0',
  plannedExamDate: addDaysISO(60),
  dailyStudyMinutes: 45,
  learningGoals: ['Academic Reading fluency', 'Structured Task 2 writing'],
  weakSkills: ['writing', 'speaking'],
  strongSkills: ['reading', 'grammar'],
  onboardingCompleted: false,
  isDemoSession: true,
  createdAt: new Date().toISOString(),
};

const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  aiGatewayEnabled: false,
  emergencyKillSwitch: false,
  dailyPerUserQuota: 10,
  dailyGlobalQuota: 100,
  configuredModelLabel: 'Server Gemini Gateway (Disabled in Local Preview)',
  adultOnlyGateRequired: true,
  featureFlags: {
    speakingLab: true,
    writingLab: true,
    readingLab: true,
    listeningLab: true,
    examsEngine: true,
    leaderboardOptIn: false,
  },
};

function createInitialState(): PersistedState {
  return {
    language: 'uz',
    theme: 'dark',
    profile: DEFAULT_PROFILE,
    xp: 0,
    awardedActivityIds: [],
    completedLessons: [],
    savedLessons: [],
    difficultLessons: [],
    lessonPositions: {},
    lessonScores: {},
    lessonExerciseProgress: {},
    speechRate: 1,
    customCourses: [],
    customLessons: [],
    lessonOverrides: {},
    grammarAttempts: {},
    readingCompletions: {},
    listeningCompletions: {},
    speakingSessions: [],
    writingSubmissions: [],
    examAttempts: [],
    examDrafts: {},
    vocabReviews: {},
    studyTasks: [],
    dailyActivityMinutes: {},
    teacherChats: {},
    aiConversations: {},
    activeConversationIds: {},
    notifications: [
      {
        id: 'notif-welcome',
        title: 'ZAX AI EDUCATION (Local Preview)',
        localizedTitle: {
          uz: 'ZAX AI EDUCATION (Mahalliy rejim)',
          en: 'ZAX AI EDUCATION (Local Preview)',
          ru: 'ZAX AI EDUCATION (Локальный режим)',
        },
        message: 'Welcome! Your progress is stored locally in this browser. Live cloud sync and Gemini AI are disabled until backend setup is requested.',
        localizedMessage: {
          uz: "Xush kelibsiz! Barcha natijalaringiz brauzeringizda xavfsiz saqlanadi. Jonli Gemini AI va bulutli sinxronlash server ulanmaguncha o'chirilgan.",
          en: 'Welcome! Your progress is stored locally in this browser. Live cloud sync and Gemini AI remain disabled until backend setup is requested.',
          ru: 'Добро пожаловать! Ваш прогресс сохраняется локально в браузере. Живой Gemini AI и облачная синхронизация отключены до подключения сервера.',
        },
        createdAt: new Date().toISOString(),
        read: false,
      },
    ],
    adminConfig: DEFAULT_ADMIN_CONFIG,
    auditLogs: [
      {
        id: 'audit-init',
        actor: 'System',
        action: 'LOCAL_PREVIEW_BOOT',
        detail: 'Initialized zero-budget client-only MVP state with AI gateway disabled.',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

const LEGACY_LESSON_ID_MAP: Record<string, string> = {
  'zero-01': 'z0-m02-l02',
  'zero-02': 'z0-m05-l01',
  'zero-03': 'z0-m03-l01',
};

const LEGACY_COURSE_ID_MAP: Record<string, string> = {
  'a1-grammar-foundations': 'beginner-a1',
  'general-english-foundation': 'elementary-a2',
};

function mapLessonIds(arr: unknown, fallback: string[]): string[] {
  if (!Array.isArray(arr)) return fallback;
  const out: string[] = [];
  for (const item of arr) {
    if (typeof item !== 'string') continue;
    const mapped = LEGACY_LESSON_ID_MAP[item] ?? item;
    if (!out.includes(mapped)) out.push(mapped);
  }
  return out;
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const base = createInitialState();
    const rawPositions = parsed.lessonPositions && typeof parsed.lessonPositions === 'object' ? parsed.lessonPositions : base.lessonPositions;
    const lessonPositions: Record<string, number> = {};
    for (const [k, v] of Object.entries(rawPositions)) {
      lessonPositions[LEGACY_LESSON_ID_MAP[k] ?? k] = v;
    }
    const customLessons = Array.isArray(parsed.customLessons)
      ? parsed.customLessons.map((l) => ({
          ...l,
          courseId: LEGACY_COURSE_ID_MAP[l.courseId] ?? l.courseId,
        }))
      : base.customLessons;

    return {
      ...base,
      ...parsed,
      awardedActivityIds: Array.isArray(parsed.awardedActivityIds) ? parsed.awardedActivityIds : base.awardedActivityIds,
      completedLessons: mapLessonIds(parsed.completedLessons, base.completedLessons),
      savedLessons: mapLessonIds(parsed.savedLessons, base.savedLessons),
      difficultLessons: mapLessonIds(parsed.difficultLessons, base.difficultLessons),
      lessonPositions,
      lessonScores: parsed.lessonScores && typeof parsed.lessonScores === 'object' ? parsed.lessonScores : base.lessonScores,
      lessonExerciseProgress: parsed.lessonExerciseProgress && typeof parsed.lessonExerciseProgress === 'object' ? parsed.lessonExerciseProgress : base.lessonExerciseProgress,
      speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : 1,
      customCourses: Array.isArray(parsed.customCourses) ? parsed.customCourses : base.customCourses,
      customLessons,
      lessonOverrides: parsed.lessonOverrides && typeof parsed.lessonOverrides === 'object' ? parsed.lessonOverrides : base.lessonOverrides,
      speakingSessions: Array.isArray(parsed.speakingSessions) ? parsed.speakingSessions : base.speakingSessions,
      writingSubmissions: Array.isArray(parsed.writingSubmissions) ? parsed.writingSubmissions : base.writingSubmissions,
      examAttempts: Array.isArray(parsed.examAttempts) ? parsed.examAttempts : base.examAttempts,
      studyTasks: Array.isArray(parsed.studyTasks) ? parsed.studyTasks : base.studyTasks,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : base.auditLogs,
      grammarAttempts: parsed.grammarAttempts && typeof parsed.grammarAttempts === 'object' ? parsed.grammarAttempts : base.grammarAttempts,
      readingCompletions: parsed.readingCompletions && typeof parsed.readingCompletions === 'object' ? parsed.readingCompletions : base.readingCompletions,
      listeningCompletions: parsed.listeningCompletions && typeof parsed.listeningCompletions === 'object' ? parsed.listeningCompletions : base.listeningCompletions,
      examDrafts: parsed.examDrafts && typeof parsed.examDrafts === 'object' ? parsed.examDrafts : base.examDrafts,
      vocabReviews: parsed.vocabReviews && typeof parsed.vocabReviews === 'object' ? parsed.vocabReviews : base.vocabReviews,
      dailyActivityMinutes: parsed.dailyActivityMinutes && typeof parsed.dailyActivityMinutes === 'object' ? parsed.dailyActivityMinutes : base.dailyActivityMinutes,
      teacherChats: parsed.teacherChats && typeof parsed.teacherChats === 'object' ? parsed.teacherChats : base.teacherChats,
      aiConversations: parsed.aiConversations && typeof parsed.aiConversations === 'object' ? parsed.aiConversations : base.aiConversations,
      activeConversationIds: parsed.activeConversationIds && typeof parsed.activeConversationIds === 'object' ? parsed.activeConversationIds : base.activeConversationIds,
      profile: {
        ...base.profile,
        ...(parsed.profile ?? {}),
        weakSkills: Array.isArray(parsed.profile?.weakSkills) ? parsed.profile.weakSkills : base.profile.weakSkills,
        strongSkills: Array.isArray(parsed.profile?.strongSkills) ? parsed.profile.strongSkills : base.profile.strongSkills,
        learningGoals: Array.isArray(parsed.profile?.learningGoals) ? parsed.profile.learningGoals : base.profile.learningGoals,
      },
      adminConfig: {
        ...base.adminConfig,
        ...(parsed.adminConfig ?? {}),
        featureFlags: {
          ...base.adminConfig.featureFlags,
          ...(parsed.adminConfig?.featureFlags ?? {}),
        },
      },
    };
  } catch {
    return createInitialState();
  }
}

export function generateDeterministicTasks(profile: UserProfile): StudyTask[] {
  const today = getTodayISO();
  const tomorrow = addDaysISO(1);
  const dayAfter = addDaysISO(2);
  const weak = profile.weakSkills.length > 0 ? profile.weakSkills : (['reading', 'writing'] as SkillKey[]);
  const perTaskMin = Math.max(15, Math.round(profile.dailyStudyMinutes / 2));

  const routeMap: Record<SkillKey, string> = {
    reading: '/reading',
    listening: '/listening',
    writing: '/writing',
    speaking: '/speaking',
    grammar: '/grammar',
    vocabulary: '/vocabulary',
  };

  const localizedMap: Record<SkillKey, LocalizedText> = {
    reading: {
      uz: "1 ta Reading matnini o'qing va TFNG savollarini tekshiring",
      en: 'Complete 1 Academic Reading Passage & TFNG Review',
      ru: 'Пройдите 1 текст Reading и разберите TFNG',
    },
    listening: {
      uz: '1 ta Listening dialogini chalg‘ituvchilar tahlili bilan tinglang',
      en: 'Practice 1 Listening Script with Distractor Check',
      ru: 'Прослушайте 1 скрипт Listening и разберите ловушки',
    },
    writing: {
      uz: '1 ta Writing topshirig‘ini reja va chek-list bilan yozing',
      en: 'Draft & Self-Check 1 Structured Writing Prompt',
      ru: 'Напишите и проверьте 1 задание Writing Lab',
    },
    speaking: {
      uz: '1 ta vaqtli Speaking Part 2 mashqini bajaring',
      en: 'Record 1 Timed Speaking Part 2 Response',
      ru: 'Выполните 1 устное задание Speaking Part 2 с таймером',
    },
    grammar: {
      uz: "Grammatika qo'llanmasi va 6 ta aniqlik mashqini yeching",
      en: 'Solve 6 Targeted Grammar Accuracy Drills',
      ru: 'Решите 6 грамматических упражнений с разбором правил',
    },
    vocabulary: {
      uz: "10 ta akademik lug'at kartochkasini takrorlang",
      en: 'Review 10 Academic Spaced-Repetition Flashcards',
      ru: 'Повторите 10 карточек академических слов (SM-2)',
    },
  };

  const examTitle: LocalizedText = {
    uz: "Qisqa norasmiy diagnostika testini o'rganish rejimida yeching",
    en: 'Take Short Unofficial Diagnostic Exam Set',
    ru: 'Пройдите короткий диагностический тест в учебном режиме',
  };

  return [
    {
      id: `plan-${today}-1`,
      title: localizedMap[weak[0]].en,
      localizedTitle: localizedMap[weak[0]],
      skill: weak[0],
      durationMinutes: perTaskMin,
      scheduledDate: today,
      completed: false,
      route: routeMap[weak[0]],
      source: 'plan',
    },
    {
      id: `plan-${today}-2`,
      title: localizedMap.vocabulary.en,
      localizedTitle: localizedMap.vocabulary,
      skill: 'vocabulary',
      durationMinutes: 15,
      scheduledDate: today,
      completed: false,
      route: '/vocabulary',
      source: 'plan',
    },
    {
      id: `plan-${tomorrow}-1`,
      title: localizedMap[weak[1] ?? 'grammar'].en,
      localizedTitle: localizedMap[weak[1] ?? 'grammar'],
      skill: weak[1] ?? 'grammar',
      durationMinutes: perTaskMin,
      scheduledDate: tomorrow,
      completed: false,
      route: routeMap[weak[1] ?? 'grammar'],
      source: 'plan',
    },
    {
      id: `plan-${dayAfter}-1`,
      title: examTitle.en,
      localizedTitle: examTitle,
      skill: 'reading',
      durationMinutes: 15,
      scheduledDate: dayAfter,
      completed: false,
      route: '/exams',
      source: 'plan',
    },
  ];
}

interface AppContextValue {
  state: PersistedState;
  t: TranslationDict;
  language: Language;
  theme: ThemeMode;
  allCourses: CourseModule[];
  allLessons: LessonItem[];
  unlockedAchievements: string[];
  studyStreakDays: number;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setSpeechRate: (rate: number) => void;
  updateProfile: (patch: Partial<UserProfile>, regeneratePlan?: boolean) => void;
  completeLesson: (lessonId: string, minutes: number) => void;
  recordLessonAssessment: (lessonId: string, correct: number, total: number, minutes: number) => LessonScoreRecord;
  recordLessonExerciseAttempt: (lessonId: string, questionId: string, isCorrect: boolean, selectedText: string) => void;
  toggleSaveLesson: (lessonId: string) => void;
  toggleDifficultLesson: (lessonId: string) => void;
  setLessonStep: (lessonId: string, stepIndex: number) => void;
  saveCustomCourse: (course: CourseModule) => void;
  upsertLessonContent: (lesson: LessonItem) => void;
  updateLessonReviewStatus: (lessonId: string, status: ContentReviewStatus) => { ok: boolean; error?: string };
  recordGrammarAnswer: (questionId: string, selectedIndex: number, correct: boolean) => void;
  recordReadingCompletion: (passageId: string, score: number, total: number, minutes: number) => void;
  recordListeningCompletion: (scriptId: string, score: number, total: number, minutes: number) => void;
  recordSpeakingSession: (topicId: string, title: string, durationSec: number, checkedCount: number) => void;
  saveWritingSubmission: (submission: WritingSubmission, minutes?: number) => void;
  saveExamDraft: (examId: string, answers: Record<string, string>) => void;
  submitExamAttempt: (attempt: ExamAttempt, minutes: number) => void;
  reviewVocabCard: (cardId: string, rating: 'again' | 'good' | 'easy') => void;
  toggleSaveVocabCard: (cardId: string) => void;
  addStudyTask: (task: Omit<StudyTask, 'id'>) => void;
  toggleStudyTask: (taskId: string) => void;
  rescheduleStudyTask: (taskId: string, newDate: string) => void;
  deleteStudyTask: (taskId: string) => void;
  regenerateStudyPlan: () => void;
  logTeacherPromptAttempt: (teacherId: string, promptText: string) => void;
  clearTeacherChat: (teacherId: string) => void;
  authSession: GatewayAuthSession | null;
  gatewayStatus: GatewayStatusInfo | null;
  refreshGatewayStatus: (tokenOverride?: string | null) => Promise<void>;
  getActiveBearerToken: () => Promise<string | null>;
  signInGoogleForAI: () => Promise<{ ok: boolean; error?: string }>;
  redeemAdultTesterCode: (code: string, isAdultConfirmed: boolean) => Promise<{ ok: boolean; error?: string }>;
  claimAdminPasscode: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  loginAdminPasscode: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  signOutGatewaySession: () => Promise<void>;
  createConversationThread: (teacherId: string, title?: string, lessonId?: string) => string;
  selectConversationThread: (teacherId: string, threadId: string) => void;
  deleteConversationThread: (teacherId: string, threadId: string) => void;
  upsertThreadMessages: (teacherId: string, threadId: string, messages: ChatMessage[], titleHint?: string) => void;
  applyTeacherRecommendation: (
    teacherId: string,
    threadId: string,
    messageId: string,
    rec: TeacherRecommendation
  ) => void;
  markNotificationRead: (id: string) => void;
  updateAdminConfig: (patch: Partial<AdminConfig>, logAction?: string) => void;
  toggleFeatureFlag: (flag: keyof AdminConfig['featureFlags']) => void;
  exportAllData: () => string;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  // Gateway session tokens stay strictly in memory (never written to localStorage)
  const [authSession, setAuthSession] = useState<GatewayAuthSession | null>(null);
  const [gatewayStatus, setGatewayStatus] = useState<GatewayStatusInfo | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully in private mode
    }
  }, [state]);

  const refreshGatewayStatus = async (tokenOverride?: string | null): Promise<void> => {
    const activeToken =
      tokenOverride !== undefined
        ? tokenOverride
        : authSession?.authSource === 'firebase'
        ? (await getFreshFirebaseIdToken()) ?? authSession.token
        : authSession?.token ?? null;

    const [sessRes, statusRes] = await Promise.all([
      apiFetchJson<{
        authenticated: boolean;
        hasEnvAdminPasscode: boolean;
        adminPasscodeConfigured: boolean;
        geminiKeyConfigured: boolean;
        emergencyKillSwitch: boolean;
        publicAccessEnabled: boolean;
        caller: {
          userKey: string;
          displayName: string;
          email: string | null;
          authSource: 'firebase' | 'tester-code' | 'admin-passcode';
          isAdmin: boolean;
          isApprovedAdultTester: boolean;
        } | null;
        quota: GatewayStatusInfo['usage'];
      }>('/api/auth/session', { token: activeToken }),
      apiFetchJson<GatewayStatusInfo>('/api/ai/status', { token: activeToken }),
    ]);

    if (statusRes.ok && statusRes.data) {
      setGatewayStatus({
        ...statusRes.data,
        adminPasscodeConfigured: sessRes.data?.adminPasscodeConfigured,
        hasEnvAdminPasscode: sessRes.data?.hasEnvAdminPasscode,
      });
    } else if (sessRes.ok && sessRes.data) {
      setGatewayStatus({
        geminiKeyConfigured: sessRes.data.geminiKeyConfigured,
        emergencyKillSwitch: sessRes.data.emergencyKillSwitch,
        publicAccessEnabled: sessRes.data.publicAccessEnabled,
        authenticated: sessRes.data.authenticated,
        isAdmin: Boolean(sessRes.data.caller?.isAdmin),
        isApprovedAdultTester: Boolean(sessRes.data.caller?.isApprovedAdultTester),
        adminPasscodeConfigured: sessRes.data.adminPasscodeConfigured,
        hasEnvAdminPasscode: sessRes.data.hasEnvAdminPasscode,
        usage: sessRes.data.quota,
        teachers: {},
      });
    }

    if (sessRes.ok && sessRes.data?.authenticated && sessRes.data.caller && activeToken) {
      setAuthSession({
        token: activeToken,
        displayName: sessRes.data.caller.displayName,
        email: sessRes.data.caller.email,
        authSource: sessRes.data.caller.authSource,
        isAdmin: sessRes.data.caller.isAdmin,
        isApprovedAdultTester: sessRes.data.caller.isApprovedAdultTester,
      });
    }
  };

  useEffect(() => {
    void refreshGatewayStatus(null);
    const unsub = subscribeFirebaseAuth((fbUser) => {
      if (fbUser) {
        void fbUser.getIdToken().then((idToken) => refreshGatewayStatus(idToken));
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.language;
  }, [state.theme, state.language]);

  const awardXPOnce = (prev: PersistedState, activityId: string, amount: number, minutes = 0): PersistedState => {
    const today = getTodayISO();
    const nextMinutes = minutes > 0
      ? { ...prev.dailyActivityMinutes, [today]: (prev.dailyActivityMinutes[today] ?? 0) + minutes }
      : prev.dailyActivityMinutes;
    if (prev.awardedActivityIds.includes(activityId)) {
      return { ...prev, dailyActivityMinutes: nextMinutes };
    }
    return {
      ...prev,
      xp: prev.xp + amount,
      awardedActivityIds: [...prev.awardedActivityIds, activityId],
      dailyActivityMinutes: nextMinutes,
    };
  };

  const unlockedAchievements = useMemo(() => {
    const counts = {
      lessons: state.completedLessons.length,
      vocab: Object.keys(state.vocabReviews).length,
      grammar: Object.values(state.grammarAttempts).filter((g) => g.correct).length,
      exams: state.examAttempts.length,
      writing: state.writingSubmissions.length,
      speaking: state.speakingSessions.length,
      reading: Object.keys(state.readingCompletions).length,
      listening: Object.keys(state.listeningCompletions).length,
      streak: Object.values(state.dailyActivityMinutes).filter((m) => m > 0).length,
      tasks: state.studyTasks.filter((t) => t.completed).length,
    };
    return ACHIEVEMENTS.filter((a) => counts[a.metricKey] >= a.threshold).map((a) => a.id);
  }, [state]);

  const studyStreakDays = useMemo(() => {
    let streak = 0;
    for (let i = 0; i < 30; i += 1) {
      const iso = addDaysISO(-i);
      if ((state.dailyActivityMinutes[iso] ?? 0) > 0) {
        streak += 1;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }, [state.dailyActivityMinutes]);

  const allLessons = useMemo(() => {
    const baseMerged = LESSONS.map((l) => state.lessonOverrides[l.id] ?? l);
    const baseIds = new Set(baseMerged.map((l) => l.id));
    const extras = state.customLessons.filter((l) => !baseIds.has(l.id));
    return [...baseMerged, ...extras];
  }, [state.customLessons, state.lessonOverrides]);

  const allCourses = useMemo(() => {
    const merged = [...COURSES, ...state.customCourses];
    return merged.map((course) => {
      const count = allLessons.filter((l) => l.courseId === course.id).length;
      return { ...course, lessonCount: count || course.lessonCount };
    });
  }, [state.customCourses, allLessons]);

  const value: AppContextValue = {
    state,
    t: translations[state.language],
    language: state.language,
    theme: state.theme,
    allCourses,
    allLessons,
    unlockedAchievements,
    studyStreakDays,
    setLanguage: (lang) =>
      setState((prev) => ({
        ...prev,
        language: lang,
        profile: { ...prev.profile, preferredLanguage: lang },
      })),
    setTheme: (theme) => setState((prev) => ({ ...prev, theme })),
    setSpeechRate: (speechRate) => setState((prev) => ({ ...prev, speechRate })),
    updateProfile: (patch, regeneratePlan = false) =>
      setState((prev) => {
        const nextProfile = { ...prev.profile, ...patch };
        return {
          ...prev,
          language: patch.preferredLanguage ?? prev.language,
          profile: nextProfile,
          studyTasks: regeneratePlan ? generateDeterministicTasks(nextProfile) : prev.studyTasks,
        };
      }),
    completeLesson: (lessonId, minutes) =>
      setState((prev) => {
        const already = prev.completedLessons.includes(lessonId);
        const updated = already
          ? prev
          : { ...prev, completedLessons: [...prev.completedLessons, lessonId] };
        return awardXPOnce(updated, `lesson:${lessonId}`, 40, minutes);
      }),
    recordLessonAssessment: (lessonId, correct, total, minutes) => {
      const safeTotal = Math.max(1, total);
      const scorePercent = Math.round((correct / safeTotal) * 100);
      const recommendation: LessonScoreRecord['recommendation'] =
        scorePercent < 60 ? 'review' : scorePercent < 80 ? 'practice' : 'next';
      let resultRecord: LessonScoreRecord = {
        lessonId,
        scorePercent,
        correct,
        total: safeTotal,
        attempts: 1,
        recommendation,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const prevRec = prev.lessonScores[lessonId];
        resultRecord = {
          ...resultRecord,
          attempts: (prevRec?.attempts ?? 0) + 1,
        };
        const shouldComplete = scorePercent >= 80 && !prev.completedLessons.includes(lessonId);
        const shouldFlagDifficult = scorePercent < 60 && !prev.difficultLessons.includes(lessonId);
        const nextState: PersistedState = {
          ...prev,
          lessonScores: { ...prev.lessonScores, [lessonId]: resultRecord },
          completedLessons: shouldComplete ? [...prev.completedLessons, lessonId] : prev.completedLessons,
          difficultLessons: shouldFlagDifficult
            ? [...prev.difficultLessons, lessonId]
            : prev.difficultLessons,
        };
        return scorePercent >= 80
          ? awardXPOnce(nextState, `lesson:${lessonId}`, 40, minutes)
          : awardXPOnce(nextState, `lesson-try:${lessonId}:${resultRecord.attempts}`, 10, Math.min(10, minutes));
      });
      return resultRecord;
    },
    recordLessonExerciseAttempt: (lessonId, questionId, isCorrect, selectedText) =>
      setState((prev) => ({
        ...prev,
        lessonExerciseProgress: {
          ...prev.lessonExerciseProgress,
          [lessonId]: {
            ...(prev.lessonExerciseProgress[lessonId] ?? {}),
            [questionId]: { isCorrect, selectedText },
          },
        },
      })),
    toggleSaveLesson: (lessonId) =>
      setState((prev) => {
        const exists = prev.savedLessons.includes(lessonId);
        return {
          ...prev,
          savedLessons: exists
            ? prev.savedLessons.filter((id) => id !== lessonId)
            : [...prev.savedLessons, lessonId],
        };
      }),
    toggleDifficultLesson: (lessonId) =>
      setState((prev) => {
        const exists = prev.difficultLessons.includes(lessonId);
        return {
          ...prev,
          difficultLessons: exists
            ? prev.difficultLessons.filter((id) => id !== lessonId)
            : [...prev.difficultLessons, lessonId],
        };
      }),
    setLessonStep: (lessonId, stepIndex) =>
      setState((prev) => ({
        ...prev,
        lessonPositions: { ...prev.lessonPositions, [lessonId]: stepIndex },
      })),
    saveCustomCourse: (course) =>
      setState((prev) => ({
        ...prev,
        customCourses: [...prev.customCourses.filter((c) => c.id !== course.id), { ...course, isCustom: true }],
        auditLogs: [
          {
            id: `audit-${Date.now()}`,
            actor: prev.profile.displayName,
            action: 'CMS_CREATE_COURSE',
            detail: `${course.id} (${course.title.en})`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ].slice(0, 40),
      })),
    upsertLessonContent: (lesson) =>
      setState((prev) => {
        const isBase = LESSONS.some((b) => b.id === lesson.id);
        const audit = {
          id: `audit-${Date.now()}`,
          actor: prev.profile.displayName,
          action: isBase ? 'CMS_UPDATE_LESSON' : 'CMS_SAVE_CUSTOM_LESSON',
          detail: `${lesson.id} (${lesson.reviewStatus})`,
          createdAt: new Date().toISOString(),
        };
        if (isBase) {
          return {
            ...prev,
            lessonOverrides: { ...prev.lessonOverrides, [lesson.id]: lesson },
            auditLogs: [audit, ...prev.auditLogs].slice(0, 40),
          };
        }
        return {
          ...prev,
          customLessons: [...prev.customLessons.filter((l) => l.id !== lesson.id), { ...lesson, isCustom: true }],
          auditLogs: [audit, ...prev.auditLogs].slice(0, 40),
        };
      }),
    updateLessonReviewStatus: (lessonId, status) => {
      const target = allLessons.find((l) => l.id === lessonId);
      if (!target) return { ok: false, error: 'Lesson not found' };
      const completeness = getLessonTranslationStatus(target);
      if (status === 'published' && !completeness.isComplete) {
        return {
          ok: false,
          error: `Missing translations: ${completeness.missingFields.slice(0, 5).join(', ')}`,
        };
      }
      const updated = { ...target, reviewStatus: status };
      const isBase = LESSONS.some((b) => b.id === lessonId);
      setState((prev) => ({
        ...prev,
        lessonOverrides: isBase ? { ...prev.lessonOverrides, [lessonId]: updated } : prev.lessonOverrides,
        customLessons: isBase
          ? prev.customLessons
          : prev.customLessons.map((l) => (l.id === lessonId ? updated : l)),
        auditLogs: [
          {
            id: `audit-${Date.now()}`,
            actor: prev.profile.displayName,
            action: 'CMS_REVIEW_STATUS',
            detail: `${lessonId} -> ${status}`,
            createdAt: new Date().toISOString(),
          },
          ...prev.auditLogs,
        ].slice(0, 40),
      }));
      return { ok: true };
    },
    recordGrammarAnswer: (questionId, selectedIndex, correct) =>
      setState((prev) => {
        const next = {
          ...prev,
          grammarAttempts: {
            ...prev.grammarAttempts,
            [questionId]: { selectedIndex, correct, answeredAt: new Date().toISOString() },
          },
        };
        return correct ? awardXPOnce(next, `grammar:${questionId}`, 15, 2) : next;
      }),
    recordReadingCompletion: (passageId, score, total, minutes) =>
      setState((prev) => {
        const next = {
          ...prev,
          readingCompletions: {
            ...prev.readingCompletions,
            [passageId]: { score, total, completedAt: new Date().toISOString() },
          },
        };
        return awardXPOnce(next, `reading:${passageId}`, 50, minutes);
      }),
    recordListeningCompletion: (scriptId, score, total, minutes) =>
      setState((prev) => {
        const next = {
          ...prev,
          listeningCompletions: {
            ...prev.listeningCompletions,
            [scriptId]: { score, total, completedAt: new Date().toISOString() },
          },
        };
        return awardXPOnce(next, `listening:${scriptId}`, 45, minutes);
      }),
    recordSpeakingSession: (topicId, title, durationSec, checkedCount) =>
      setState((prev) => {
        const record: SpeakingSessionRecord = {
          id: `sp-${Date.now()}`,
          topicId,
          title,
          durationSec,
          checkedCount,
          completedAt: new Date().toISOString(),
        };
        const next = {
          ...prev,
          speakingSessions: [record, ...prev.speakingSessions].slice(0, 30),
        };
        return awardXPOnce(next, `speaking:${topicId}`, 45, Math.max(2, Math.round(durationSec / 60)));
      }),
    saveWritingSubmission: (submission, minutes = 10) =>
      setState((prev) => {
        const others = prev.writingSubmissions.filter((w) => w.id !== submission.id);
        const next = {
          ...prev,
          writingSubmissions: [submission, ...others].slice(0, 30),
        };
        return submission.wordCount >= 40
          ? awardXPOnce(next, `writing:${submission.topicId}`, 60, minutes)
          : next;
      }),
    saveExamDraft: (examId, answers) =>
      setState((prev) => ({
        ...prev,
        examDrafts: { ...prev.examDrafts, [examId]: answers },
      })),
    submitExamAttempt: (attempt, minutes) =>
      setState((prev) => {
        const nextDrafts = { ...prev.examDrafts };
        delete nextDrafts[attempt.examId];
        const next = {
          ...prev,
          examDrafts: nextDrafts,
          examAttempts: [attempt, ...prev.examAttempts].slice(0, 30),
        };
        return awardXPOnce(next, `exam:${attempt.examId}`, 80, minutes);
      }),
    reviewVocabCard: (cardId, rating) =>
      setState((prev) => {
        const current = prev.vocabReviews[cardId] ?? {
          cardId,
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          nextReviewAt: getTodayISO(),
          mastery: 'new' as const,
          saved: false,
        };
        let repetitions = current.repetitions;
        let intervalDays = current.intervalDays;
        let easeFactor = current.easeFactor;
        if (rating === 'again') {
          repetitions = 0;
          intervalDays = 1;
          easeFactor = Math.max(1.3, easeFactor - 0.2);
        } else if (rating === 'good') {
          repetitions += 1;
          intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 3 : Math.round(intervalDays * easeFactor);
        } else {
          repetitions += 1;
          easeFactor = Math.min(2.8, easeFactor + 0.15);
          intervalDays = repetitions === 1 ? 3 : Math.round(Math.max(4, intervalDays) * easeFactor);
        }
        const mastery: VocabReviewRecord['mastery'] =
          repetitions === 0 ? 'learning' : repetitions < 3 ? 'review' : 'mastered';
        const nextRecord: VocabReviewRecord = {
          ...current,
          repetitions,
          intervalDays,
          easeFactor,
          nextReviewAt: addDaysISO(intervalDays),
          mastery,
        };
        const next = {
          ...prev,
          vocabReviews: { ...prev.vocabReviews, [cardId]: nextRecord },
        };
        return awardXPOnce(next, `vocab:${cardId}`, 10, 1);
      }),
    toggleSaveVocabCard: (cardId) =>
      setState((prev) => {
        const current = prev.vocabReviews[cardId] ?? {
          cardId,
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          nextReviewAt: getTodayISO(),
          mastery: 'new' as const,
          saved: false,
        };
        return {
          ...prev,
          vocabReviews: {
            ...prev.vocabReviews,
            [cardId]: { ...current, saved: !current.saved },
          },
        };
      }),
    addStudyTask: (task) =>
      setState((prev) => ({
        ...prev,
        studyTasks: [{ ...task, id: `task-${Date.now()}` }, ...prev.studyTasks],
      })),
    toggleStudyTask: (taskId) =>
      setState((prev) => {
        const target = prev.studyTasks.find((t) => t.id === taskId);
        const nextTasks = prev.studyTasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        );
        const next = { ...prev, studyTasks: nextTasks };
        if (target && !target.completed) {
          return awardXPOnce(next, `task:${taskId}`, 25, target.durationMinutes);
        }
        return next;
      }),
    rescheduleStudyTask: (taskId, newDate) =>
      setState((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.map((t) =>
          t.id === taskId ? { ...t, scheduledDate: newDate } : t
        ),
      })),
    deleteStudyTask: (taskId) =>
      setState((prev) => ({
        ...prev,
        studyTasks: prev.studyTasks.filter((t) => t.id !== taskId),
      })),
    regenerateStudyPlan: () =>
      setState((prev) => ({
        ...prev,
        studyTasks: [
          ...generateDeterministicTasks(prev.profile),
          ...prev.studyTasks.filter((t) => t.source === 'custom'),
        ],
      })),
    logTeacherPromptAttempt: (teacherId, promptText) =>
      setState((prev) => {
        const existing = prev.teacherChats[teacherId] ?? [];
        const userMsg: ChatMessage = {
          id: `u-${Date.now()}`,
          role: 'user',
          text: promptText,
          createdAt: new Date().toISOString(),
        };
        const systemNotice: ChatMessage = {
          id: `s-${Date.now() + 1}`,
          role: 'system-notice',
          text: translations[prev.language].aiChat.noFakeResponsesNotice,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          teacherChats: {
            ...prev.teacherChats,
            [teacherId]: [...existing, userMsg, systemNotice].slice(-30),
          },
        };
      }),
    clearTeacherChat: (teacherId) =>
      setState((prev) => {
        const nextChats = { ...prev.teacherChats };
        delete nextChats[teacherId];
        const nextConvs = { ...prev.aiConversations };
        delete nextConvs[teacherId];
        const nextActive = { ...prev.activeConversationIds };
        delete nextActive[teacherId];
        return {
          ...prev,
          teacherChats: nextChats,
          aiConversations: nextConvs,
          activeConversationIds: nextActive,
        };
      }),
    authSession,
    gatewayStatus,
    refreshGatewayStatus,
    getActiveBearerToken: async () => {
      if (!authSession) return null;
      if (authSession.authSource === 'firebase') {
        return (await getFreshFirebaseIdToken()) ?? authSession.token;
      }
      return authSession.token;
    },
    signInGoogleForAI: async () => {
      const res = await signInWithGooglePopup();
      if (!res.ok || !res.idToken) {
        return { ok: false, error: res.error ?? 'Sign-in failed.' };
      }
      await refreshGatewayStatus(res.idToken);
      return { ok: true };
    },
    redeemAdultTesterCode: async (code, isAdultConfirmed) => {
      const res = await apiFetchJson<{
        ok: boolean;
        token: string;
        caller: {
          displayName: string;
          email: string | null;
          authSource: 'tester-code';
          isAdmin: boolean;
          isApprovedAdultTester: boolean;
        };
      }>('/api/auth/tester-code', {
        method: 'POST',
        body: { code, isAdultConfirmed },
      });
      if (!res.ok || !res.data?.token) {
        return { ok: false, error: res.error ?? 'Invalid invite code.' };
      }
      setAuthSession({
        token: res.data.token,
        displayName: res.data.caller.displayName,
        email: res.data.caller.email,
        authSource: 'tester-code',
        isAdmin: false,
        isApprovedAdultTester: true,
      });
      await refreshGatewayStatus(res.data.token);
      return { ok: true };
    },
    claimAdminPasscode: async (passcode) => {
      const res = await apiFetchJson<{
        ok: boolean;
        token: string;
        caller: {
          displayName: string;
          email: string | null;
          authSource: 'admin-passcode';
          isAdmin: boolean;
          isApprovedAdultTester: boolean;
        };
      }>('/api/auth/admin-claim', {
        method: 'POST',
        body: { passcode },
      });
      if (!res.ok || !res.data?.token) {
        return { ok: false, error: res.error ?? 'Failed to claim admin passcode.' };
      }
      setAuthSession({
        token: res.data.token,
        displayName: res.data.caller.displayName,
        email: res.data.caller.email,
        authSource: 'admin-passcode',
        isAdmin: true,
        isApprovedAdultTester: true,
      });
      await refreshGatewayStatus(res.data.token);
      return { ok: true };
    },
    loginAdminPasscode: async (passcode) => {
      const res = await apiFetchJson<{
        ok: boolean;
        token: string;
        caller: {
          displayName: string;
          email: string | null;
          authSource: 'admin-passcode';
          isAdmin: boolean;
          isApprovedAdultTester: boolean;
        };
      }>('/api/auth/admin-login', {
        method: 'POST',
        body: { passcode },
      });
      if (!res.ok || !res.data?.token) {
        return { ok: false, error: res.error ?? 'Invalid admin passcode.' };
      }
      setAuthSession({
        token: res.data.token,
        displayName: res.data.caller.displayName,
        email: res.data.caller.email,
        authSource: 'admin-passcode',
        isAdmin: true,
        isApprovedAdultTester: true,
      });
      await refreshGatewayStatus(res.data.token);
      return { ok: true };
    },
    signOutGatewaySession: async () => {
      if (authSession?.authSource === 'firebase') {
        await signOutFirebase();
      }
      setAuthSession(null);
      await refreshGatewayStatus(null);
    },
    createConversationThread: (teacherId, title, lessonId) => {
      const id = `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const newThread: AIConversationThread = {
        id,
        teacherId,
        title: title?.trim() || 'New conversation',
        updatedAt: now,
        lessonId,
        messages: [],
      };
      setState((prev) => ({
        ...prev,
        aiConversations: {
          ...prev.aiConversations,
          [teacherId]: [newThread, ...(prev.aiConversations[teacherId] ?? [])].slice(0, 25),
        },
        activeConversationIds: {
          ...prev.activeConversationIds,
          [teacherId]: id,
        },
      }));
      return id;
    },
    selectConversationThread: (teacherId, threadId) =>
      setState((prev) => ({
        ...prev,
        activeConversationIds: {
          ...prev.activeConversationIds,
          [teacherId]: threadId,
        },
      })),
    deleteConversationThread: (teacherId, threadId) =>
      setState((prev) => {
        const remaining = (prev.aiConversations[teacherId] ?? []).filter((c) => c.id !== threadId);
        const nextActive =
          prev.activeConversationIds[teacherId] === threadId
            ? remaining[0]?.id ?? ''
            : prev.activeConversationIds[teacherId] ?? '';
        return {
          ...prev,
          aiConversations: {
            ...prev.aiConversations,
            [teacherId]: remaining,
          },
          activeConversationIds: {
            ...prev.activeConversationIds,
            [teacherId]: nextActive,
          },
        };
      }),
    upsertThreadMessages: (teacherId, threadId, messages, titleHint) =>
      setState((prev) => {
        const existingList = prev.aiConversations[teacherId] ?? [];
        const exists = existingList.some((c) => c.id === threadId);
        const now = new Date().toISOString();
        const capped = messages.slice(-40);
        const nextList = exists
          ? existingList.map((c) =>
              c.id === threadId
                ? {
                    ...c,
                    title:
                      titleHint && c.title === 'New conversation'
                        ? titleHint.slice(0, 48)
                        : c.title,
                    updatedAt: now,
                    messages: capped,
                  }
                : c
            )
          : [
              {
                id: threadId,
                teacherId,
                title: (titleHint || 'Conversation').slice(0, 48),
                updatedAt: now,
                messages: capped,
              },
              ...existingList,
            ].slice(0, 25);

        return {
          ...prev,
          aiConversations: {
            ...prev.aiConversations,
            [teacherId]: nextList,
          },
          activeConversationIds: {
            ...prev.activeConversationIds,
            [teacherId]: threadId,
          },
        };
      }),
    applyTeacherRecommendation: (teacherId, threadId, messageId, rec) =>
      setState((prev) => {
        const today = getTodayISO();
        const newTask: StudyTask = {
          id: `task-ai-${Date.now()}`,
          title: rec.title.en,
          localizedTitle: rec.title,
          skill: rec.skill,
          durationMinutes: rec.durationMinutes,
          scheduledDate: today,
          completed: false,
          route: rec.route,
          source: 'custom',
        };
        const threads = (prev.aiConversations[teacherId] ?? []).map((th) =>
          th.id === threadId
            ? {
                ...th,
                messages: th.messages.map((m) =>
                  m.id === messageId && m.recommendation
                    ? { ...m, recommendation: { ...m.recommendation, applied: true } }
                    : m
                ),
              }
            : th
        );
        return {
          ...prev,
          studyTasks: [newTask, ...prev.studyTasks],
          aiConversations: {
            ...prev.aiConversations,
            [teacherId]: threads,
          },
        };
      }),
    markNotificationRead: (id) =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      })),
    updateAdminConfig: (patch, logAction) =>
      setState((prev) => {
        const nextLog: AuditLogEntry[] = logAction
          ? [
              {
                id: `audit-${Date.now()}`,
                actor: prev.profile.displayName,
                action: logAction,
                detail: JSON.stringify(patch),
                createdAt: new Date().toISOString(),
              },
              ...prev.auditLogs,
            ].slice(0, 40)
          : prev.auditLogs;
        return {
          ...prev,
          adminConfig: { ...prev.adminConfig, ...patch },
          auditLogs: nextLog,
        };
      }),
    toggleFeatureFlag: (flag) =>
      setState((prev) => {
        const nextVal = !prev.adminConfig.featureFlags[flag];
        return {
          ...prev,
          adminConfig: {
            ...prev.adminConfig,
            featureFlags: { ...prev.adminConfig.featureFlags, [flag]: nextVal },
          },
          auditLogs: [
            {
              id: `audit-${Date.now()}`,
              actor: prev.profile.displayName,
              action: 'TOGGLE_FEATURE_FLAG',
              detail: `${flag} -> ${String(nextVal)}`,
              createdAt: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ].slice(0, 40),
        };
      }),
    exportAllData: () => JSON.stringify(state, null, 2),
    resetAllData: () => {
      const fresh = createInitialState();
      setState(fresh);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
