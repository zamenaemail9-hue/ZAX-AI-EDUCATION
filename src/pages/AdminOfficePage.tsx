import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Database,
  Edit3,
  Eye,
  Plus,
  Shield,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  LISTENING_SCRIPTS,
  PRACTICE_EXAMS,
  READING_PASSAGES,
  SPEAKING_TOPICS,
  WRITING_TOPICS,
} from '../data/labsAndExams';
import {
  AI_TEACHERS,
  GRAMMAR_QUESTIONS,
  VOCABULARY_CARDS,
} from '../data/teachersAndCourses';
import { getLessonTranslationStatus } from '../data/curriculumCore';
import { useApp } from '../store/AppContext';
import {
  AdminConfig,
  CEFRLevel,
  ContentReviewStatus,
  CourseModule,
  ExerciseInteractionType,
  Language,
  LessonExerciseItem,
  LessonItem,
  LessonVocabItem,
  LocalizedText,
} from '../types';
import { AppShell } from '../components/Layout';
import { AdminAIGovernancePanel } from '../components/AdminAIGovernancePanel';

function emptyLocalized(): LocalizedText {
  return { uz: '', en: '', ru: '' };
}

function createBlankLesson(courseId: string): LessonItem {
  const makeEx = (id: string, stage: LessonExerciseItem['stage']): LessonExerciseItem => ({
    id,
    stage,
    prompt: { uz: "To'g'ri javobni tanlang:", en: 'Choose the correct option:', ru: 'Выберите правильный вариант:' },
    englishSentence: 'I ___ a student.',
    options: ['am', 'is', 'are'],
    correctIndex: 0,
    feedback: {
      ruleApplied: { uz: "I + am qoidasi", en: 'Use am with I', ru: 'С I используется am' },
      whyWrong: { uz: 'is/are I bilan ishlatilmaydi', en: 'is/are do not match I', ru: 'is/are не подходят к I' },
      whyCorrect: { uz: 'I doimo am oladi', en: 'I always takes am', ru: 'Местоимение I всегда требует am' },
      howToAvoid: { uz: "Egani tekshiring", en: 'Check the subject first', ru: 'Сначала проверьте подлежащее' },
      similarPractice: {
        prompt: { uz: "To'ldiring:", en: 'Complete:', ru: 'Заполните:' },
        englishSentence: 'I ___ ready.',
        options: ['am', 'is', 'are'],
        correctIndex: 0,
        explanation: { uz: 'I am ready.', en: 'I am ready.', ru: 'I am ready.' },
      },
    },
  });

  return {
    id: `custom-lesson-${Date.now()}`,
    courseId,
    moduleNumber: 1,
    lessonNumber: 1,
    moduleTitle: { uz: 'Yangi modul', en: 'New Module', ru: 'Новый модуль' },
    cefrLevel: 'A1',
    category: 'beginner',
    durationMinutes: 20,
    reviewStatus: 'draft',
    title: emptyLocalized(),
    importantVocabulary: [
      {
        word: 'hello',
        phonetic: '/həˈloʊ/',
        translation: { uz: 'salom', en: 'greeting', ru: 'привет' },
        example: 'Hello, my name is Ali.',
        exampleTranslation: { uz: 'Salom, mening ismim Ali.', en: 'Hello, my name is Ali.', ru: 'Привет, меня зовут Али.' },
      },
    ],
    objectives: {
      uz: ["Asosiy qoidani tushunish"],
      en: ['Understand the core rule'],
      ru: ['Понять основное правило'],
    },
    introduction: emptyLocalized(),
    theorySteps: [
      {
        heading: { uz: '1-qadam: Asosiy tushuncha', en: 'Step 1: Core Concept', ru: 'Шаг 1: Основное понятие' },
        body: emptyLocalized(),
        simpleBeginnerNote: emptyLocalized(),
      },
    ],
    grammarFormulas: [
      {
        label: { uz: 'Formula', en: 'Formula', ru: 'Формула' },
        formula: 'Subject + Verb + Object',
        note: { uz: "Qisqa izoh", en: 'Short note', ru: 'Краткая заметка' },
      },
    ],
    examples: [1, 2, 3, 4, 5].map((n) => ({
      id: `ex-${n}`,
      english: `Example sentence ${n}.`,
      translations: emptyLocalized(),
    })),
    commonMistakes: [
      {
        wrong: 'He go to school.',
        correct: 'He goes to school.',
        explanation: emptyLocalized(),
      },
    ],
    guidedPractice: [makeEx('gp-1', 'guided')],
    independentPractice: [makeEx('ip-1', 'independent')],
    finalAssessment: [makeEx('fa-1', 'assessment')],
    summary: emptyLocalized(),
    recommendedRevision: emptyLocalized(),
    isCustom: true,
  };
}

export const AdminOfficePage: React.FC = () => {
  const {
    state,
    language,
    t,
    allCourses,
    allLessons,
    gatewayStatus,
    authSession,
    toggleFeatureFlag,
    saveCustomCourse,
    upsertLessonContent,
    updateLessonReviewStatus,
    resetAllData,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'ai' | 'flags' | 'content' | 'audit'>('overview');
  const [confirmReset, setConfirmReset] = useState(false);

  // CMS state
  const [previewLang, setPreviewLang] = useState<Language>(language);
  const [cmsFeedback, setCmsFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Course creator state
  const [courseTitle, setCourseTitle] = useState<LocalizedText>(emptyLocalized);
  const [courseDesc, setCourseDesc] = useState<LocalizedText>(emptyLocalized);
  const [courseCefr, setCourseCefr] = useState('A1 - A2');
  const [courseStatus, setCourseStatus] = useState<'active' | 'in_development'>('active');

  // Lesson editor state
  const [editingLesson, setEditingLesson] = useState<LessonItem>(() =>
    createBlankLesson(allCourses[0]?.id ?? 'english-from-zero')
  );
  const [auditCourseFilter, setAuditCourseFilter] = useState<string>('all');
  const [exerciseStageTab, setExerciseStageTab] = useState<'guidedPractice' | 'independentPractice' | 'finalAssessment'>('guidedPractice');

  const draftAudit = useMemo(() => getLessonTranslationStatus(editingLesson), [editingLesson]);
  const filteredAuditLessons = useMemo(
    () =>
      auditCourseFilter === 'all'
        ? allLessons
        : allLessons.filter((l) => l.courseId === auditCourseFilter),
    [allLessons, auditCourseFilter]
  );

  const flagEntries: { key: keyof AdminConfig['featureFlags']; label: string }[] = [
    { key: 'speakingLab', label: 'Speaking Lab' },
    { key: 'writingLab', label: 'Writing Lab' },
    { key: 'readingLab', label: 'Reading Lab' },
    { key: 'listeningLab', label: 'Listening Lab' },
    { key: 'examsEngine', label: 'Practice Exams Engine' },
    { key: 'leaderboardOptIn', label: 'Opt-in Leaderboard (Planned)' },
  ];

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.uz.trim() || !courseTitle.en.trim() || !courseTitle.ru.trim()) {
      setCmsFeedback({ type: 'err', text: 'Provide course titles in UZ, EN, and RU before saving.' });
      return;
    }
    const newCourse: CourseModule = {
      id: `custom-course-${Date.now()}`,
      title: { ...courseTitle },
      category: { uz: 'Maxsus kurs', en: 'Custom Track', ru: 'Авторский курс' },
      level: courseCefr,
      cefrRange: courseCefr,
      description: {
        uz: courseDesc.uz.trim() || courseTitle.uz.trim(),
        en: courseDesc.en.trim() || courseTitle.en.trim(),
        ru: courseDesc.ru.trim() || courseTitle.ru.trim(),
      },
      status: courseStatus,
      lessonCount: 0,
      isCustom: true,
    };
    saveCustomCourse(newCourse);
    setCourseTitle(emptyLocalized());
    setCourseDesc(emptyLocalized());
    setCmsFeedback({ type: 'ok', text: `Course "${newCourse.title[previewLang]}" saved locally.` });
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const audit = getLessonTranslationStatus(editingLesson);
    if (editingLesson.reviewStatus === 'published' && !audit.isComplete) {
      setCmsFeedback({
        type: 'err',
        text: `${t.admin.cmsAuditBlocked}: ${audit.missingFields.slice(0, 6).join(', ')}`,
      });
      return;
    }
    upsertLessonContent(editingLesson);
    setCmsFeedback({
      type: 'ok',
      text: `Lesson "${editingLesson.title[previewLang] || editingLesson.id}" saved (${editingLesson.reviewStatus}, ${audit.percent}% translated).`,
    });
  };

  const handleStatusChange = (lessonId: string, nextStatus: ContentReviewStatus) => {
    const res = updateLessonReviewStatus(lessonId, nextStatus);
    if (!res.ok) {
      setCmsFeedback({
        type: 'err',
        text: `${t.admin.cmsAuditBlocked} (${res.error ?? 'Missing translations'})`,
      });
    } else {
      setCmsFeedback({
        type: 'ok',
        text: `Lesson ${lessonId} status updated to "${nextStatus}".`,
      });
    }
  };

  const updateFieldLang = (
    field: 'title' | 'moduleTitle' | 'introduction' | 'summary' | 'recommendedRevision',
    langKey: Language,
    val: string
  ) => {
    setEditingLesson((prev) => ({
      ...prev,
      [field]: { ...prev[field], [langKey]: val },
    }));
  };

  return (
    <AppShell title={t.admin.title}>
      <div className="space-y-6">
        {/* Local Demo Banner */}
        <div className="rounded-2xl border border-[#7C3AED]/40 bg-[#7C3AED]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono font-semibold text-[#A78BFA]">{t.admin.demoBadge}</div>
            <h2 className="font-display font-bold text-xl">{t.admin.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{t.admin.subtitle}</p>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-[#EF4444]/40 text-[#EF4444] hover:bg-[#EF4444]/10 whitespace-nowrap"
            >
              Reset Local Demo State
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  resetAllData();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#EF4444] text-white whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>

        {/* Sub-navigation */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: t.admin.overview, icon: Activity },
            { id: 'ai', label: t.admin.aiControls, icon: Shield },
            { id: 'flags', label: t.admin.featureFlags, icon: Sliders },
            { id: 'content', label: t.admin.cmsTitle, icon: Database },
            { id: 'audit', label: t.admin.auditLogs, icon: AlertTriangle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border transition-colors ${
                  tab === item.id
                    ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
              <div className="text-xs text-slate-500">Active Local Profile</div>
              <div className="font-display font-bold text-lg truncate">{state.profile.displayName}</div>
              <div className="text-xs text-slate-500 font-mono">Role: {state.profile.role} (local demo)</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
              <div className="text-xs text-slate-500">Recorded XP & Lessons</div>
              <div className="font-mono tabular-nums text-2xl font-bold">{state.xp} XP</div>
              <div className="text-xs text-slate-500 font-mono">
                {state.completedLessons.length}/{allLessons.length} lessons
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
              <div className="text-xs text-slate-500">Practice Exam Attempts</div>
              <div className="font-mono tabular-nums text-2xl font-bold">{state.examAttempts.length}</div>
              <div className="text-xs text-slate-500 font-mono">Writing drafts: {state.writingSubmissions.length}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
              <div className="text-xs text-slate-500">AI Gateway Health</div>
              <div
                className={`font-mono text-sm font-semibold ${
                  gatewayStatus?.emergencyKillSwitch
                    ? 'text-[#EF4444]'
                    : gatewayStatus?.geminiKeyConfigured
                    ? 'text-[#10B981]'
                    : 'text-[#F59E0B]'
                }`}
              >
                {gatewayStatus?.emergencyKillSwitch
                  ? 'Emergency Shutdown Active'
                  : gatewayStatus?.geminiKeyConfigured
                  ? 'Server Gemini Gateway Ready'
                  : 'Gemini API Key Missing'}
              </div>
              <div className="text-xs text-slate-500 font-mono">
                Today: {gatewayStatus?.usage.globalUsed ?? 0}/{gatewayStatus?.usage.globalLimit ?? 100} ·{' '}
                {authSession?.isAdmin ? 'Admin Authenticated' : 'Admin Lock Active'}
              </div>
            </div>
          </div>
        )}

        {tab === 'ai' && <AdminAIGovernancePanel />}

        {tab === 'flags' && (
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] divide-y divide-slate-200 dark:divide-white/10">
            {flagEntries.map((item) => (
              <label key={item.key} className="p-4 flex items-center justify-between cursor-pointer">
                <span className="text-sm font-medium">{item.label}</span>
                <input
                  type="checkbox"
                  checked={state.adminConfig.featureFlags[item.key]}
                  onChange={() => toggleFeatureFlag(item.key)}
                  className="accent-[#7C3AED] w-4 h-4"
                />
              </label>
            ))}
          </div>
        )}

        {tab === 'content' && (
          <div className="space-y-6">
            {/* Inventory Summary */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="font-display font-semibold text-base">{t.admin.cmsTitle}</h3>
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 p-0.5 text-xs">
                  <span className="px-2 text-slate-500 inline-flex items-center gap-1">
                    <Eye className="w-3 h-3" /> Preview:
                  </span>
                  {(['uz', 'en', 'ru'] as Language[]).map((langCode) => (
                    <button
                      key={langCode}
                      type="button"
                      onClick={() => setPreviewLang(langCode)}
                      className={`px-2.5 py-1 rounded-md uppercase font-semibold ${
                        previewLang === langCode ? 'bg-[#7C3AED] text-white' : 'text-slate-500'
                      }`}
                    >
                      {langCode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
                {[
                  { label: 'AI Teachers', count: AI_TEACHERS.length },
                  { label: 'Courses / Tracks', count: allCourses.length },
                  { label: '13-Part Lessons', count: allLessons.length },
                  { label: 'Vocabulary Cards', count: VOCABULARY_CARDS.length },
                  { label: 'Grammar Questions', count: GRAMMAR_QUESTIONS.length },
                  { label: 'Reading Passages', count: READING_PASSAGES.length },
                  { label: 'Listening Scripts', count: LISTENING_SCRIPTS.length },
                  { label: 'Speaking Topics', count: SPEAKING_TOPICS.length },
                  { label: 'Writing Topics', count: WRITING_TOPICS.length },
                  { label: 'Practice Exams', count: PRACTICE_EXAMS.length },
                ].map((row) => (
                  <div key={row.label} className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                    <div className="text-slate-500">{row.label}</div>
                    <div className="font-mono tabular-nums text-lg font-bold mt-1">{row.count}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Course Tracks Inventory (13 Catalog Tracks + 6 Skill Labs) */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display font-semibold text-base">
                  Catalog Tracks & Skill Labs ({allCourses.length})
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  Active: {allCourses.filter((c) => c.status === 'active').length} · In Dev: {allCourses.filter((c) => c.status === 'in_development').length}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                {allCourses.map((c) => {
                  const count = allLessons.filter((l) => l.courseId === c.id).length;
                  return (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{c.title[previewLang]}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {c.cefrRange} · {c.moduleCount ? `${c.moduleCount} mod · ` : ''}{c.routeHint ? 'Skill Lab' : `${count} lessons`}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[10px] shrink-0 ${
                          c.status === 'active'
                            ? 'bg-[#10B981]/15 text-[#10B981]'
                            : 'bg-amber-500/15 text-amber-500'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {cmsFeedback && (
              <div
                className={`p-4 rounded-xl border text-xs flex items-center gap-2 ${
                  cmsFeedback.type === 'ok'
                    ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
                    : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
                }`}
              >
                {cmsFeedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
                <span>{cmsFeedback.text}</span>
              </div>
            )}

            {/* Create Course Form */}
            <form
              onSubmit={handleCreateCourse}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-base">Create Custom Course (UZ / EN / RU)</h3>
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={courseCefr}
                    onChange={(e) => setCourseCefr(e.target.value)}
                    placeholder="CEFR Range"
                    className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  />
                  <select
                    value={courseStatus}
                    onChange={(e) => setCourseStatus(e.target.value as 'active' | 'in_development')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  >
                    <option value="active">active</option>
                    <option value="in_development">in_development</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {(['uz', 'en', 'ru'] as Language[]).map((langKey) => (
                  <div key={langKey} className="space-y-2">
                    <label className="font-mono font-semibold uppercase text-[#A78BFA]">{langKey} Title & Description</label>
                    <input
                      type="text"
                      value={courseTitle[langKey]}
                      onChange={(e) => setCourseTitle((p) => ({ ...p, [langKey]: e.target.value }))}
                      placeholder={`Course title (${langKey.toUpperCase()})`}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                    />
                    <input
                      type="text"
                      value={courseDesc[langKey]}
                      onChange={(e) => setCourseDesc((p) => ({ ...p, [langKey]: e.target.value }))}
                      placeholder={`Description (${langKey.toUpperCase()})`}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Course
              </button>
            </form>

            {/* Trilingual Lesson Creator & Editor */}
            <form
              onSubmit={handleSaveLesson}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-semibold text-base">
                    Lesson Editor & Translation Gate ({editingLesson.id})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Audit status:{' '}
                    <span className={draftAudit.isComplete ? 'text-[#10B981] font-semibold' : 'text-[#F59E0B] font-semibold'}>
                      {draftAudit.percent}% · {draftAudit.isComplete ? t.admin.cmsAuditReady : `${draftAudit.missingFields.length} missing`}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingLesson(createBlankLesson(allCourses[0]?.id ?? 'english-from-zero'))}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs"
                >
                  + New Blank Lesson
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-slate-500 mb-1">Course</label>
                  <select
                    value={editingLesson.courseId}
                    onChange={(e) => setEditingLesson((p) => ({ ...p, courseId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  >
                    {allCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title[previewLang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Module #</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editingLesson.moduleNumber ?? 1}
                    onChange={(e) =>
                      setEditingLesson((p) => ({ ...p, moduleNumber: Math.max(1, Number(e.target.value) || 1) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">CEFR Level</label>
                  <select
                    value={editingLesson.cefrLevel}
                    onChange={(e) => setEditingLesson((p) => ({ ...p, cefrLevel: e.target.value as CEFRLevel }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  >
                    {(['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CEFRLevel[]).map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Review Status</label>
                  <select
                    value={editingLesson.reviewStatus}
                    onChange={(e) =>
                      setEditingLesson((p) => ({ ...p, reviewStatus: e.target.value as ContentReviewStatus }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  >
                    <option value="draft">draft</option>
                    <option value="review">review</option>
                    <option value="approved">approved</option>
                    <option value="published">published</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    min={5}
                    max={90}
                    value={editingLesson.durationMinutes}
                    onChange={(e) =>
                      setEditingLesson((p) => ({ ...p, durationMinutes: Math.max(5, Number(e.target.value) || 15) }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                {(['uz', 'en', 'ru'] as Language[]).map((langKey) => (
                  <div key={langKey} className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2">
                    <div className="font-mono font-semibold uppercase text-[#A78BFA]">{langKey} Fields</div>
                    <input
                      type="text"
                      value={editingLesson.title[langKey]}
                      onChange={(e) => updateFieldLang('title', langKey, e.target.value)}
                      placeholder={`Title (${langKey.toUpperCase()})`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    <input
                      type="text"
                      value={editingLesson.moduleTitle[langKey]}
                      onChange={(e) => updateFieldLang('moduleTitle', langKey, e.target.value)}
                      placeholder={`Module title (${langKey.toUpperCase()})`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    <textarea
                      rows={2}
                      value={editingLesson.introduction[langKey]}
                      onChange={(e) => updateFieldLang('introduction', langKey, e.target.value)}
                      placeholder={`Introduction (${langKey.toUpperCase()})`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    <textarea
                      rows={2}
                      value={editingLesson.theorySteps[0]?.body[langKey] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingLesson((p) => {
                          const steps = [...p.theorySteps];
                          steps[0] = {
                            ...steps[0],
                            body: { ...steps[0].body, [langKey]: val },
                          };
                          return { ...p, theorySteps: steps };
                        });
                      }}
                      placeholder={`Step 1 explanation (${langKey.toUpperCase()})`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    <input
                      type="text"
                      value={editingLesson.summary[langKey]}
                      onChange={(e) => updateFieldLang('summary', langKey, e.target.value)}
                      placeholder={`Summary (${langKey.toUpperCase()})`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    <input
                      type="text"
                      value={editingLesson.recommendedRevision[langKey]}
                      onChange={(e) => updateFieldLang('recommendedRevision', langKey, e.target.value)}
                      placeholder={`Revision tip (${langKey.toUpperCase()})`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                  </div>
                ))}
              </div>

              {/* 5 Examples Editor */}
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-slate-500">5 Required Examples (English + UZ / EN / RU translations)</div>
                {editingLesson.examples.map((ex, idx) => (
                  <div key={ex.id} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={ex.english}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingLesson((p) => ({
                          ...p,
                          examples: p.examples.map((item, i) => (i === idx ? { ...item, english: val } : item)),
                        }));
                      }}
                      placeholder={`EN sentence #${idx + 1}`}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                    />
                    {(['uz', 'en', 'ru'] as Language[]).map((langKey) => (
                      <input
                        key={langKey}
                        type="text"
                        value={ex.translations[langKey]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingLesson((p) => ({
                            ...p,
                            examples: p.examples.map((item, i) =>
                              i === idx
                                ? { ...item, translations: { ...item.translations, [langKey]: val } }
                                : item
                            ),
                          }));
                        }}
                        placeholder={`${langKey.toUpperCase()} translation #${idx + 1}`}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]"
                      />
                    ))}
                  </div>
                ))}
              </div>

              {/* Important Vocabulary Editor */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-500">
                    Important Vocabulary ({editingLesson.importantVocabulary?.length ?? 0})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingLesson((p) => ({
                        ...p,
                        importantVocabulary: [
                          ...(p.importantVocabulary ?? []),
                          {
                            word: '',
                            phonetic: '',
                            translation: emptyLocalized(),
                            example: '',
                            exampleTranslation: emptyLocalized(),
                          },
                        ],
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 hover:border-[#7C3AED]"
                  >
                    + Add Word
                  </button>
                </div>
                {(editingLesson.importantVocabulary ?? []).slice(0, 8).map((v: LessonVocabItem, vIdx: number) => (
                  <div key={vIdx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-6 gap-2">
                    <input
                      type="text"
                      value={v.word}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingLesson((p) => ({
                          ...p,
                          importantVocabulary: (p.importantVocabulary ?? []).map((item, i) =>
                            i === vIdx ? { ...item, word: val } : item
                          ),
                        }));
                      }}
                      placeholder="Word"
                      className="px-2 py-1 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    <input
                      type="text"
                      value={v.phonetic ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingLesson((p) => ({
                          ...p,
                          importantVocabulary: (p.importantVocabulary ?? []).map((item, i) =>
                            i === vIdx ? { ...item, phonetic: val } : item
                          ),
                        }));
                      }}
                      placeholder="/IPA/"
                      className="px-2 py-1 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                    {(['uz', 'en', 'ru'] as Language[]).map((langKey) => (
                      <input
                        key={langKey}
                        type="text"
                        value={v.translation[langKey]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingLesson((p) => ({
                            ...p,
                            importantVocabulary: (p.importantVocabulary ?? []).map((item, i) =>
                              i === vIdx
                                ? { ...item, translation: { ...item.translation, [langKey]: val } }
                                : item
                            ),
                          }));
                        }}
                        placeholder={`${langKey.toUpperCase()} meaning`}
                        className="px-2 py-1 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                      />
                    ))}
                    <input
                      type="text"
                      value={v.example}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingLesson((p) => ({
                          ...p,
                          importantVocabulary: (p.importantVocabulary ?? []).map((item, i) =>
                            i === vIdx ? { ...item, example: val } : item
                          ),
                        }));
                      }}
                      placeholder="English example"
                      className="px-2 py-1 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />
                  </div>
                ))}
              </div>

              {/* Interactive Exercise & SmartErrorFeedback Editor */}
              <div className="space-y-3 text-xs pt-2 border-t border-slate-200 dark:border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-500">Interactive Exercises & SmartErrorFeedback</span>
                  <div className="inline-flex rounded-lg border border-slate-300 dark:border-white/15 p-0.5">
                    {(['guidedPractice', 'independentPractice', 'finalAssessment'] as const).map((stKey) => (
                      <button
                        key={stKey}
                        type="button"
                        onClick={() => setExerciseStageTab(stKey)}
                        className={`px-2.5 py-1 rounded-md ${
                          exerciseStageTab === stKey ? 'bg-[#7C3AED] text-white' : 'text-slate-500'
                        }`}
                      >
                        {stKey === 'guidedPractice' ? 'Guided' : stKey === 'independentPractice' ? 'Independent' : 'Assessment'} ({editingLesson[stKey].length})
                      </button>
                    ))}
                  </div>
                </div>

                {editingLesson[exerciseStageTab].slice(0, 4).map((exItem, exIdx) => (
                  <div key={exItem.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <select
                        value={exItem.exerciseType ?? 'mcq'}
                        onChange={(e) => {
                          const val = e.target.value as ExerciseInteractionType;
                          setEditingLesson((p) => ({
                            ...p,
                            [exerciseStageTab]: p[exerciseStageTab].map((it, i) =>
                              i === exIdx ? { ...it, exerciseType: val } : it
                            ),
                          }));
                        }}
                        className="px-2 py-1.5 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                      >
                        <option value="mcq">mcq</option>
                        <option value="fill">fill</option>
                        <option value="matching">matching</option>
                        <option value="sentence_build">sentence_build</option>
                        <option value="translation">translation</option>
                      </select>
                      <input
                        type="text"
                        value={exItem.englishSentence}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingLesson((p) => ({
                            ...p,
                            [exerciseStageTab]: p[exerciseStageTab].map((it, i) =>
                              i === exIdx ? { ...it, englishSentence: val } : it
                            ),
                          }));
                        }}
                        placeholder="English sentence / prompt"
                        className="sm:col-span-2 px-2 py-1.5 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                      />
                      <input
                        type="text"
                        value={(exItem.acceptedAnswers ?? exItem.options).join(', ')}
                        onChange={(e) => {
                          const parts = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                          setEditingLesson((p) => ({
                            ...p,
                            [exerciseStageTab]: p[exerciseStageTab].map((it, i) =>
                              i === exIdx ? { ...it, options: parts, acceptedAnswers: parts } : it
                            ),
                          }));
                        }}
                        placeholder="Options / accepted answers (comma)"
                        className="px-2 py-1.5 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={exItem.feedback.ruleApplied[previewLang]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingLesson((p) => ({
                            ...p,
                            [exerciseStageTab]: p[exerciseStageTab].map((it, i) =>
                              i === exIdx
                                ? {
                                    ...it,
                                    feedback: {
                                      ...it.feedback,
                                      ruleApplied: { ...it.feedback.ruleApplied, [previewLang]: val },
                                    },
                                  }
                                : it
                            ),
                          }));
                        }}
                        placeholder={`Rule applied (${previewLang.toUpperCase()})`}
                        className="px-2 py-1.5 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                      />
                      <input
                        type="text"
                        value={exItem.feedback.whyCorrect[previewLang]}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingLesson((p) => ({
                            ...p,
                            [exerciseStageTab]: p[exerciseStageTab].map((it, i) =>
                              i === exIdx
                                ? {
                                    ...it,
                                    feedback: {
                                      ...it.feedback,
                                      whyCorrect: { ...it.feedback.whyCorrect, [previewLang]: val },
                                    },
                                  }
                                : it
                            ),
                          }));
                        }}
                        placeholder={`Why correct (${previewLang.toUpperCase()})`}
                        className="px-2 py-1.5 rounded border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
                <div className="text-xs text-slate-500">
                  Preview ({previewLang.toUpperCase()}):{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {editingLesson.title[previewLang] || '(empty)'}
                  </strong>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
                >
                  Save Lesson Draft / Changes
                </button>
              </div>
            </form>

            {/* Translation & Quality Completeness Audit Table */}
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display font-semibold text-base">
                  Translation & V1.5 Quality Audit ({filteredAuditLessons.length} / {allLessons.length} Lessons)
                </h3>
                <select
                  value={auditCourseFilter}
                  onChange={(e) => setAuditCourseFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs"
                >
                  <option value="all">All Tracks ({allLessons.length})</option>
                  {allCourses
                    .filter((c) => !c.routeHint)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title[previewLang]}
                      </option>
                    ))}
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500">
                      <th className="py-2 pr-3">Lesson ({previewLang.toUpperCase()})</th>
                      <th className="py-2 px-2">CEFR</th>
                      <th className="py-2 px-2">UZ / EN / RU</th>
                      <th className="py-2 px-2">V1.5 Checks</th>
                      <th className="py-2 px-2">Completeness</th>
                      <th className="py-2 px-2">Status</th>
                      <th className="py-2 pl-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                    {filteredAuditLessons.map((lesson) => {
                      const st = getLessonTranslationStatus(lesson);
                      const vocabOk = (lesson.importantVocabulary?.length ?? 0) > 0;
                      const exOk = lesson.examples.length >= 5;
                      const drillCount =
                        lesson.guidedPractice.length +
                        lesson.independentPractice.length +
                        lesson.finalAssessment.length;

                      return (
                        <tr key={lesson.id}>
                          <td className="py-2.5 pr-3 font-medium">
                            <div>{lesson.title[previewLang] || lesson.title.en || lesson.id}</div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {lesson.id} · M{lesson.moduleNumber ?? 1}
                            </div>
                          </td>
                          <td className="py-2.5 px-2 font-mono">{lesson.cefrLevel}</td>
                          <td className="py-2.5 px-2 font-mono">
                            <span className={st.uz ? 'text-[#10B981]' : 'text-[#EF4444]'}>UZ</span> ·{' '}
                            <span className={st.en ? 'text-[#10B981]' : 'text-[#EF4444]'}>EN</span> ·{' '}
                            <span className={st.ru ? 'text-[#10B981]' : 'text-[#EF4444]'}>RU</span>
                          </td>
                          <td className="py-2.5 px-2 font-mono text-[11px]">
                            <span className={vocabOk ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                              Voc:{lesson.importantVocabulary?.length ?? 0}
                            </span>{' '}
                            ·{' '}
                            <span className={exOk ? 'text-[#10B981]' : 'text-[#F59E0B]'}>
                              Ex:{lesson.examples.length}
                            </span>{' '}
                            · Drills:{drillCount}
                          </td>
                          <td className="py-2.5 px-2 font-mono">
                            <span className={st.isComplete ? 'text-[#10B981] font-semibold' : 'text-[#F59E0B] font-semibold'}>
                              {st.percent}%
                            </span>
                          </td>
                          <td className="py-2.5 px-2 font-mono">{lesson.reviewStatus}</td>
                          <td className="py-2.5 pl-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingLesson(lesson)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-white/15 hover:border-[#7C3AED]"
                              >
                                <Edit3 className="w-3 h-3" /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(lesson.id, 'approved')}
                                className="px-2 py-1 rounded border border-[#22D3EE]/40 text-[#22D3EE]"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(lesson.id, 'published')}
                                className="px-2 py-1 rounded bg-[#10B981]/20 text-[#10B981] font-semibold"
                              >
                                Publish
                              </button>
                            </div>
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

        {tab === 'audit' && (
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] divide-y divide-slate-200 dark:divide-white/10">
            {state.auditLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-semibold text-[#A78BFA] mr-2">{log.action}</span>
                  <span className="text-slate-600 dark:text-slate-300">{log.detail}</span>
                </div>
                <span className="font-mono text-slate-500">
                  {log.actor} · {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
