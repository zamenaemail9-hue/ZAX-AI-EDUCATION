import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Circle,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/teachersAndCourses';
import { useApp } from '../store/AppContext';
import { SkillKey } from '../types';
import { AppShell } from '../components/Layout';

export const StudyPlanPage: React.FC = () => {
  const {
    state,
    language,
    t,
    addStudyTask,
    toggleStudyTask,
    rescheduleStudyTask,
    deleteStudyTask,
    regenerateStudyPlan,
  } = useApp();

  const [newTitle, setNewTitle] = useState('');
  const [newSkill, setNewSkill] = useState<SkillKey>('reading');
  const [newMinutes, setNewMinutes] = useState(20);
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [planNotice, setPlanNotice] = useState('');

  const routeMap: Record<SkillKey, string> = {
    reading: '/reading',
    listening: '/listening',
    writing: '/writing',
    speaking: '/speaking',
    grammar: '/grammar',
    vocabulary: '/vocabulary',
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addStudyTask({
      title: newTitle.trim(),
      skill: newSkill,
      durationMinutes: Math.min(180, Math.max(5, newMinutes || 20)),
      scheduledDate: newDate,
      completed: false,
      route: routeMap[newSkill],
      source: 'custom',
    });
    setNewTitle('');
    setPlanNotice('Custom study task added.');
  };

  const handleRegenerate = () => {
    regenerateStudyPlan();
    setPlanNotice('Study plan regenerated from your profile priorities.');
  };

  return (
    <AppShell title={t.nav.studyPlan}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl">{t.nav.studyPlan}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Target: {state.profile.targetExam} ({state.profile.targetScore}) · Daily budget: {state.profile.dailyStudyMinutes} min
            </p>
            {planNotice && <p className="text-xs text-[#10B981] mt-1">{planNotice}</p>}
          </div>
          <button
            type="button"
            onClick={handleRegenerate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate Plan
          </button>
        </div>

        {/* Add Custom Task */}
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Task title</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Review 15 academic words"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Skill</label>
            <select
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value as SkillKey)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm capitalize"
            >
              {(['reading', 'listening', 'writing', 'speaking', 'grammar', 'vocabulary'] as SkillKey[]).map((sk) => (
                <option key={sk} value={sk}>{sk}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Date</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
            />
          </div>
          <div className="sm:col-span-1">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Min</label>
            <input
              type="number"
              min={5}
              max={180}
              value={newMinutes}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                setNewMinutes(Number.isNaN(parsed) ? 5 : Math.min(180, Math.max(5, parsed)));
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </form>

        {/* Task List */}
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] divide-y divide-slate-200 dark:divide-white/10">
          {state.studyTasks.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.dashboard.noTasksYet}
            </div>
          ) : (
            state.studyTasks.map((task) => (
              <div key={task.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleStudyTask(task.id)}
                    className="mt-0.5 shrink-0"
                    aria-label="Toggle task completion"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className={`text-sm font-medium ${task.completed ? 'line-through text-slate-400' : ''}`}>
                      {task.localizedTitle?.[language] ?? task.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      {task.skill} · {task.durationMinutes} {t.common.minutes} · {task.source}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="date"
                    value={task.scheduledDate}
                    onChange={(e) => rescheduleStudyTask(task.id, e.target.value)}
                    className="px-2 py-1 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs font-mono"
                    aria-label="Reschedule date"
                  />
                  <Link
                    to={task.route}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/10 hover:bg-[#7C3AED] hover:text-white transition-colors"
                  >
                    Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteStudyTask(task.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#EF4444]"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
};

export const ResultsPage: React.FC = () => {
  const { state, t } = useApp();
  const grammarTotal = Object.keys(state.grammarAttempts).length;
  const grammarCorrect = Object.values(state.grammarAttempts).filter((g) => g.correct).length;
  const grammarPct = grammarTotal > 0 ? Math.round((grammarCorrect / grammarTotal) * 100) : 0;

  return (
    <AppShell title={t.nav.results}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          {t.common.unofficialPracticeNotice}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Practice Exams</div>
            <div className="font-mono tabular-nums text-2xl font-bold">{state.examAttempts.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Grammar Accuracy</div>
            <div className="font-mono tabular-nums text-2xl font-bold">{grammarPct}% ({grammarCorrect}/{grammarTotal})</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Writing Drafts</div>
            <div className="font-mono tabular-nums text-2xl font-bold">{state.writingSubmissions.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Speaking Sessions</div>
            <div className="font-mono tabular-nums text-2xl font-bold">{state.speakingSessions.length}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg">Practice Examination History</h2>
          {state.examAttempts.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">{t.dashboard.noExamsYet}</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {state.examAttempts.map((a) => (
                <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{a.examTitle}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Mode: {a.mode} · {new Date(a.completedAt).toLocaleString()} · Unofficial practice score
                    </div>
                  </div>
                  <div className="font-mono tabular-nums text-sm font-semibold text-[#10B981]">
                    {a.objectiveCorrect}/{a.objectiveTotal} ({a.percentageScore}%)
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};

export const AchievementsPage: React.FC = () => {
  const { language, t, unlockedAchievements, state } = useApp();

  return (
    <AppShell title={t.nav.achievements}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl">{t.nav.achievements}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Earned deterministically from real completed activities.
            </p>
          </div>
          <div className="font-mono tabular-nums text-xl font-bold text-[#F59E0B]">
            {unlockedAchievements.length} / {ACHIEVEMENTS.length} · {state.xp} XP
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`p-5 rounded-xl border ${
                  unlocked
                    ? 'border-[#10B981]/50 bg-white dark:bg-[#171724]'
                    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] opacity-75'
                } space-y-2`}
              >
                <div className="flex items-center justify-between">
                  {unlocked ? (
                    <Award className="w-5 h-5 text-[#10B981]" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                  <span className="font-mono text-xs font-semibold text-[#A78BFA]">+{ach.xpReward} XP</span>
                </div>
                <div className="font-display font-semibold text-base">{ach.title[language]}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{ach.description[language]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};

export const LeaderboardPage: React.FC = () => {
  const { state, t } = useApp();
  return (
    <AppShell title="Opt-In Leaderboard">
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
        <div className="flex items-center gap-3">
          <CalendarDays className="w-5 h-5 text-[#7C3AED]" />
          <h2 className="font-display font-bold text-xl">Privacy-Preserving Leaderboard ({t.common.comingSoon})</h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Shared leaderboards are disabled in this local single-browser preview because no external database is connected and we do not fabricate fake rankings. Your local verified XP total is{' '}
          <span className="font-mono font-semibold text-[#A78BFA]">{state.xp} XP</span>.
        </p>
        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
          Opt-in preference flag (ZAX AI OFFICE): {state.adminConfig.featureFlags.leaderboardOptIn ? 'Enabled for future cloud sync' : 'Disabled'}
        </div>
      </div>
    </AppShell>
  );
};
