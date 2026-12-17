import React, { useMemo, useState } from 'react';
import { BookOpen, Bookmark, ChevronDown, ChevronUp, RotateCw, Volume2 } from 'lucide-react';
import { GRAMMAR_QUESTIONS, GRAMMAR_TOPIC_GUIDES, VOCABULARY_CARDS } from '../data/teachersAndCourses';
import { useApp } from '../store/AppContext';
import { GrammarQuestion, GrammarTopicName } from '../types';
import { AppShell } from '../components/Layout';
import { SmartErrorCard } from '../components/SmartErrorCard';

export const GrammarPage: React.FC = () => {
  const { state, language, t, recordGrammarAnswer } = useApp();
  const [selectedTopic, setSelectedTopic] = useState<'All' | GrammarQuestion['topic']>('All');
  const [guideTopic, setGuideTopic] = useState<GrammarTopicName>('Tenses');
  const [guideExpanded, setGuideExpanded] = useState(true);

  const topics: ('All' | GrammarQuestion['topic'])[] = [
    'All',
    'Tenses',
    'Articles',
    'Prepositions',
    'Modal Verbs',
    'Conditionals',
    'Passive Voice',
    'Reported Speech',
    'Relative Clauses',
  ];

  const activeGuideTopic: GrammarTopicName = selectedTopic === 'All' ? guideTopic : selectedTopic;
  const activeGuide = GRAMMAR_TOPIC_GUIDES.find((g) => g.topic === activeGuideTopic) ?? GRAMMAR_TOPIC_GUIDES[0];

  const filtered = GRAMMAR_QUESTIONS.filter(
    (q) => selectedTopic === 'All' || q.topic === selectedTopic
  );

  const totalAnswered = Object.keys(state.grammarAttempts).length;
  const totalCorrect = Object.values(state.grammarAttempts).filter((a) => a.correct).length;

  const uiText = {
    headerTitle:
      language === 'uz'
        ? "Tizimli grammatika tizimi (8 ta mavzu va 30 ta savol)"
        : language === 'ru'
        ? 'Системный тренажёр грамматики (8 тем и 30 вопросов)'
        : 'Structured Grammar Engine (8 Guides & 30 Questions)',
    headerSub:
      language === 'uz'
        ? "Har bir savoldan oldin to'liq qoidalarni o'qing, xato qilganda esa aqlli tushuntirish va o'xshash mashq oling."
        : language === 'ru'
        ? 'Изучите правила перед практикой и получайте умный разбор каждой ошибки с похожим вопросом.'
        : 'Study the 10-point multilingual grammar guide first, then practice with Smart Error Coaching.',
    guideBadge:
      language === 'uz'
        ? "10 qismli grammatika qo'llanmasi"
        : language === 'ru'
        ? '10-пунктный справочник по грамматике'
        : '10-Point Grammar Reference Guide',
    meaning: language === 'uz' ? "Ma'nosi" : language === 'ru' ? 'Значение' : 'Meaning',
    whenUsed: language === 'uz' ? 'Qachon ishlatiladi' : language === 'ru' ? 'Когда используется' : 'When to use',
    whyUsed: language === 'uz' ? 'Nima uchun ishlatiladi' : language === 'ru' ? 'Зачем используется' : 'Why it is used',
    formulas: language === 'uz' ? 'Gap tuzilishi formulalari' : language === 'ru' ? 'Формулы построения' : 'Sentence Formulas',
    exceptions: language === 'uz' ? 'Istisnolar' : language === 'ru' ? 'Исключения' : 'Exceptions',
    differences: language === 'uz' ? 'Farqlar va solishtirish' : language === 'ru' ? 'Отличия и нюансы' : 'Key Contrasts',
    accuracy: language === 'uz' ? "Aniqlik" : language === 'ru' ? 'Точность' : 'Accuracy',
  };

  return (
    <AppShell title={t.nav.grammar}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl">{uiText.headerTitle}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{uiText.headerSub}</p>
          </div>
          <div className="font-mono tabular-nums text-sm font-semibold text-[#10B981]">
            {uiText.accuracy}: {totalCorrect} / {totalAnswered}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => {
                setSelectedTopic(topic);
                if (topic !== 'All') setGuideTopic(topic);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedTopic === topic
                  ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                  : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        {/* 10-Point Multilingual Grammar Reference Guide */}
        {activeGuide && (
          <div className="rounded-2xl border border-[#7C3AED]/30 bg-white dark:bg-[#171724] overflow-hidden">
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 bg-[#7C3AED]/5">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[#A78BFA]" />
                <div>
                  <div className="text-[11px] font-mono text-[#A78BFA]">
                    {uiText.guideBadge} · {activeGuide.cefr}
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg">
                    {activeGuide.title[language]}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selectedTopic === 'All' && (
                  <select
                    value={guideTopic}
                    onChange={(e) => setGuideTopic(e.target.value as GrammarTopicName)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#101019] text-xs"
                    aria-label="Select grammar topic guide"
                  >
                    {GRAMMAR_TOPIC_GUIDES.map((g) => (
                      <option key={g.topic} value={g.topic}>
                        {g.topic} ({g.cefr})
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setGuideExpanded((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium"
                >
                  {guideExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {guideExpanded
                    ? language === 'uz'
                      ? 'Yopish'
                      : language === 'ru'
                      ? 'Свернуть'
                      : 'Collapse'
                    : language === 'uz'
                    ? "Qoidani ochish"
                    : language === 'ru'
                    ? 'Открыть правило'
                    : 'Expand Guide'}
                </button>
              </div>
            </div>

            {guideExpanded && (
              <div className="p-5 space-y-5 text-xs sm:text-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                    <div className="text-xs font-semibold text-[#A78BFA]">1. {uiText.meaning}</div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeGuide.meaning[language]}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                    <div className="text-xs font-semibold text-[#22D3EE]">2. {uiText.whenUsed}</div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeGuide.whenUsed[language]}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                    <div className="text-xs font-semibold text-[#10B981]">3. {uiText.whyUsed}</div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeGuide.whyUsed[language]}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-3">
                  <div className="text-xs font-semibold text-[#A78BFA]">4–6. {uiText.formulas}</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 font-mono text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#171724] border border-[#10B981]/30">
                      <span className="text-[#10B981] block mb-0.5">+ Positive</span>
                      {activeGuide.positiveStructure}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#171724] border border-[#EF4444]/30">
                      <span className="text-[#EF4444] block mb-0.5">− Negative</span>
                      {activeGuide.negativeStructure}
                    </div>
                    <div className="p-2.5 rounded-lg bg-white dark:bg-[#171724] border border-[#22D3EE]/30">
                      <span className="text-[#22D3EE] block mb-0.5">? Question</span>
                      {activeGuide.questionStructure}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{activeGuide.structureNotes[language]}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                    <div className="text-xs font-semibold text-[#F59E0B]">7. {uiText.exceptions}</div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{activeGuide.exceptions[language]}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                    <div className="text-xs font-semibold text-[#A78BFA]">8. {uiText.differences}</div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{activeGuide.differences[language]}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500">9. {t.lessonUx.examples}</div>
                    {activeGuide.examples.map((ex) => (
                      <div key={ex.id} className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                        <div className="font-medium text-xs sm:text-sm text-slate-900 dark:text-white">{ex.english}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">{ex.translations[language]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500">10. {t.lessonUx.commonMistakes}</div>
                    {activeGuide.mistakes.map((m, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                        <div className="text-xs text-[#EF4444] line-through">{m.wrong}</div>
                        <div className="text-xs text-[#10B981] font-medium">✓ {m.correct}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">{m.explanation[language]}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          {filtered.map((q, idx) => {
            const attempt = state.grammarAttempts[q.id];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {q.topic} · {q.cefr} ({q.level})
                  </span>
                  <span className="font-mono">#{idx + 1}</span>
                </div>
                <div className="text-xs text-[#A78BFA] font-medium">{q.localizedInstruction[language]}</div>
                <div className="text-sm sm:text-base font-medium">{q.prompt}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = attempt?.selectedIndex === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls = 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]';
                    if (attempt && isRight) cls = 'border-[#10B981] bg-[#10B981]/10';
                    else if (attempt && isPicked && !isRight) cls = 'border-[#EF4444] bg-[#EF4444]/10';

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => recordGrammarAnswer(q.id, optIdx, optIdx === q.correctIndex)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {attempt && (
                  <SmartErrorCard
                    selectedOptionText={q.options[attempt.selectedIndex] ?? ''}
                    correctOptionText={q.options[q.correctIndex] ?? ''}
                    isCorrect={attempt.correct}
                    feedback={q.feedback}
                    lang={language}
                    showTranslations
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};

export const VocabularyPage: React.FC = () => {
  const { state, language, t, setSpeechRate, reviewVocabCard, toggleSaveVocabCard } = useApp();
  const [mode, setMode] = useState<'flashcards' | 'quiz' | 'saved'>('flashcards');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const speechRates = [0.7, 0.85, 1, 1.15] as const;

  const speakWord = (text: string) => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = state.speechRate;
    window.speechSynthesis.speak(utter);
  };

  const savedCount = useMemo(
    () => VOCABULARY_CARDS.filter((c) => state.vocabReviews[c.id]?.saved).length,
    [state.vocabReviews]
  );

  const visibleCards = useMemo(() => {
    if (mode === 'saved') {
      return VOCABULARY_CARDS.filter((c) => state.vocabReviews[c.id]?.saved);
    }
    return VOCABULARY_CARDS;
  }, [mode, state.vocabReviews]);

  const currentCard = visibleCards.length > 0 ? visibleCards[cardIdx % visibleCards.length] : null;
  const record = currentCard ? state.vocabReviews[currentCard.id] : undefined;

  const quizOptions = useMemo(() => {
    if (!currentCard) return [];
    const curIndex = VOCABULARY_CARDS.findIndex((c) => c.id === currentCard.id);
    const total = VOCABULARY_CARDS.length;
    const distractors = [
      VOCABULARY_CARDS[(curIndex + 5) % total],
      VOCABULARY_CARDS[(curIndex + 11) % total],
      VOCABULARY_CARDS[(curIndex + 19) % total],
    ].filter((c) => c.id !== currentCard.id);
    return [currentCard, ...distractors].sort((a, b) => a.word.localeCompare(b.word));
  }, [currentCard]);

  const handleRate = (rating: 'again' | 'good' | 'easy') => {
    if (!currentCard || visibleCards.length === 0) return;
    reviewVocabCard(currentCard.id, rating);
    setFlipped(false);
    setCardIdx((i) => (i + 1) % visibleCards.length);
  };

  const labels = {
    cardsTab:
      language === 'uz'
        ? "Takrorlash kartochkalari (30)"
        : language === 'ru'
        ? 'Карточки интервального повторения (30)'
        : 'Spaced Repetition Cards (30)',
    quizTab: language === 'uz' ? "So'z testi" : language === 'ru' ? 'Тест по словам' : 'Word Quiz',
    savedTab:
      language === 'uz'
        ? `Saqlangan so'zlar (${savedCount})`
        : language === 'ru'
        ? `Сохранённые (${savedCount})`
        : `Saved Words (${savedCount})`,
    reveal:
      language === 'uz'
        ? "Ma'no, tarjima va misollarni ko'rish"
        : language === 'ru'
        ? 'Показать значение, переводы и примеры'
        : 'Reveal Meaning, Usage & Translations',
    reviewed: language === 'uz' ? "Ko'rilgan" : language === 'ru' ? 'Повторено' : 'Reviewed',
  };

  return (
    <AppShell title={t.nav.vocabulary}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#171724] border border-slate-200 dark:border-white/10">
            {[
              { id: 'flashcards', label: labels.cardsTab },
              { id: 'quiz', label: labels.quizTab },
              { id: 'saved', label: labels.savedTab },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id as 'flashcards' | 'quiz' | 'saved');
                  setCardIdx(0);
                  setFlipped(false);
                  setQuizAnswer(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  mode === tab.id ? 'bg-[#7C3AED] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {labels.reviewed}: {Object.keys(state.vocabReviews).length} / {VOCABULARY_CARDS.length}
          </div>
        </div>

        {ttsSupported && (
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t.lessonUx.syntheticSpeechNote}</span>
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] p-0.5">
              <span className="px-2 text-slate-500">{t.lessonUx.speechSpeed}:</span>
              {speechRates.map((rate) => (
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
        )}

        {!currentCard ? (
          <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-8 text-center space-y-3">
            <Bookmark className="w-7 h-7 text-[#A78BFA] mx-auto" />
            <h2 className="font-display font-bold text-lg">{t.common.emptyTitle}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {language === 'uz'
                ? "Shaxsiy takrorlash ro'yxatini tuzish uchun istalgan kartochkada Saqlash tugmasini bosing."
                : language === 'ru'
                ? 'Нажмите «Сохранить» на любой карточке, чтобы собрать личный набор для повторения.'
                : 'Click the Save button on any flashcard to build your personal revision deck.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setMode('flashcards');
                setCardIdx(0);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white"
            >
              {labels.cardsTab}
            </button>
          </div>
        ) : mode === 'quiz' ? (
          <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-5">
            <div className="text-xs text-slate-500">
              {labels.quizTab} · {currentCard.cefr} · {currentCard.partOfSpeech}
            </div>
            <h3 className="font-display font-bold text-xl">{currentCard.definition[language]}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              UZ: {currentCard.uzbek} · RU: {currentCard.russian}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quizOptions.map((opt) => {
                const picked = quizAnswer === opt.id;
                const correct = opt.id === currentCard.id;
                let cls = 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]';
                if (quizAnswer && correct) cls = 'border-[#10B981] bg-[#10B981]/15';
                else if (quizAnswer && picked && !correct) cls = 'border-[#EF4444] bg-[#EF4444]/15';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setQuizAnswer(opt.id);
                      if (opt.id === currentCard.id) reviewVocabCard(currentCard.id, 'good');
                    }}
                    className={`px-4 py-3 rounded-xl border text-sm font-medium text-left ${cls}`}
                  >
                    {opt.word}
                  </button>
                );
              })}
            </div>
            {quizAnswer && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <p className={`text-xs font-medium ${quizAnswer === currentCard.id ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                    {quizAnswer === currentCard.id
                      ? `${t.lessonUx.correctAnswer}: "${currentCard.word}"`
                      : `${t.lessonUx.correctAnswer}: "${currentCard.word}"`}
                  </p>
                  {ttsSupported && (
                    <button
                      type="button"
                      onClick={() => speakWord(currentCard.word)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-300 dark:border-white/15 text-[11px]"
                    >
                      <Volume2 className="w-3 h-3" />
                      {t.vocabUx.listenAudio}
                    </button>
                  )}
                </div>
                <p className="text-xs italic text-slate-600 dark:text-slate-300">“{currentCard.example}”</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{currentCard.exampleTranslations[language]}</p>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setQuizAnswer(null);
                setCardIdx((i) => (i + 1) % visibleCards.length);
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white"
            >
              {t.common.next} →
            </button>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {currentCard.cefr} · {currentCard.partOfSpeech} · {currentCard.topic}
                </span>
                <button
                  type="button"
                  onClick={() => toggleSaveVocabCard(currentCard.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                    record?.saved ? 'border-[#F59E0B] text-[#F59E0B]' : 'border-slate-300 dark:border-white/15'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {record?.saved ? t.lessonUx.savedLesson : t.common.save}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="font-display font-bold text-3xl">{currentCard.word}</h2>
                  <div className="font-mono text-sm text-[#A78BFA]">{currentCard.phonetic}</div>
                </div>
                {ttsSupported && (
                  <button
                    type="button"
                    onClick={() => speakWord(currentCard.word)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-medium hover:border-[#22D3EE]"
                  >
                    <Volume2 className="w-4 h-4 text-[#22D3EE]" />
                    {t.vocabUx.listenAudio}
                  </button>
                )}
              </div>

              {flipped ? (
                <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-white/10">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {currentCard.definition[language]}
                  </p>
                  {language !== 'en' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">EN: {currentCard.definition.en}</p>
                  )}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1">
                    <p className="text-sm italic text-slate-800 dark:text-slate-200">“{currentCard.example}”</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {currentCard.exampleTranslations[language]}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                      <div className="text-slate-500">Uzbek Latin</div>
                      <div className="font-medium mt-0.5">{currentCard.uzbek}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                      <div className="text-slate-500">Russian</div>
                      <div className="font-medium mt-0.5">{currentCard.russian}</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 text-xs space-y-1">
                    <div className="text-[#A78BFA] font-semibold">{t.vocabUx.commonUsage}</div>
                    <div className="text-slate-700 dark:text-slate-200">{currentCard.commonUsage[language]}</div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                      <span className="text-[#10B981] font-semibold">{t.vocabUx.synonyms}: </span>
                      <span>{currentCard.synonyms.join(', ')}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                      <span className="text-[#EF4444] font-semibold">{t.vocabUx.antonyms}: </span>
                      <span>{currentCard.antonyms.join(', ')}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/5"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {labels.reveal}
                </button>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 font-mono">
                  {(cardIdx % visibleCards.length) + 1}/{visibleCards.length} · Mastery: {record?.mastery ?? 'new'}
                  {record?.nextReviewAt ? ` · Next: ${record.nextReviewAt}` : ''}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#EF4444]/15 text-[#EF4444] hover:bg-[#EF4444]/25"
                  >
                    Again (1d)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#7C3AED] text-white"
                  >
                    Good
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#10B981] text-slate-950"
                  >
                    Easy
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
