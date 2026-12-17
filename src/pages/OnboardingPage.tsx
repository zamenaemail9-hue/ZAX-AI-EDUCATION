import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { inferCEFRLevel } from '../data/curriculumCore';
import { useApp } from '../store/AppContext';
import { Language, SkillKey, UserProfile } from '../types';
import { AppShell } from '../components/Layout';

const PLACEMENT_MINI_CHECK = [
  {
    id: 'pm-1',
    prompt: 'Select the grammatically accurate sentence:',
    options: [
      'Despite it rained, we reached the seminar on time.',
      'Although it rained, we reached the seminar on time.',
      'Although of the rain, we reached the seminar on time.',
    ],
    correct: 1,
  },
  {
    id: 'pm-2',
    prompt: 'Which academic verb best fits: "Strict building codes ___ earthquake damage."',
    options: ['mitigate', 'fluctuate', 'corroborate'],
    correct: 0,
  },
  {
    id: 'pm-3',
    prompt: 'In IELTS Reading, if a statement contradicts the text directly, the answer is:',
    options: ['TRUE', 'FALSE', 'NOT GIVEN'],
    correct: 1,
  },
];

export const OnboardingPage: React.FC = () => {
  const { state, t, updateProfile, setLanguage } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(state.profile.displayName);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(state.language);
  const [adultConfirmed, setAdultConfirmed] = useState(state.profile.isAdultConfirmed);
  const [currentLevel, setCurrentLevel] = useState<UserProfile['currentLevel']>(state.profile.currentLevel);
  const [targetExam, setTargetExam] = useState<UserProfile['targetExam']>(state.profile.targetExam);
  const [targetScore, setTargetScore] = useState(state.profile.targetScore);
  const [plannedExamDate, setPlannedExamDate] = useState(state.profile.plannedExamDate);
  const [dailyStudyMinutes, setDailyStudyMinutes] = useState(state.profile.dailyStudyMinutes);
  const [weakSkills, setWeakSkills] = useState<SkillKey[]>(state.profile.weakSkills);
  const [checkAnswers, setCheckAnswers] = useState<Record<string, number>>({});
  const [errorMsg, setErrorMsg] = useState('');

  const allSkills: SkillKey[] = ['reading', 'listening', 'writing', 'speaking', 'grammar', 'vocabulary'];

  const toggleSkill = (skill: SkillKey) => {
    setWeakSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill].slice(0, 4)
    );
  };

  const handleFinish = () => {
    if (state.adminConfig.adultOnlyGateRequired && !adultConfirmed) {
      setErrorMsg('Please confirm 18+ adult eligibility to proceed.');
      return;
    }
    const correctCount = PLACEMENT_MINI_CHECK.filter((q) => checkAnswers[q.id] === q.correct).length;
    const adjustedLevel: UserProfile['currentLevel'] =
      Object.keys(checkAnswers).length === 3 && correctCount <= 1 && !currentLevel.startsWith('A0')
        ? 'A1 (Beginner)'
        : currentLevel;
    const cefrLevel = inferCEFRLevel({ currentLevel: adjustedLevel });

    updateProfile(
      {
        displayName: displayName.trim() || 'Adult Learner',
        preferredLanguage,
        isAdultConfirmed: adultConfirmed,
        cefrLevel,
        currentLevel: adjustedLevel,
        targetExam,
        targetScore,
        plannedExamDate,
        dailyStudyMinutes,
        weakSkills: weakSkills.length > 0 ? weakSkills : ['writing', 'speaking'],
        onboardingCompleted: true,
      },
      true
    );
    navigate('/dashboard');
  };

  return (
    <AppShell title={t.onboarding.title}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl">{t.onboarding.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.onboarding.subtitle}</p>
          </div>

          {/* Stepper */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 1, label: t.onboarding.stepProfile },
              { id: 2, label: t.onboarding.stepGoals },
              { id: 3, label: t.onboarding.stepCheck },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`p-2.5 rounded-xl text-xs font-medium text-left border transition-colors ${
                  step === item.id
                    ? 'border-[#7C3AED] bg-[#7C3AED]/10 text-[#7C3AED] dark:text-[#A78BFA]'
                    : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="font-mono mr-1.5">0{item.id}.</span>
                {item.label}
              </button>
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">{t.onboarding.displayNameLabel}</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">{t.common.language}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: 'uz', label: "O'zbekcha (Lotin)" },
                    { code: 'en', label: 'English' },
                    { code: 'ru', label: 'Русский' },
                  ].map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setPreferredLanguage(l.code as Language);
                        setLanguage(l.code as Language);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-medium border ${
                        preferredLanguage === l.code
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">{t.onboarding.levelLabel}</label>
                <select
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value as UserProfile['currentLevel'])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
                >
                  <option value="A0 (Absolute Beginner)">A0 — Absolute Beginner (Pre-A1)</option>
                  <option value="A1 (Beginner)">A1 — Beginner</option>
                  <option value="A2 (Elementary)">A2 — Elementary</option>
                  <option value="B1 (Intermediate)">B1 — Intermediate</option>
                  <option value="B2 (Upper Intermediate)">B2 — Upper Intermediate</option>
                  <option value="C1 (Advanced)">C1 — Advanced</option>
                  <option value="C2 (Proficiency)">C2 — Proficiency</option>
                </select>
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] cursor-pointer">
                <input
                  type="checkbox"
                  checked={adultConfirmed}
                  onChange={(e) => setAdultConfirmed(e.target.checked)}
                  className="mt-0.5 accent-[#7C3AED]"
                />
                <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {t.onboarding.adultConfirmLabel}
                </span>
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">{t.onboarding.targetExamLabel}</label>
                  <select
                    value={targetExam}
                    onChange={(e) => setTargetExam(e.target.value as UserProfile['targetExam'])}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
                  >
                    <option value="IELTS Academic">IELTS Academic</option>
                    <option value="IELTS General Training">IELTS General Training</option>
                    <option value="General English">General English</option>
                    <option value="CEFR / Multilevel">CEFR / Multilevel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">{t.onboarding.targetScoreLabel}</label>
                  <input
                    type="text"
                    value={targetScore}
                    onChange={(e) => setTargetScore(e.target.value)}
                    placeholder="e.g. 7.0 or B2"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">{t.onboarding.examDateLabel}</label>
                  <input
                    type="date"
                    value={plannedExamDate}
                    onChange={(e) => setPlannedExamDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    {t.onboarding.dailyMinutesLabel}: <span className="font-mono text-[#A78BFA]">{dailyStudyMinutes} min</span>
                  </label>
                  <input
                    type="range"
                    min={15}
                    max={180}
                    step={15}
                    value={dailyStudyMinutes}
                    onChange={(e) => setDailyStudyMinutes(Number(e.target.value))}
                    className="w-full accent-[#7C3AED] mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{t.onboarding.weakSkillsLabel}</label>
                <div className="flex flex-wrap gap-2">
                  {allSkills.map((skill) => {
                    const selected = weakSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors ${
                          selected
                            ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                            : 'border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019]'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <p className="text-xs text-slate-500 dark:text-slate-400 p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]">
                {t.onboarding.placementNote}
              </p>

              {PLACEMENT_MINI_CHECK.map((item, idx) => (
                <div key={item.id} className="space-y-2">
                  <div className="text-sm font-medium">
                    <span className="font-mono text-[#A78BFA] mr-2">0{idx + 1}.</span>
                    {item.prompt}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {item.options.map((opt, optIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setCheckAnswers((prev) => ({ ...prev, [item.id]: optIdx }))}
                        className={`px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm border transition-colors ${
                          checkAnswers[item.id] === optIdx
                            ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {errorMsg && <p className="text-xs text-[#EF4444]">{errorMsg}</p>}

          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-white/15 disabled:opacity-40"
            >
              {t.common.previous}
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
              >
                {t.common.next}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#10B981] text-slate-950 hover:opacity-90"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t.onboarding.generatePlanBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
