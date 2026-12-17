import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, Lightbulb, ShieldCheck } from 'lucide-react';
import { Language, SmartErrorFeedback } from '../types';
import { useApp } from '../store/AppContext';

interface SmartErrorCardProps {
  selectedOptionText: string;
  correctOptionText: string;
  isCorrect: boolean;
  feedback: SmartErrorFeedback;
  lang: Language;
  showTranslations?: boolean;
}

export const SmartErrorCard: React.FC<SmartErrorCardProps> = ({
  selectedOptionText,
  correctOptionText,
  isCorrect,
  feedback,
  lang,
  showTranslations = true,
}) => {
  const { t } = useApp();
  const [simPicked, setSimPicked] = useState<number | null>(null);
  const effectiveLang: Language = showTranslations ? lang : 'en';

  const sim = feedback.similarPractice;
  const simCorrect = simPicked !== null && simPicked === sim.correctIndex;

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 text-xs ${
        isCorrect
          ? 'border-[#10B981]/40 bg-[#10B981]/10'
          : 'border-[#EF4444]/40 bg-[#EF4444]/5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 font-semibold text-sm">
          {isCorrect ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              <span className="text-[#10B981]">{t.lessonUx.correctAnswer}: {correctOptionText}</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4 text-[#EF4444]" />
              <span className="text-[#EF4444]">{t.lessonUx.youSelected}: {selectedOptionText}</span>
            </>
          )}
        </div>
        {!isCorrect && (
          <span className="font-mono font-semibold text-[#10B981]">
            {t.lessonUx.correctAnswer}: {correctOptionText}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {!isCorrect && (
          <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
            <div className="font-semibold text-[#EF4444]">{t.lessonUx.whyWrong}</div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{feedback.whyWrong[effectiveLang]}</p>
          </div>
        )}

        <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
          <div className="font-semibold text-[#7C3AED] dark:text-[#A78BFA] inline-flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5" />
            {t.lessonUx.ruleApplied}
          </div>
          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{feedback.ruleApplied[effectiveLang]}</p>
        </div>

        <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
          <div className="font-semibold text-[#10B981] inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t.lessonUx.whyCorrect}
          </div>
          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{feedback.whyCorrect[effectiveLang]}</p>
        </div>

        <div className="p-2.5 rounded-lg bg-white/80 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
          <div className="font-semibold text-[#22D3EE] inline-flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5" />
            {t.lessonUx.howToAvoid}
          </div>
          <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{feedback.howToAvoid[effectiveLang]}</p>
        </div>
      </div>

      {/* Similar Follow-up Practice Question */}
      <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-2">
        <div className="font-semibold text-[#A78BFA]">{t.lessonUx.trySimilarQuestion}</div>
        <div className="text-slate-600 dark:text-slate-300">{sim.prompt[effectiveLang]}</div>
        <div className="font-medium text-sm text-slate-900 dark:text-white">{sim.englishSentence}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {sim.options.map((opt, idx) => {
            const picked = simPicked === idx;
            const right = idx === sim.correctIndex;
            let cls = 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]';
            if (simPicked !== null && right) cls = 'border-[#10B981] bg-[#10B981]/15';
            else if (simPicked !== null && picked && !right) cls = 'border-[#EF4444] bg-[#EF4444]/15';
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setSimPicked(idx)}
                className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {simPicked !== null && (
          <p className={`font-medium ${simCorrect ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
            {sim.explanation[effectiveLang]}
          </p>
        )}
      </div>
    </div>
  );
};
