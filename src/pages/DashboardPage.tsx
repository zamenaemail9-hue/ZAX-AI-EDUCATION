import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AI_TEACHERS } from '../data/teachersAndCourses';
import { useApp } from '../store/AppContext';
import { AppShell } from '../components/Layout';

export const DashboardPage: React.FC = () => {
  const {
    state,
    t,
    language,
    allLessons,
    unlockedAchievements,
    studyStreakDays,
    toggleStudyTask,
    markNotificationRead,
  } = useApp();

  const todayISO = new Date().toISOString().slice(0, 10);
  const todayMinutes = state.dailyActivityMinutes[todayISO] ?? 0;
  const dailyGoalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, state.profile.dailyStudyMinutes)) * 100));

  const daysUntilExam = useMemo(() => {
    const target = new Date(state.profile.plannedExamDate).getTime();
    const now = new Date().setHours(0, 0, 0, 0);
    if (Number.isNaN(target)) return 0;
    return Math.max(0, Math.ceil((target - now) / (1000 * 60 * 60 * 24)));
  }, [state.profile.plannedExamDate]);

  const weeklyChartData = useMemo(() => {
    const days: { day: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        day: iso.slice(5),
        minutes: state.dailyActivityMinutes[iso] ?? 0,
      });
    }
    return days;
  }, [state.dailyActivityMinutes]);

  const skillActivityData = useMemo(() => {
    const grammarCorrect = Object.values(state.grammarAttempts).filter((g) => g.correct).length;
    const vocabReviewed = Object.keys(state.vocabReviews).length;
    const readingDone = Object.keys(state.readingCompletions).length;
    const listeningDone = Object.keys(state.listeningCompletions).length;
    return [
      { skill: 'Reading', count: readingDone },
      { skill: 'Listening', count: listeningDone },
      { skill: 'Writing', count: state.writingSubmissions.length },
      { skill: 'Speaking', count: state.speakingSessions.length },
      { skill: 'Grammar', count: grammarCorrect },
      { skill: 'Vocab', count: vocabReviewed },
    ];
  }, [state]);

  const masteredVocabCount = Object.values(state.vocabReviews).filter((v) => v.mastery === 'mastered').length;
  const currentLevelNumber = Math.floor(state.xp / 200) + 1;
  const nextRecommendedLessons = allLessons.filter((l) => !state.completedLessons.includes(l.id)).slice(0, 3);
  const todaysTasks = state.studyTasks.filter((task) => task.scheduledDate === todayISO).slice(0, 5);
  const unreadNotifs = state.notifications.filter((n) => !n.read);

  const roadmapSummary = useMemo(() => {
    const scoreEntries = Object.values(state.lessonScores);
    const avgMastery =
      scoreEntries.length > 0
        ? Math.round(scoreEntries.reduce((sum, r) => sum + r.scorePercent, 0) / scoreEntries.length)
        : null;
    const zeroLessons = allLessons.filter((l) => l.courseId === 'english-from-zero');
    const zeroDone = zeroLessons.filter((l) => state.completedLessons.includes(l.id)).length;
    const a1Lessons = allLessons.filter((l) => l.courseId === 'beginner-a1');
    const a1Done = a1Lessons.filter((l) => state.completedLessons.includes(l.id)).length;
    return {
      avgMastery,
      assessedCount: scoreEntries.length,
      zeroDone,
      zeroTotal: zeroLessons.length,
      a1Done,
      a1Total: a1Lessons.length,
      difficultCount: state.difficultLessons.length,
    };
  }, [allLessons, state.completedLessons, state.lessonScores, state.difficultLessons]);

  return (
    <AppShell title={t.nav.dashboard}>
      <div className="space-y-6">
        {/* Welcome Hero Card */}
        <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA]">
              {state.profile.targetExam} · Level {currentLevelNumber} ({state.profile.currentLevel})
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
              {t.dashboard.welcome}, {state.profile.displayName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {t.dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={nextRecommendedLessons[0] ? `/lessons/${nextRecommendedLessons[0].id}` : '/courses'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
            >
              {t.dashboard.continueLearning}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/exams"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap"
            >
              {t.nav.exams}
            </Link>
          </div>
        </section>

        {/* 4-column KPI strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t.dashboard.targetScore}</span>
              <Target className="w-4 h-4 text-[#7C3AED]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold">{state.profile.targetScore}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {t.dashboard.examCountdown}: {daysUntilExam}d
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t.dashboard.dailyGoal}</span>
              <CalendarDays className="w-4 h-4 text-[#22D3EE]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold">
              {todayMinutes} / {state.profile.dailyStudyMinutes} {t.common.minutes}
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div className="h-full bg-[#22D3EE]" style={{ width: `${dailyGoalPct}%` }} />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t.dashboard.totalXp} · {t.dashboard.studyStreak}</span>
              <Flame className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold">
              {state.xp} XP
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {studyStreakDays} {t.common.streakDays} · {unlockedAchievements.length}/10 badges
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t.dashboard.lessonsCompleted}</span>
              <BookOpen className="w-4 h-4 text-[#10B981]" />
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold">
              {state.completedLessons.length} / {allLessons.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {t.dashboard.vocabMastery}: {masteredVocabCount} / 30
            </div>
          </div>
        </section>

        {/* Personal Learning Roadmap */}
        <section className="rounded-2xl border border-[#7C3AED]/30 bg-white dark:bg-[#171724] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#A78BFA]" />
              <h3 className="font-display font-semibold text-base">{t.lessonUx.roadmapTitle}</h3>
            </div>
            <Link to="/courses" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
              {t.nav.courses} →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <Link
              to="/courses/english-from-zero"
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 hover:border-[#7C3AED] transition-colors space-y-1"
            >
              <div className="text-slate-500 dark:text-slate-400">A0 English from Zero</div>
              <div className="font-mono font-bold text-base text-[#22D3EE]">
                {roadmapSummary.zeroDone} / {roadmapSummary.zeroTotal}
              </div>
            </Link>
            <Link
              to="/courses/beginner-a1"
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 hover:border-[#7C3AED] transition-colors space-y-1"
            >
              <div className="text-slate-500 dark:text-slate-400">A1 Beginner Starter</div>
              <div className="font-mono font-bold text-base text-[#A78BFA]">
                {roadmapSummary.a1Done} / {roadmapSummary.a1Total}
              </div>
            </Link>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
              <div className="text-slate-500 dark:text-slate-400">{t.lessonUx.finalAssessment}</div>
              <div className="font-mono font-bold text-base text-[#10B981]">
                {roadmapSummary.avgMastery !== null ? `${roadmapSummary.avgMastery}% (${roadmapSummary.assessedCount})` : '—'}
              </div>
            </div>
            <Link
              to="/courses"
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 hover:border-[#EF4444] transition-colors space-y-1"
            >
              <div className="text-slate-500 dark:text-slate-400">{t.lessonUx.difficultMarked}</div>
              <div className="font-mono font-bold text-base text-[#EF4444]">
                {roadmapSummary.difficultCount}
              </div>
            </Link>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.lessonUx.scoreDisclaimer}</p>
        </section>

        {/* Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">{t.dashboard.weeklyActivity}</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">min / day</span>
            </div>
            <div className="h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                <BarChart data={weeklyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101019',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="minutes" fill="#7C3AED" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">{t.dashboard.skillPerformance}</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">completed units</span>
            </div>
            <div className="h-56 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                <BarChart data={skillActivityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="skill" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101019',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Tasks & Recent Exams */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">{t.dashboard.todaysTasks}</h3>
              <Link to="/study-plan" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
                {t.nav.studyPlan} →
              </Link>
            </div>

            {todaysTasks.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.dashboard.noTasksYet}</p>
                <Link
                  to="/study-plan"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#7C3AED] text-white"
                >
                  {t.nav.studyPlan}
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-white/10">
                {todaysTasks.map((task) => (
                  <li key={task.id} className="py-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleStudyTask(task.id)}
                      className="flex items-center gap-3 text-left min-w-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className={`text-sm truncate ${task.completed ? 'line-through text-slate-400' : ''}`}>
                        {task.localizedTitle?.[language] ?? task.title}
                      </span>
                    </button>
                    <Link
                      to={task.route}
                      className="text-xs font-mono text-[#7C3AED] dark:text-[#22D3EE] shrink-0 hover:underline"
                    >
                      {task.durationMinutes}m
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">{t.dashboard.recentExams}</h3>
              <Link to="/results" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
                {t.nav.results} →
              </Link>
            </div>

            {state.examAttempts.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.dashboard.noExamsYet}</p>
                <Link
                  to="/exams"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#7C3AED] text-white"
                >
                  {t.dashboard.startFirstPractice}
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-white/10">
                {state.examAttempts.slice(0, 4).map((attempt) => (
                  <li key={attempt.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{attempt.examTitle}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {attempt.mode} · {attempt.completedAt.slice(0, 10)} · Unofficial
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#10B981]">
                      {attempt.objectiveCorrect}/{attempt.objectiveTotal} ({attempt.percentageScore}%)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Recommended Lessons & AI Teacher Shortcuts */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">{t.dashboard.recommendedLessons}</h3>
              <Link to="/courses" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
                {t.nav.courses} →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {nextRecommendedLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  to={`/lessons/${lesson.id}`}
                  className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] hover:border-[#7C3AED] transition-colors space-y-2"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {lesson.cefrLevel} · {lesson.durationMinutes} {t.common.minutes}
                  </div>
                  <div className="text-sm font-semibold line-clamp-2">{lesson.title[language]}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{lesson.summary[language]}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-base">{t.dashboard.teacherShortcuts}</h3>
              <Link to="/ai-teachers" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
                10 profiles →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {AI_TEACHERS.slice(0, 6).map((teacher) => (
                <Link
                  key={teacher.id}
                  to={`/ai-chat/${teacher.id}`}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] hover:border-[#7C3AED] text-xs font-medium flex items-center gap-2 truncate"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#A78BFA]" />
                  <span className="truncate">{teacher.name}</span>
                </Link>
              ))}
            </div>

            {unreadNotifs.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Bell className="w-3.5 h-3.5" />
                  <span>{t.nav.notifications}</span>
                </div>
                {unreadNotifs.slice(0, 1).map((notif) => (
                  <div key={notif.id} className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <p>{notif.localizedMessage?.[language] ?? notif.message}</p>
                    <button
                      type="button"
                      onClick={() => markNotificationRead(notif.id)}
                      className="text-[#7C3AED] dark:text-[#A78BFA] font-medium hover:underline"
                    >
                      Dismiss
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Achievements Strip */}
        <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <div className="font-display font-semibold text-sm">{t.nav.achievements}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {unlockedAchievements.length} / 10 unlocked ({language.toUpperCase()})
              </div>
            </div>
          </div>
          <Link to="/achievements" className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
            View all badges →
          </Link>
        </section>
      </div>
    </AppShell>
  );
};
