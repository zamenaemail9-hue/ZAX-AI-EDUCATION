import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Volume2 } from 'lucide-react';
import { Language, LessonExerciseItem } from '../types';
import { useApp } from '../store/AppContext';
import { SmartErrorCard } from './SmartErrorCard';

interface InteractiveExerciseCardProps {
  question: LessonExerciseItem;
  index: number;
  lang: Language;
  showTranslations: boolean;
  initialResult?: { isCorrect: boolean; selectedText: string };
  onEvaluate: (questionId: string, isCorrect: boolean, selectedText: string) => void;
  onSpeak?: (text: string) => void;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?]+$/g, '')
    .replace(/\s+/g, ' ');
}

export const InteractiveExerciseCard: React.FC<InteractiveExerciseCardProps> = ({
  question,
  index,
  lang,
  showTranslations,
  initialResult,
  onEvaluate,
  onSpeak,
}) => {
  const { t } = useApp();
  const type = question.exerciseType ?? 'mcq';
  const effectiveLang: Language = showTranslations ? lang : 'en';

  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [textInput, setTextInput] = useState('');
  const [builtTokens, setBuiltTokens] = useState<number[]>([]);
  const [matchSelections, setMatchSelections] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState<boolean>(Boolean(initialResult));
  const [isCorrect, setIsCorrect] = useState<boolean>(Boolean(initialResult?.isCorrect));
  const [submittedDisplay, setSubmittedDisplay] = useState<string>(initialResult?.selectedText ?? '');

  const expectedOptionText = useMemo(() => {
    if (type === 'mcq') return question.options[question.correctIndex] ?? '';
    if (type === 'fill' || type === 'translation' || type === 'sentence_build') {
      return question.acceptedAnswers?.[0] ?? question.options[question.correctIndex] ?? '';
    }
    if (type === 'matching' && question.matchingPairs) {
      return question.matchingPairs
        .map((p) => `${p.left} = ${typeof p.right === 'string' ? p.right : p.right[effectiveLang]}`)
        .join(' | ');
    }
    return question.options[question.correctIndex] ?? '';
  }, [type, question, effectiveLang]);

  const scrambledPool = useMemo(() => {
    if (question.scrambledWords && question.scrambledWords.length > 0) return question.scrambledWords;
    return expectedOptionText.split(' ').filter(Boolean);
  }, [question.scrambledWords, expectedOptionText]);

  const matchingRightChoices = useMemo(() => {
    if (!question.matchingPairs) return [];
    const labels = question.matchingPairs.map((p) =>
      typeof p.right === 'string' ? p.right : p.right[effectiveLang]
    );
    return [...labels].sort((a, b) => a.localeCompare(b));
  }, [question.matchingPairs, effectiveLang]);

  const handleMcqPick = (optIdx: number) => {
    setPickedIndex(optIdx);
    const ok = optIdx === question.correctIndex;
    const text = question.options[optIdx] ?? '';
    setChecked(true);
    setIsCorrect(ok);
    setSubmittedDisplay(text);
    onEvaluate(question.id, ok, text);
  };

  const handleTextCheck = () => {
    const val = textInput.trim();
    if (!val) return;
    const pool = question.acceptedAnswers?.length
      ? question.acceptedAnswers
      : [question.options[question.correctIndex] ?? ''];
    const ok = pool.some((acc) => normalizeAnswer(acc) === normalizeAnswer(val));
    setChecked(true);
    setIsCorrect(ok);
    setSubmittedDisplay(val);
    onEvaluate(question.id, ok, val);
  };

  const handleSentenceCheck = () => {
    const built = builtTokens.map((i) => scrambledPool[i]).join(' ').trim();
    if (!built) return;
    const pool = question.acceptedAnswers?.length
      ? question.acceptedAnswers
      : [expectedOptionText];
    const ok = pool.some((acc) => normalizeAnswer(acc) === normalizeAnswer(built));
    setChecked(true);
    setIsCorrect(ok);
    setSubmittedDisplay(built);
    onEvaluate(question.id, ok, built);
  };

  const handleMatchingCheck = () => {
    if (!question.matchingPairs) return;
    const allMatched = question.matchingPairs.every((_, idx) => Boolean(matchSelections[idx]));
    if (!allMatched) return;
    const ok = question.matchingPairs.every((pair, idx) => {
      const target = typeof pair.right === 'string' ? pair.right : pair.right[effectiveLang];
      return matchSelections[idx] === target;
    });
    const display = question.matchingPairs
      .map((pair, idx) => `${pair.left} → ${matchSelections[idx] ?? '?'}`)
      .join(' | ');
    setChecked(true);
    setIsCorrect(ok);
    setSubmittedDisplay(display);
    onEvaluate(question.id, ok, display);
  };

  const handleReset = () => {
    setPickedIndex(null);
    setTextInput('');
    setBuiltTokens([]);
    setMatchSelections({});
    setChecked(false);
    setIsCorrect(false);
    setSubmittedDisplay('');
  };

  const typeBadgeMap: Record<string, string> = {
    mcq: 'MCQ',
    fill: 'FILL IN BLANK',
    matching: 'WORD MATCH',
    sentence_build: 'SENTENCE BUILD',
    translation: 'TRANSLATION',
  };

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#A78BFA]">
        <span>
          #{index + 1} · {question.stage.toUpperCase()} · {typeBadgeMap[type] ?? 'DRILL'}
        </span>
        <div className="flex items-center gap-2">
          {onSpeak && question.englishSentence && (
            <button
              type="button"
              onClick={() => onSpeak(question.englishSentence)}
              className="p-1 rounded-md border border-slate-300 dark:border-white/15 hover:border-[#22D3EE]"
              title={t.vocabUx.listenAudio}
            >
              <Volume2 className="w-3.5 h-3.5 text-[#22D3EE]" />
            </button>
          )}
          {checked && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-white"
            >
              <RotateCcw className="w-3 h-3" />
              {t.common.reset}
            </button>
          )}
        </div>
      </div>

      <div className="text-xs text-slate-600 dark:text-slate-300">{question.prompt[effectiveLang]}</div>

      {question.sourceTranslationPrompt && (
        <div className="p-3 rounded-lg bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-sm font-medium text-slate-900 dark:text-white">
          {question.sourceTranslationPrompt[effectiveLang]}
        </div>
      )}

      {question.englishSentence && type !== 'translation' && (
        <div className="font-medium text-sm sm:text-base text-slate-900 dark:text-white">
          {question.englishSentence}
        </div>
      )}

      {/* 1. Multiple Choice */}
      {type === 'mcq' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.options.map((opt, optIdx) => {
            const selected = pickedIndex === optIdx;
            const right = optIdx === question.correctIndex;
            let cls = 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]';
            if (checked && right) cls = 'border-[#10B981] bg-[#10B981]/15';
            else if (checked && selected && !right) cls = 'border-[#EF4444] bg-[#EF4444]/15';
            else if (selected) cls = 'border-[#7C3AED] bg-[#7C3AED]/15';

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleMcqPick(optIdx)}
                className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* 2 & 5. Fill-in-the-blank & Sentence Translation */}
      {(type === 'fill' || type === 'translation') && (
        <div className="space-y-2.5">
          {question.options.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {question.options.map((hint) => (
                <button
                  key={hint}
                  type="button"
                  onClick={() => setTextInput((prev) => (type === 'fill' ? hint : `${prev} ${hint}`.trim()))}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] text-xs hover:border-[#7C3AED]"
                >
                  {hint}
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleTextCheck();
                }
              }}
              placeholder={type === 'fill' ? t.lessonUx.fillBlankPlaceholder : t.lessonUx.translatePlaceholder}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] text-sm"
            />
            <button
              type="button"
              onClick={handleTextCheck}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
            >
              <Check className="w-3.5 h-3.5" />
              {t.lessonUx.checkAnswer}
            </button>
          </div>
        </div>
      )}

      {/* 3. Sentence Building */}
      {type === 'sentence_build' && (
        <div className="space-y-3">
          <div className="text-xs text-slate-500">{t.lessonUx.buildSentenceHint}</div>
          <div className="min-h-[44px] p-2.5 rounded-xl border border-dashed border-[#7C3AED]/40 bg-white dark:bg-[#171724] flex flex-wrap gap-1.5 items-center">
            {builtTokens.length === 0 ? (
              <span className="text-xs text-slate-400">...</span>
            ) : (
              builtTokens.map((tokenIdx, orderIdx) => (
                <button
                  key={`${tokenIdx}-${orderIdx}`}
                  type="button"
                  onClick={() => setBuiltTokens((prev) => prev.filter((_, idx) => idx !== orderIdx))}
                  className="px-2.5 py-1 rounded-lg bg-[#7C3AED] text-white text-xs font-medium"
                >
                  {scrambledPool[tokenIdx]}
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {scrambledPool.map((word, tokenIdx) => {
              const used = builtTokens.includes(tokenIdx);
              return (
                <button
                  key={`${word}-${tokenIdx}`}
                  type="button"
                  disabled={used}
                  onClick={() => setBuiltTokens((prev) => [...prev, tokenIdx])}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    used
                      ? 'opacity-30 border-slate-300 dark:border-white/10'
                      : 'border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] hover:border-[#22D3EE]'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSentenceCheck}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white"
            >
              <Check className="w-3.5 h-3.5" />
              {t.lessonUx.checkAnswer}
            </button>
            {builtTokens.length > 0 && (
              <button
                type="button"
                onClick={() => setBuiltTokens([])}
                className="px-3 py-2 rounded-xl text-xs border border-slate-300 dark:border-white/15"
              >
                {t.common.cancel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4. Word Matching */}
      {type === 'matching' && question.matchingPairs && (
        <div className="space-y-3">
          <div className="text-xs text-slate-500">{t.lessonUx.matchPairsHint}</div>
          <div className="space-y-2">
            {question.matchingPairs.map((pair, idx) => (
              <div key={pair.left} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                <div className="px-3 py-2 rounded-lg bg-white dark:bg-[#171724] border border-slate-200 dark:border-white/10 text-xs font-semibold">
                  {pair.left}
                </div>
                <select
                  value={matchSelections[idx] ?? ''}
                  onChange={(e) =>
                    setMatchSelections((prev) => ({ ...prev, [idx]: e.target.value }))
                  }
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] text-xs"
                >
                  <option value="">— Select —</option>
                  {matchingRightChoices.map((choice) => (
                    <option key={choice} value={choice}>
                      {choice}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleMatchingCheck}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white"
          >
            <Check className="w-3.5 h-3.5" />
            {t.lessonUx.checkAnswer}
          </button>
        </div>
      )}

      {checked && (
        <SmartErrorCard
          selectedOptionText={submittedDisplay || '—'}
          correctOptionText={expectedOptionText}
          isCorrect={isCorrect}
          feedback={question.feedback}
          lang={lang}
          showTranslations={showTranslations}
        />
      )}
    </div>
  );
};
