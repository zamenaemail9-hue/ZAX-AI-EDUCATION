import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { PRACTICE_EXAMS } from '../data/labsAndExams';
import { useApp } from '../store/AppContext';
import { ExamAttempt } from '../types';
import { AppShell } from '../components/Layout';

export const ExamsPage: React.FC = () => {
  const { examId } = useParams<{ examId?: string }>();
  const { state, language, t } = useApp();

  if (!state.adminConfig.featureFlags.examsEngine) {
    return (
      <AppShell title={t.nav.exams}>
        <div className="max-w-xl mx-auto rounded-2xl border border-amber-500/30 bg-white dark:bg-[#171724] p-6 space-y-3">
          <h2 className="font-display font-bold text-lg">Practice Exams Engine Disabled</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            This module is currently turned off in ZAX AI OFFICE demo feature flags. Re-enable it in the admin console to resume practice exams.
          </p>
          <Link to="/admin" className="inline-block px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white">
            Open ZAX AI OFFICE →
          </Link>
        </div>
      </AppShell>
    );
  }

  if (examId) {
    return <ExamRunner examId={examId} />;
  }

  return (
    <AppShell title={t.nav.exams}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t.common.unofficialPracticeNotice}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRACTICE_EXAMS.map((exam) => {
            const hasDraft = Boolean(state.examDrafts[exam.id] && Object.keys(state.examDrafts[exam.id]).length > 0);
            const pastAttempts = state.examAttempts.filter((a) => a.examId === exam.id);
            return (
              <div
                key={exam.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {exam.category} · {exam.questions.length} questions · {exam.durationMinutes} {t.common.minutes}
                  </div>
                  <h2 className="font-display font-bold text-xl">{exam.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {exam.description[language]}
                  </p>
                  <div className="grid grid-cols-1 gap-2 text-xs pt-1">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                      <span className="font-semibold text-[#22D3EE]">{t.examsUx.learningMode}: </span>
                      <span className="text-slate-600 dark:text-slate-300">{exam.learningInstructions[language]}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                      <span className="font-semibold text-[#F59E0B]">{t.examsUx.timedMockMode}: </span>
                      <span className="text-slate-600 dark:text-slate-300">{exam.mockExamInstructions[language]}</span>
                    </div>
                  </div>
                  {pastAttempts.length > 0 && (
                    <div className="text-xs text-[#10B981] font-mono pt-1">
                      Latest: {pastAttempts[0].objectiveCorrect}/{pastAttempts[0].objectiveTotal} ({pastAttempts[0].percentageScore}%)
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/exams/${exam.id}?mode=practice`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {hasDraft ? `${t.common.continue} · ${t.examsUx.learningMode}` : t.examsUx.learningMode}
                  </Link>
                  <Link
                    to={`/exams/${exam.id}?mode=timed`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {t.examsUx.timedMockMode} ({exam.durationMinutes}m)
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};

const ExamRunner: React.FC<{ examId: string }> = ({ examId }) => {
  const { state, language, t, saveExamDraft, submitExamAttempt } = useApp();
  const [searchParams] = useSearchParams();
  const exam = PRACTICE_EXAMS.find((e) => e.id === examId) ?? PRACTICE_EXAMS[0];
  const mode: 'practice' | 'timed' = searchParams.get('mode') === 'timed' ? 'timed' : 'practice';

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() => state.examDrafts[exam.id] ?? {});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [submittedAttempt, setSubmittedAttempt] = useState<ExamAttempt | null>(null);
  const [timeExpired, setTimeExpired] = useState(false);
  const [showVocabHints, setShowVocabHints] = useState(false);

  const answersRef = useRef(answers);
  const flaggedRef = useRef(flagged);
  answersRef.current = answers;
  flaggedRef.current = flagged;

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers(state.examDrafts[exam.id] ?? {});
    setFlagged([]);
    setSecondsLeft(exam.durationMinutes * 60);
    setSubmittedAttempt(null);
    setTimeExpired(false);
    setShowVocabHints(false);
  }, [exam.id, exam.durationMinutes, mode]);

  const submitCurrentAnswers = useCallback(
    (remainingSec: number, expired = false) => {
      const activeAnswers = answersRef.current;
      const activeFlagged = flaggedRef.current;
      let correct = 0;
      const total = exam.questions.length;
      exam.questions.forEach((q) => {
        const userAns = (activeAnswers[q.id] ?? '').trim().toLowerCase();
        const key = (q.correctAnswer ?? '').trim().toLowerCase();
        if (key && userAns === key) correct += 1;
      });
      const pct = Math.round((correct / Math.max(1, total)) * 100);
      const attempt: ExamAttempt = {
        id: `att-${Date.now()}`,
        examId: exam.id,
        examTitle: exam.title,
        mode,
        answers: activeAnswers,
        flaggedIds: activeFlagged,
        objectiveCorrect: correct,
        objectiveTotal: total,
        percentageScore: pct,
        completedAt: new Date().toISOString(),
      };
      const elapsedMin = Math.max(1, exam.durationMinutes - Math.floor(remainingSec / 60));
      submitExamAttempt(attempt, mode === 'timed' ? elapsedMin : 5);
      setTimeExpired(expired);
      setSubmittedAttempt(attempt);
    },
    [exam, mode, submitExamAttempt]
  );

  useEffect(() => {
    if (mode !== 'timed' || submittedAttempt) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          submitCurrentAnswers(0, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, submittedAttempt, submitCurrentAnswers]);

  const handleSelectAnswer = (qId: string, value: string) => {
    const next = { ...answers, [qId]: value };
    setAnswers(next);
    saveExamDraft(exam.id, next);
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => (prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]));
  };

  const handleSubmit = () => {
    submitCurrentAnswers(secondsLeft, false);
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setAnswers({});
    setFlagged([]);
    setSecondsLeft(exam.durationMinutes * 60);
    setSubmittedAttempt(null);
    setTimeExpired(false);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQuestion = exam.questions[currentIdx];

  return (
    <AppShell title={exam.title}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/exams" className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-[#7C3AED]">
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.nav.exams}
          </Link>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span>{mode === 'timed' ? t.examsUx.timedMockMode : t.examsUx.learningMode}</span>
            {mode === 'timed' && !submittedAttempt && (
              <span className={`px-2.5 py-1 rounded-lg font-semibold ${secondsLeft < 60 ? 'bg-[#EF4444]/20 text-[#EF4444]' : 'bg-[#7C3AED]/15 text-[#A78BFA]'}`}>
                {formatTimer(secondsLeft)}
              </span>
            )}
          </div>
        </div>

        {/* Mode Notice */}
        {!submittedAttempt && (
          mode === 'timed' ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{t.examsUx.englishOnlyActive}</span>
            </div>
          ) : (
            <div className="rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-700 dark:text-slate-200">{exam.learningInstructions[language]}</span>
              <button
                type="button"
                onClick={() => setShowVocabHints((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium ${
                  showVocabHints
                    ? 'border-[#22D3EE] bg-[#22D3EE] text-slate-950'
                    : 'border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {t.examsUx.showVocabHints}
              </button>
            </div>
          )
        )}

        {submittedAttempt ? (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#10B981]/40 bg-white dark:bg-[#171724] p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Unofficial Practice Summary {timeExpired ? '· Time expired (auto-submitted)' : ''}
                </div>
                <h2 className="font-display font-bold text-2xl">
                  Score: {submittedAttempt.objectiveCorrect} / {submittedAttempt.objectiveTotal} ({submittedAttempt.percentageScore}%)
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">{t.common.unofficialPracticeNotice}</p>
              </div>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.common.reset}
              </button>
            </div>

            <div className="space-y-3">
              {exam.questions.map((q, idx) => {
                const userAns = (submittedAttempt.answers[q.id] ?? '').trim();
                const isCorrect = userAns.toLowerCase() === (q.correctAnswer ?? '').trim().toLowerCase();
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-500">Q{idx + 1} · {q.section}</span>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-[#10B981] font-medium">
                          <CheckCircle2 className="w-4 h-4" /> {t.lessonUx.correctAnswer}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#EF4444] font-medium">
                          <XCircle className="w-4 h-4" /> {t.lessonUx.whyWrong}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-medium">{q.prompt}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      {t.lessonUx.youSelected}: <span className="font-mono">{userAns || '—'}</span> · {t.lessonUx.correctAnswer}:{' '}
                      <span className="font-mono text-[#10B981]">{q.correctAnswer}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs pt-1">
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                        <div className="font-semibold text-[#10B981] mb-0.5">{t.lessonUx.whyCorrect}</div>
                        <p className="text-slate-600 dark:text-slate-300">{q.explanation[language]}</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                        <div className="font-semibold text-[#A78BFA] mb-0.5">{t.lessonUx.ruleApplied}</div>
                        <p className="text-slate-600 dark:text-slate-300">{q.ruleApplied[language]}</p>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                        <div className="font-semibold text-[#22D3EE] mb-0.5">{t.lessonUx.howToAvoid}</div>
                        <p className="text-slate-600 dark:text-slate-300">{q.howToAvoid[language]}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Main Question Card */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono">
                  Question {currentIdx + 1} / {exam.questions.length} · {currentQuestion.section}
                </span>
                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${
                    flagged.includes(currentQuestion.id)
                      ? 'border-[#F59E0B] text-[#F59E0B] bg-[#F59E0B]/10'
                      : 'border-slate-300 dark:border-white/15'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {flagged.includes(currentQuestion.id) ? 'Flagged' : 'Mark'}
                </button>
              </div>

              {currentQuestion.passageExcerpt && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {currentQuestion.passageExcerpt}
                </div>
              )}

              <div className="text-base font-medium leading-relaxed">{currentQuestion.prompt}</div>

              {mode === 'practice' && showVocabHints && currentQuestion.vocabHint && (
                <div className="p-3 rounded-xl bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-xs text-slate-700 dark:text-slate-200">
                  <strong className="text-[#22D3EE]">{t.examsUx.hintLabel}: </strong>
                  {currentQuestion.vocabHint[language]}
                </div>
              )}

              {currentQuestion.options ? (
                <div className="space-y-2">
                  {currentQuestion.options.map((opt) => {
                    const selected = answers[currentQuestion.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectAnswer(currentQuestion.id, opt)}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                          selected
                            ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  type="text"
                  value={answers[currentQuestion.id] ?? ''}
                  onChange={(e) => handleSelectAnswer(currentQuestion.id, e.target.value)}
                  placeholder="Type your concise English answer..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
                />
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  disabled={currentIdx === 0}
                  className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 disabled:opacity-40"
                >
                  {t.common.previous}
                </button>
                {currentIdx < exam.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => i + 1)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#7C3AED] text-white"
                  >
                    {t.common.next}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#10B981] text-slate-950"
                  >
                    {t.common.submit}
                  </button>
                )}
              </div>
            </div>

            {/* Question Navigator */}
            <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4 h-fit">
              <div className="text-sm font-semibold">Question Navigator</div>
              <div className="grid grid-cols-5 gap-2">
                {exam.questions.map((q, idx) => {
                  const answered = Boolean(answers[q.id]?.trim());
                  const isFlagged = flagged.includes(q.id);
                  const isCur = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-10 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                        isCur
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : isFlagged
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                          : answered
                          ? 'border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 rounded-xl text-xs font-semibold bg-[#10B981] text-slate-950 hover:opacity-90"
              >
                {t.common.submit} ({Object.keys(answers).length}/{exam.questions.length})
              </button>
            </aside>
          </div>
        )}
      </div>
    </AppShell>
  );
};
