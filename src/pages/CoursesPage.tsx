import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Flag,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Language, LessonItem, LessonScoreRecord } from '../types';
import { AppShell } from '../components/Layout';
import { AskAITeacherDrawer } from '../components/AskAITeacherDrawer';
import { InteractiveExerciseCard } from '../components/InteractiveExerciseCard';

const LEGACY_COURSE_MAP: Record<string, string> = {
  'a1-grammar-foundations': 'beginner-a1',
  'general-english-foundation': 'elementary-a2',
};

const LEGACY_LESSON_REDIRECT: Record<string, string> = {
  'zero-01': 'z0-m02-l02',
  'zero-02': 'z0-m05-l01',
  'zero-03': 'z0-m03-l01',
};

const SPEECH_RATES = [0.7, 0.85, 1, 1.15] as const;

function getScoreBadgeClasses(scorePercent: number): string {
  if (scorePercent >= 80) return 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30';
  if (scorePercent >= 60) return 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30';
  return 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30';
}

export const CoursesPage: React.FC = () => {
  const { courseId } = useParams<{ courseId?: string }>();
  const { state, t, language, allCourses, allLessons } = useApp();
  const [filter, setFilter] = useState<'all' | 'zero' | 'beginner' | 'ielts-academic' | 'ielts-general' | 'saved'>('all');

  const resolvedCourseId = courseId ? LEGACY_COURSE_MAP[courseId] ?? courseId : undefined;
  const selectedCourse = resolvedCourseId ? allCourses.find((c) => c.id === resolvedCourseId) : null;

  const visibleLessons = useMemo(() => {
    return allLessons
      .filter((lesson) => {
        if (resolvedCourseId && lesson.courseId !== resolvedCourseId) return false;
        if (filter === 'saved') return state.savedLessons.includes(lesson.id) || state.difficultLessons.includes(lesson.id);
        if (filter !== 'all' && lesson.category !== filter) return false;
        return true;
      })
      .sort((a, b) => {
        const modDiff = (a.moduleNumber ?? 1) - (b.moduleNumber ?? 1);
        if (modDiff !== 0) return modDiff;
        return (a.lessonNumber ?? 1) - (b.lessonNumber ?? 1);
      });
  }, [allLessons, resolvedCourseId, filter, state.savedLessons, state.difficultLessons]);

  // Group lessons by moduleNumber when viewing a specific course (or when multiple modules exist)
  const moduleGroups = useMemo(() => {
    if (!selectedCourse) return null;
    const map = new Map<number, LessonItem[]>();
    for (const lesson of visibleLessons) {
      const m = lesson.moduleNumber ?? 1;
      const list = map.get(m) ?? [];
      list.push(lesson);
      map.set(m, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [selectedCourse, visibleLessons]);

  // Personal Learning Roadmap calculations
  const roadmapStats = useMemo(() => {
    const scoreEntries = Object.values(state.lessonScores);
    const avgScore =
      scoreEntries.length > 0
        ? Math.round(scoreEntries.reduce((acc, s) => acc + s.scorePercent, 0) / scoreEntries.length)
        : null;
    const zeroLessons = allLessons.filter((l) => l.courseId === 'english-from-zero');
    const zeroDone = zeroLessons.filter((l) => state.completedLessons.includes(l.id)).length;

    const preferredTrack =
      state.profile.cefrLevel === 'A0' || state.profile.currentLevel.startsWith('A0')
        ? 'english-from-zero'
        : state.profile.cefrLevel === 'A1' || state.profile.currentLevel.startsWith('A1')
        ? 'beginner-a1'
        : state.profile.cefrLevel === 'A2' || state.profile.currentLevel.startsWith('A2')
        ? 'elementary-a2'
        : state.profile.targetExam === 'IELTS General Training'
        ? 'ielts-general-training'
        : 'english-from-zero';

    const nextInTrack =
      allLessons.find((l) => l.courseId === preferredTrack && !state.completedLessons.includes(l.id)) ??
      allLessons.find((l) => !state.completedLessons.includes(l.id)) ??
      allLessons[0];

    const difficultList = allLessons.filter((l) => state.difficultLessons.includes(l.id)).slice(0, 3);

    return {
      avgScore,
      assessedCount: scoreEntries.length,
      zeroDone,
      zeroTotal: zeroLessons.length,
      nextInTrack,
      difficultList,
    };
  }, [allLessons, state.completedLessons, state.lessonScores, state.difficultLessons, state.profile]);

  const filterLabels: Record<typeof filter, Record<Language, string>> = {
    all: { uz: 'Barchasi', en: 'All', ru: 'Все' },
    zero: { uz: 'A0 Noldan', en: 'A0 From Zero', ru: 'A0 С нуля' },
    beginner: { uz: 'A1–A2 Asosiy', en: 'A1–A2 Foundation', ru: 'A1–A2 База' },
    'ielts-academic': { uz: 'IELTS Academic', en: 'IELTS Academic', ru: 'IELTS Academic' },
    'ielts-general': { uz: 'IELTS General', en: 'IELTS General', ru: 'IELTS General' },
    saved: { uz: 'Saqlangan / Qiyin', en: 'Saved / Revision', ru: 'Закладки / Сложные' },
  };

  const renderLessonCard = (lesson: LessonItem) => {
    const done = state.completedLessons.includes(lesson.id);
    const saved = state.savedLessons.includes(lesson.id);
    const difficult = state.difficultLessons.includes(lesson.id);
    const savedPos = state.lessonPositions[lesson.id];
    const scoreRec = state.lessonScores[lesson.id];
    const prereqLesson = lesson.prerequisiteLessonId
      ? allLessons.find((l) => l.id === lesson.prerequisiteLessonId)
      : undefined;
    const prereqDone = prereqLesson ? state.completedLessons.includes(prereqLesson.id) : true;

    return (
      <Link
        key={lesson.id}
        to={`/lessons/${lesson.id}`}
        className="p-5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] hover:border-[#7C3AED] transition-colors flex flex-col justify-between gap-3"
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono text-[#A78BFA] truncate">
              {lesson.cefrLevel}
              {lesson.moduleNumber ? ` · M${lesson.moduleNumber}` : ''}
              {lesson.lessonNumber ? `.${lesson.lessonNumber}` : ''} · {lesson.moduleTitle[language]}
            </span>
            <span className="inline-flex items-center gap-1 font-mono shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {lesson.durationMinutes}m
            </span>
          </div>
          <div className="font-display font-semibold text-base">{lesson.title[language]}</div>
          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
            {lesson.introduction[language]}
          </p>
          {prereqLesson && !prereqDone && (
            <div className="text-[11px] text-amber-600 dark:text-amber-300">
              {t.lessonUx.prerequisiteNotice}: {prereqLesson.title[language]}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
          <span className={done ? 'text-[#10B981] inline-flex items-center gap-1' : 'text-[#7C3AED] dark:text-[#A78BFA]'}>
            {done ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.common.completed}
              </>
            ) : savedPos ? (
              `${t.lessonUx.resumeStep} (${savedPos + 1}/5) →`
            ) : (
              `${t.common.start} →`
            )}
          </span>
          <div className="flex items-center gap-2 text-xs">
            {scoreRec && (
              <span className={`px-2 py-0.5 rounded-md border font-mono text-[11px] ${getScoreBadgeClasses(scoreRec.scorePercent)}`}>
                {scoreRec.scorePercent}%
              </span>
            )}
            {saved && <Bookmark className="w-3.5 h-3.5 text-[#F59E0B]" />}
            {difficult && <Flag className="w-3.5 h-3.5 text-[#EF4444]" />}
          </div>
        </div>
      </Link>
    );
  };

  return (
    <AppShell title={selectedCourse ? selectedCourse.title[language] : t.nav.courses}>
      <div className="space-y-6">
        {/* Personal Learning Roadmap */}
        {!selectedCourse && (
          <section className="rounded-2xl border border-[#7C3AED]/30 bg-white dark:bg-[#171724] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#A78BFA]">
                  <Compass className="w-3.5 h-3.5" />
                  {t.lessonUx.roadmapTitle}
                </div>
                <h2 className="font-display font-bold text-lg sm:text-xl">
                  {state.profile.cefrLevel ?? state.profile.currentLevel} · {state.completedLessons.length}/{allLessons.length} {t.common.completed}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.lessonUx.scoreDisclaimer}
                </p>
              </div>

              {roadmapStats.nextInTrack && (
                <Link
                  to={`/lessons/${roadmapStats.nextInTrack.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors shrink-0"
                >
                  {t.dashboard.continueLearning}: {roadmapStats.nextInTrack.cefrLevel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                <div className="text-slate-500 dark:text-slate-400">English from Zero (A0 · 10 Modules)</div>
                <div className="font-mono font-bold text-base text-[#22D3EE]">
                  {roadmapStats.zeroDone} / {roadmapStats.zeroTotal}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                <div className="text-slate-500 dark:text-slate-400">{t.lessonUx.finalAssessment}</div>
                <div className="font-mono font-bold text-base text-[#10B981]">
                  {roadmapStats.avgScore !== null ? `${roadmapStats.avgScore}% (${roadmapStats.assessedCount})` : '—'}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                <div className="text-slate-500 dark:text-slate-400">{t.lessonUx.difficultMarked}</div>
                {roadmapStats.difficultList.length === 0 ? (
                  <div className="font-mono text-slate-400">0</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {roadmapStats.difficultList.map((dl) => (
                      <Link
                        key={dl.id}
                        to={`/lessons/${dl.id}`}
                        className="text-[11px] font-mono text-[#EF4444] hover:underline"
                      >
                        {dl.id}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center p-1 gap-1 rounded-xl bg-slate-100 dark:bg-[#171724] border border-slate-200 dark:border-white/10">
            {(['all', 'zero', 'beginner', 'ielts-academic', 'ielts-general', 'saved'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === cat ? 'bg-[#7C3AED] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {filterLabels[cat][language]}
              </button>
            ))}
          </div>
          {resolvedCourseId && (
            <Link to="/courses" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
              ← {t.nav.courses}
            </Link>
          )}
        </div>

        {/* Course Catalog Grid */}
        {!selectedCourse && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allCourses.map((course) => {
              const courseLessons = allLessons.filter((l) => l.courseId === course.id);
              const completedCount = courseLessons.filter((l) => state.completedLessons.includes(l.id)).length;
              const pct = courseLessons.length > 0 ? Math.round((completedCount / courseLessons.length) * 100) : 0;

              return (
                <div
                  key={course.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between gap-3 ${
                    course.status === 'in_development'
                      ? 'border-amber-500/25 bg-white/70 dark:bg-[#171724]/70'
                      : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {course.category[language]} · {course.cefrRange}
                        {course.moduleCount ? ` · ${course.moduleCount} mod` : ''}
                      </span>
                      {course.status === 'in_development' && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 font-medium">
                          {t.lessonUx.inDevelopmentBadge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-semibold text-base">{course.title[language]}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {course.description[language]}
                    </p>
                  </div>

                  {course.status === 'active' ? (
                    course.routeHint ? (
                      <Link
                        to={course.routeHint}
                        className="text-xs font-semibold text-[#22D3EE] hover:underline"
                      >
                        {t.common.start} →
                      </Link>
                    ) : (
                      <div className="space-y-2">
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                          <div className="h-full bg-[#7C3AED] transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <Link
                            to={`/courses/${course.id}`}
                            className="font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
                          >
                            {t.common.continue} ({courseLessons.length}) →
                          </Link>
                          <span className="font-mono text-slate-500">{completedCount}/{courseLessons.length}</span>
                        </div>
                      </div>
                    )
                  ) : (
                    <span className="text-xs text-amber-600 dark:text-amber-300">
                      {t.lessonUx.inDevelopmentBadge}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Course Header Summary */}
        {selectedCourse && (
          <div className="rounded-2xl border border-[#7C3AED]/30 bg-white dark:bg-[#171724] p-5 sm:p-6 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono text-[#22D3EE]">
                {selectedCourse.category[language]} · {selectedCourse.cefrRange}
              </span>
              <span className="font-mono">
                {visibleLessons.filter((l) => state.completedLessons.includes(l.id)).length}/{visibleLessons.length} {t.common.completed}
              </span>
            </div>
            <h2 className="font-display font-bold text-xl">{selectedCourse.title[language]}</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{selectedCourse.description[language]}</p>
          </div>
        )}

        {/* Lessons List (Grouped by Module if inside a course, flat grid otherwise) */}
        <div className="space-y-4">
          {!selectedCourse && (
            <h2 className="font-display font-semibold text-lg">
              {t.nav.courses} ({visibleLessons.length})
            </h2>
          )}

          {visibleLessons.length === 0 ? (
            <div className="p-6 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] text-sm text-slate-500">
              {t.common.emptyTitle}
            </div>
          ) : moduleGroups ? (
            <div className="space-y-6">
              {moduleGroups.map(([modNum, modLessons]) => {
                const modCompleted = modLessons.filter((l) => state.completedLessons.includes(l.id)).length;
                const modPct = Math.round((modCompleted / modLessons.length) * 100);
                const modScores = modLessons
                  .map((l) => state.lessonScores[l.id]?.scorePercent)
                  .filter((v): v is number => typeof v === 'number');
                const modAvgScore =
                  modScores.length > 0 ? Math.round(modScores.reduce((a, b) => a + b, 0) / modScores.length) : null;

                return (
                  <section key={modNum} className="space-y-3">
                    <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] p-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Layers className="w-4 h-4 text-[#A78BFA]" />
                        <div>
                          <div className="text-[11px] font-mono text-[#A78BFA]">
                            Module {modNum} · {t.lessonUx.moduleProgress}: {modCompleted}/{modLessons.length} ({modPct}%)
                          </div>
                          <h3 className="font-display font-semibold text-base">
                            {modLessons[0].moduleTitle[language]}
                          </h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono">
                        {modAvgScore !== null && (
                          <span className={`px-2.5 py-1 rounded-lg border ${getScoreBadgeClasses(modAvgScore)}`}>
                            Avg: {modAvgScore}%
                          </span>
                        )}
                        <div className="w-24 h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden hidden sm:block">
                          <div className="h-full bg-[#10B981]" style={{ width: `${modPct}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {modLessons.map((lesson) => renderLessonCard(lesson))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleLessons.map((lesson) => renderLessonCard(lesson))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export const LessonDetailPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const {
    state,
    t,
    language,
    allLessons,
    setSpeechRate,
    completeLesson,
    recordLessonAssessment,
    recordLessonExerciseAttempt,
    toggleSaveLesson,
    toggleDifficultLesson,
    setLessonStep,
  } = useApp();

  const resolvedLessonId = (lessonId && LEGACY_LESSON_REDIRECT[lessonId]) || lessonId;
  const lessonIndex = Math.max(0, allLessons.findIndex((l) => l.id === resolvedLessonId));
  const lesson = allLessons[lessonIndex] ?? allLessons[0];
  const prevLesson = lessonIndex > 0 ? allLessons[lessonIndex - 1] : null;
  const nextLesson = lessonIndex < allLessons.length - 1 ? allLessons[lessonIndex + 1] : null;

  const [explainLang, setExplainLang] = useState<Language>(language);
  const [showTranslations, setShowTranslations] = useState(true);
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [activePart, setActivePart] = useState<number>(() => state.lessonPositions[lesson.id] ?? 0);
  const [sessionExerciseResults, setSessionExerciseResults] = useState<Record<string, { isCorrect: boolean; selectedText: string }>>({});
  const [exerciseResetKey, setExerciseResetKey] = useState(0);
  const [lastAssessmentResult, setLastAssessmentResult] = useState<LessonScoreRecord | null>(null);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  useEffect(() => {
    setExplainLang(language);
  }, [language]);

  useEffect(() => {
    setActivePart(state.lessonPositions[lesson.id] ?? 0);
    setSessionExerciseResults(state.lessonExerciseProgress[lesson.id] ?? {});
    setLastAssessmentResult(state.lessonScores[lesson.id] ?? null);
    setExerciseResetKey(0);
  }, [lesson.id]);

  const handlePartChange = (idx: number) => {
    setActivePart(idx);
    setLessonStep(lesson.id, idx);
  };

  const speakEnglish = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = state.speechRate;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleExerciseEvaluate = (questionId: string, isCorrect: boolean, selectedText: string) => {
    setSessionExerciseResults((prev) => ({
      ...prev,
      [questionId]: { isCorrect, selectedText },
    }));
    recordLessonExerciseAttempt(lesson.id, questionId, isCorrect, selectedText);
  };

  const handleRepeatExercises = () => {
    setSessionExerciseResults({});
    setExerciseResetKey((k) => k + 1);
  };

  const handleGradeFinalAssessment = () => {
    const total = Math.max(1, lesson.finalAssessment.length);
    const correct = lesson.finalAssessment.filter((q) => sessionExerciseResults[q.id]?.isCorrect).length;
    const record = recordLessonAssessment(lesson.id, correct, total, lesson.durationMinutes);
    setLastAssessmentResult(record);
  };

  const isCompleted = state.completedLessons.includes(lesson.id);
  const isSaved = state.savedLessons.includes(lesson.id);
  const isDifficult = state.difficultLessons.includes(lesson.id);
  const contentLang: Language = showTranslations ? explainLang : 'en';
  const bodySizeCls = fontSize === 'sm' ? 'text-xs sm:text-sm' : fontSize === 'lg' ? 'text-base sm:text-lg' : 'text-sm sm:text-base';

  const prerequisiteLesson = lesson.prerequisiteLessonId
    ? allLessons.find((l) => l.id === lesson.prerequisiteLessonId)
    : null;
  const prerequisiteDone = prerequisiteLesson ? state.completedLessons.includes(prerequisiteLesson.id) : true;

  const finalAnsweredCount = lesson.finalAssessment.filter((q) => Boolean(sessionExerciseResults[q.id])).length;
  const finalCorrectCount = lesson.finalAssessment.filter((q) => sessionExerciseResults[q.id]?.isCorrect).length;
  const displayedScore = lastAssessmentResult ?? state.lessonScores[lesson.id] ?? null;

  const sectionLabels = [
    { idx: 0, label: `1. ${t.lessonUx.objectives}` },
    { idx: 1, label: `2. ${t.lessonUx.theory}` },
    { idx: 2, label: `3. ${t.lessonUx.examples}` },
    { idx: 3, label: `4. ${t.lessonUx.guidedPractice}` },
    { idx: 4, label: `5. ${t.lessonUx.finalAssessment}` },
  ];

  return (
    <AppShell title={lesson.title[contentLang]}>
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Top Navigation & Accessibility / Multilingual Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to={`/courses/${lesson.courseId}`} className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-[#7C3AED]">
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.nav.courses}
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]">
              <span className="px-2 text-slate-500 hidden sm:inline">{t.lessonUx.explanationLang}:</span>
              {(['uz', 'ru', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setExplainLang(l)}
                  className={`px-2 py-1 rounded-md font-mono uppercase ${
                    explainLang === l ? 'bg-[#7C3AED] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowTranslations((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
            >
              {showTranslations ? <Eye className="w-3.5 h-3.5 text-[#10B981]" /> : <EyeOff className="w-3.5 h-3.5" />}
              {showTranslations ? t.lessonUx.hideTranslations : t.lessonUx.showTranslations}
            </button>

            <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] p-0.5">
              {(['sm', 'base', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`px-2 py-1 rounded-md font-mono ${fontSize === sz ? 'bg-[#7C3AED] text-white' : ''}`}
                >
                  A{sz === 'sm' ? '-' : sz === 'lg' ? '+' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Non-blocking Prerequisite Advisory Banner */}
        {prerequisiteLesson && !prerequisiteDone && (
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#F59E0B]" />
              <span>
                {t.lessonUx.prerequisiteNotice}: <strong>{prerequisiteLesson.title[contentLang]}</strong>
              </span>
            </div>
            <Link
              to={`/lessons/${prerequisiteLesson.id}`}
              className="font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
            >
              {t.common.start} →
            </Link>
          </div>
        )}

        {/* Lesson Header & Quick Controls */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <BookOpen className="w-4 h-4 text-[#7C3AED]" />
                <span className="font-mono font-semibold text-[#22D3EE]">{lesson.cefrLevel}</span>
                <span>·</span>
                <span>{lesson.moduleTitle[contentLang]}</span>
                <span>·</span>
                <span className="font-mono">{lesson.durationMinutes} {t.common.minutes}</span>
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl">{lesson.title[contentLang]}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setAiDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white font-semibold hover:bg-[#6D28D9]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.aiChat.askAITeacher}
              </button>
              <button
                type="button"
                onClick={() => toggleSaveLesson(lesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                  isSaved ? 'border-[#F59E0B] bg-[#F59E0B]/10 text-[#F59E0B]' : 'border-slate-300 dark:border-white/15'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {isSaved ? t.lessonUx.savedLesson : t.lessonUx.saveLesson}
              </button>
              <button
                type="button"
                onClick={() => toggleDifficultLesson(lesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                  isDifficult ? 'border-[#EF4444] bg-[#EF4444]/10 text-[#EF4444]' : 'border-slate-300 dark:border-white/15'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {isDifficult ? t.lessonUx.difficultMarked : t.lessonUx.markDifficult}
              </button>
            </div>
          </div>

          {/* Speech Speed Control & Synthetic Speech Note */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-white/10 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t.lessonUx.syntheticSpeechNote}</span>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] p-0.5">
              <span className="px-2 text-slate-500">{t.lessonUx.speechSpeed}:</span>
              {SPEECH_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setSpeechRate(rate)}
                  className={`px-2 py-1 rounded-md font-mono ${
                    state.speechRate === rate ? 'bg-[#7C3AED] text-white' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* 5-Stage Section Stepper covering all parts */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
            {sectionLabels.map((s) => (
              <button
                key={s.idx}
                type="button"
                onClick={() => handlePartChange(s.idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activePart === s.idx
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-slate-100 dark:bg-[#101019] text-slate-600 dark:text-slate-300 hover:text-[#A78BFA]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Section Body */}
        <article className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 sm:p-8 space-y-6">
          {activePart === 0 && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2">
                <div className="text-xs font-semibold text-[#A78BFA]">{t.lessonUx.objectives}</div>
                <ul className={`list-disc pl-5 space-y-1.5 text-slate-700 dark:text-slate-200 ${bodySizeCls}`}>
                  {lesson.objectives[contentLang].map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-semibold text-lg">{t.lessonUx.introduction}</h3>
                <p className={`text-slate-700 dark:text-slate-200 leading-relaxed ${bodySizeCls}`}>
                  {lesson.introduction[contentLang]}
                </p>
              </div>

              {lesson.importantVocabulary && lesson.importantVocabulary.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
                  <h3 className="font-display font-semibold text-lg">
                    {t.lessonUx.importantVocabulary} ({lesson.importantVocabulary.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {lesson.importantVocabulary.map((vocab) => (
                      <div
                        key={vocab.word}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-display font-bold text-base text-slate-900 dark:text-white">
                              {vocab.word}
                            </div>
                            {vocab.phonetic && (
                              <div className="font-mono text-xs text-[#A78BFA]">{vocab.phonetic}</div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakEnglish(vocab.word)}
                            className="p-1.5 rounded-lg border border-slate-300 dark:border-white/15 hover:border-[#22D3EE]"
                            title={t.vocabUx.listenAudio}
                          >
                            <Volume2 className="w-3.5 h-3.5 text-[#22D3EE]" />
                          </button>
                        </div>
                        {showTranslations && (
                          <div className="text-xs font-semibold text-[#10B981]">
                            {vocab.translation[explainLang]}
                          </div>
                        )}
                        <div className="pt-1 border-t border-slate-200 dark:border-white/10 space-y-1 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <span className="italic text-slate-800 dark:text-slate-200">“{vocab.example}”</span>
                            <button
                              type="button"
                              onClick={() => speakEnglish(vocab.example)}
                              className="p-1 rounded border border-slate-300 dark:border-white/15 hover:border-[#22D3EE] shrink-0"
                              title={t.vocabUx.listenAudio}
                            >
                              <Volume2 className="w-3 h-3 text-[#22D3EE]" />
                            </button>
                          </div>
                          {showTranslations && (
                            <div className="text-slate-500 dark:text-slate-400">
                              {vocab.exampleTranslation[explainLang]}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activePart === 1 && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-display font-semibold text-lg">{t.lessonUx.theory}</h3>
                {lesson.theorySteps.map((step, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2">
                    <div className="font-display font-semibold text-base text-[#A78BFA]">
                      {step.heading[contentLang]}
                    </div>
                    <p className={`text-slate-700 dark:text-slate-200 leading-relaxed ${bodySizeCls}`}>
                      {step.body[contentLang]}
                    </p>
                    {step.simpleBeginnerNote && (
                      <div className="p-3 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-xs text-slate-800 dark:text-slate-100">
                        {step.simpleBeginnerNote[contentLang]}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {lesson.grammarFormulas.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-display font-semibold text-lg">{t.lessonUx.formulas}</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {lesson.grammarFormulas.map((f, i) => (
                      <div key={i} className="p-4 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/5 space-y-1.5">
                        <div className="text-xs font-semibold text-[#A78BFA]">{f.label[contentLang]}</div>
                        <div className="font-mono text-sm font-semibold text-slate-900 dark:text-white">{f.formula}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">{f.note[contentLang]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activePart === 2 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-display font-semibold text-lg">
                  {t.lessonUx.examples} ({lesson.examples.length})
                </h3>
                <div className="space-y-2.5">
                  {lesson.examples.map((ex, i) => (
                    <div key={ex.id} className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className={`font-medium text-slate-900 dark:text-white ${bodySizeCls}`}>
                          <span className="font-mono text-xs text-[#A78BFA] mr-2">0{i + 1}.</span>
                          {ex.english}
                        </div>
                        <button
                          type="button"
                          onClick={() => speakEnglish(ex.english)}
                          className="p-1.5 rounded-lg border border-slate-300 dark:border-white/15 hover:border-[#22D3EE] shrink-0"
                          title={t.vocabUx.listenAudio}
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#22D3EE]" />
                        </button>
                      </div>
                      {showTranslations && (
                        <div className="text-xs text-slate-600 dark:text-slate-300 pl-6">
                          {ex.translations[explainLang]}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display font-semibold text-lg inline-flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                  {t.lessonUx.commonMistakes}
                </h3>
                <div className="space-y-2.5">
                  {lesson.commonMistakes.map((m, i) => (
                    <div key={i} className="p-4 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/5 space-y-1.5 text-xs sm:text-sm">
                      <div className="text-[#EF4444] line-through">✗ {m.wrong}</div>
                      <div className="text-[#10B981] font-medium">✓ {m.correct}</div>
                      <p className="text-slate-700 dark:text-slate-200">{m.explanation[contentLang]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePart === 3 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-lg">{t.lessonUx.guidedPractice}</h3>
                  <button
                    type="button"
                    onClick={handleRepeatExercises}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.lessonUx.repeatExercises}
                  </button>
                </div>
                {lesson.guidedPractice.map((q, i) => (
                  <InteractiveExerciseCard
                    key={`${q.id}-${exerciseResetKey}`}
                    question={q}
                    index={i}
                    lang={explainLang}
                    showTranslations={showTranslations}
                    initialResult={sessionExerciseResults[q.id]}
                    onEvaluate={handleExerciseEvaluate}
                    onSpeak={speakEnglish}
                  />
                ))}
              </div>
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/10">
                <h3 className="font-display font-semibold text-lg">{t.lessonUx.independentPractice}</h3>
                {lesson.independentPractice.map((q, i) => (
                  <InteractiveExerciseCard
                    key={`${q.id}-${exerciseResetKey}`}
                    question={q}
                    index={i}
                    lang={explainLang}
                    showTranslations={showTranslations}
                    initialResult={sessionExerciseResults[q.id]}
                    onEvaluate={handleExerciseEvaluate}
                    onSpeak={speakEnglish}
                  />
                ))}
              </div>
            </div>
          )}

          {activePart === 4 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-lg">
                    {t.lessonUx.finalAssessment} ({finalAnsweredCount}/{lesson.finalAssessment.length})
                  </h3>
                  <button
                    type="button"
                    onClick={handleRepeatExercises}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.lessonUx.repeatExercises}
                  </button>
                </div>
                {lesson.finalAssessment.map((q, i) => (
                  <InteractiveExerciseCard
                    key={`${q.id}-${exerciseResetKey}`}
                    question={q}
                    index={i}
                    lang={explainLang}
                    showTranslations={showTranslations}
                    initialResult={sessionExerciseResults[q.id]}
                    onEvaluate={handleExerciseEvaluate}
                    onSpeak={speakEnglish}
                  />
                ))}
              </div>

              {/* Threshold-Based Assessment Grading Panel */}
              <div className="p-5 rounded-xl border border-[#7C3AED]/30 bg-[#7C3AED]/5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Award className="w-4 h-4 text-[#A78BFA]" />
                    <span>
                      {t.lessonUx.finalAssessment}: {finalCorrectCount} / {lesson.finalAssessment.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGradeFinalAssessment}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t.lessonUx.checkAnswer} ({Math.round((finalCorrectCount / Math.max(1, lesson.finalAssessment.length)) * 100)}%)
                  </button>
                </div>

                {displayedScore && (
                  <div className={`p-3.5 rounded-xl border text-xs space-y-2 ${getScoreBadgeClasses(displayedScore.scorePercent)}`}>
                    <div className="font-mono font-bold text-sm">
                      {displayedScore.scorePercent}% ({displayedScore.correct}/{displayedScore.total})
                    </div>
                    <p>
                      {displayedScore.scorePercent < 60
                        ? t.lessonUx.masteryReview
                        : displayedScore.scorePercent < 80
                        ? t.lessonUx.masteryPractice
                        : t.lessonUx.masteryNext}
                    </p>
                    {displayedScore.scorePercent >= 80 && nextLesson && (
                      <Link
                        to={`/lessons/${nextLesson.id}`}
                        className="inline-flex items-center gap-1 font-semibold underline"
                      >
                        {t.common.next}: {nextLesson.title[contentLang]} →
                      </Link>
                    )}
                  </div>
                )}

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.lessonUx.scoreDisclaimer}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2">
                <div className="text-xs font-semibold text-[#10B981]">{t.lessonUx.summary}</div>
                <p className={`text-slate-700 dark:text-slate-200 leading-relaxed ${bodySizeCls}`}>
                  {lesson.summary[contentLang]}
                </p>
                <div className="pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="text-xs font-semibold text-[#22D3EE]">{t.lessonUx.recommendedRevision}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {lesson.recommendedRevision[contentLang]}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => completeLesson(lesson.id, lesson.durationMinutes)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#10B981] text-slate-950 hover:opacity-90"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? `${t.common.completed} (+40 XP)` : `${t.common.submit} (+40 XP)`}
              </button>
            </div>
          )}

          {/* Bottom Section & Lesson Paging */}
          <div className="pt-5 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {activePart > 0 && (
                <button
                  type="button"
                  onClick={() => handlePartChange(activePart - 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {t.common.previous}
                </button>
              )}
              {activePart < 4 && (
                <button
                  type="button"
                  onClick={() => handlePartChange(activePart + 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#7C3AED] text-white"
                >
                  {t.common.next}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {prevLesson && (
                <Link
                  to={`/lessons/${prevLesson.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {prevLesson.cefrLevel}
                </Link>
              )}
              {nextLesson && (
                <Link
                  to={`/lessons/${nextLesson.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15"
                >
                  {nextLesson.cefrLevel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </article>
      </div>
      <AskAITeacherDrawer
        open={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        lesson={lesson}
        explainLang={explainLang}
      />
    </AppShell>
  );
};
