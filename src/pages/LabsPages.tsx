import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Headphones,
  Highlighter,
  Mic,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  LISTENING_SCRIPTS,
  READING_PASSAGES,
  SPEAKING_TOPICS,
  WRITING_TOPICS,
} from '../data/labsAndExams';
import { useApp } from '../store/AppContext';
import { AppShell } from '../components/Layout';

const DisabledLabNotice: React.FC<{ title: string; labName: string }> = ({ title, labName }) => (
  <AppShell title={title}>
    <div className="max-w-xl mx-auto rounded-2xl border border-amber-500/30 bg-white dark:bg-[#171724] p-6 space-y-3">
      <h2 className="font-display font-bold text-lg">{labName} Disabled</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        This lab is currently disabled in ZAX AI OFFICE demo feature flags. Enable it again from the admin console to continue practicing.
      </p>
      <Link to="/admin" className="inline-block px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white">
        Open ZAX AI OFFICE →
      </Link>
    </div>
  </AppShell>
);

export const SpeakingLabPage: React.FC = () => {
  const { state, language, t, recordSpeakingSession } = useApp();
  const [selectedId, setSelectedId] = useState(SPEAKING_TOPICS[0].id);
  const topic = SPEAKING_TOPICS.find((sp) => sp.id === selectedId) ?? SPEAKING_TOPICS[0];

  const [phase, setPhase] = useState<'idle' | 'prep' | 'speak' | 'done'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(topic.prepSeconds);
  const [practicedSeconds, setPracticedSeconds] = useState(0);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState('');
  const [sessionNotice, setSessionNotice] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    audioUrlRef.current = audioUrl;
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    setPhase('idle');
    setSecondsLeft(topic.prepSeconds);
    setPracticedSeconds(0);
    setCheckedItems([]);
    setSessionNotice('');
  }, [topic]);

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'speak') return;
    const id = window.setInterval(() => {
      if (phase === 'speak') {
        setPracticedSeconds((s) => s + 1);
      }
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (phase === 'prep') {
            setPhase('speak');
            return topic.speakSeconds;
          }
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, topic.speakSeconds]);

  const startRecording = async () => {
    setMicError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Audio recording API is unavailable in this browser. You can still practice with the timers and self-checklist.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        stream.getTracks().forEach((track) => track.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone permission unavailable or blocked in this preview browser. You can still practice with the timers and self-checklist.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSaveSession = () => {
    const loggedSeconds = practicedSeconds > 0 ? practicedSeconds : topic.speakSeconds;
    recordSpeakingSession(topic.id, topic.title, loggedSeconds, checkedItems.length);
    setPhase('done');
    setSessionNotice(`Speaking session logged locally (${loggedSeconds}s, ${checkedItems.length} checklist items).`);
  };

  if (!state.adminConfig.featureFlags.speakingLab) {
    return <DisabledLabNotice title={t.nav.speaking} labName="Speaking Lab" />;
  }

  return (
    <AppShell title={t.nav.speaking}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#101019] p-4 text-xs text-slate-600 dark:text-slate-300">
          Local Speaking Lab: recordings remain strictly in browser memory for your own playback and are never uploaded. Real-time AI voice conversations and pronunciation scoring are disabled until an approved voice service is configured.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 space-y-2">
            {SPEAKING_TOPICS.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSelectedId(sp.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                  sp.id === selectedId
                    ? 'border-[#7C3AED] bg-[#7C3AED]/10'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
                }`}
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {sp.part} · {sp.category}
                </div>
                <div className="text-sm font-semibold mt-0.5">{sp.title}</div>
              </button>
            ))}
          </aside>

          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[#22D3EE] font-medium">
                    {topic.part} · {topic.category}
                  </div>
                  <h2 className="font-display font-bold text-xl mt-1">{topic.title}</h2>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-[#101019] text-white font-mono text-sm">
                  {phase === 'idle' ? `Prep ${topic.prepSeconds}s / Speak ${topic.speakSeconds}s` : `${phase.toUpperCase()} · ${secondsLeft}s`}
                </div>
              </div>

              <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">{topic.prompt}</p>

              <div className="p-3 rounded-xl bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-xs text-slate-700 dark:text-slate-200">
                {topic.localizedGuidance[language]}
              </div>

              {topic.cuePoints && (
                <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {topic.cuePoints.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPhase('prep');
                    setSecondsLeft(topic.prepSeconds);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white"
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Prep Timer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase('speak');
                    setSecondsLeft(topic.speakSeconds);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
                >
                  Skip to Speak Timer
                </button>

                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#22D3EE] text-slate-950"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Record Local Audio
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#EF4444] text-white"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Stop Recording
                  </button>
                )}
              </div>

              {micError && <p className="text-xs text-[#F59E0B]">{micError}</p>}

              {audioUrl && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2">
                  <div className="text-xs font-medium text-slate-500">Local Playback (Browser Memory Only)</div>
                  <audio controls src={audioUrl} className="w-full" />
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                <div className="text-sm font-semibold">Self-Assessment Checklist</div>
                <div className="space-y-2">
                  {topic.checklist[language].map((item) => (
                    <label key={item} className="flex items-center gap-2.5 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedItems.includes(item)}
                        onChange={() =>
                          setCheckedItems((prev) =>
                            prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
                          )
                        }
                        className="accent-[#7C3AED]"
                      />
                      <span>{item}</span>
                    </label>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveSession}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#10B981] text-slate-950"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Log Speaking Session (+45 XP)
                  </button>
                  {phase !== 'idle' && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhase('idle');
                        setSecondsLeft(topic.prepSeconds);
                        setPracticedSeconds(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Timer
                    </button>
                  )}
                </div>
                {sessionNotice && <p className="text-xs text-[#10B981]">{sessionNotice}</p>}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-4 text-xs text-slate-500 dark:text-slate-400">
              Completed Speaking Sessions: <span className="font-mono font-semibold">{state.speakingSessions.length}</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const WritingLabPage: React.FC = () => {
  const { state, language, t, saveWritingSubmission } = useApp();
  const [selectedId, setSelectedId] = useState(WRITING_TOPICS[0].id);
  const topic = WRITING_TOPICS.find((w) => w.id === selectedId) ?? WRITING_TOPICS[0];

  const [text, setText] = useState('');
  const [checkedCriteria, setCheckedCriteria] = useState<string[]>([]);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    const existing = state.writingSubmissions.find((s) => s.topicId === topic.id);
    setText(existing?.text ?? '');
    setCheckedCriteria(existing?.checkedCriteria ?? []);
    setSecondsElapsed(0);
    setTimerRunning(false);
    setSavedNotice('');
  }, [topic.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  // Debounced autosave to localStorage
  useEffect(() => {
    if (!text.trim()) return;
    const handle = window.setTimeout(() => {
      saveWritingSubmission(
        {
          id: `wr-sub-${topic.id}`,
          topicId: topic.id,
          topicTitle: topic.title,
          taskType: topic.taskType,
          text,
          wordCount,
          checkedCriteria,
          updatedAt: new Date().toISOString(),
        },
        0
      );
      setSavedNotice('Draft autosaved locally');
    }, 1000);
    return () => window.clearTimeout(handle);
  }, [text, checkedCriteria, topic.id]);

  const handleManualSave = () => {
    saveWritingSubmission(
      {
        id: `wr-sub-${topic.id}`,
        topicId: topic.id,
        topicTitle: topic.title,
        taskType: topic.taskType,
        text,
        wordCount,
        checkedCriteria,
        updatedAt: new Date().toISOString(),
      },
      Math.max(5, Math.round(secondsElapsed / 60))
    );
    setSavedNotice('Submission saved (+60 XP when >= 40 words)');
  };

  if (!state.adminConfig.featureFlags.writingLab) {
    return <DisabledLabNotice title={t.nav.writing} labName="Writing Lab" />;
  }

  return (
    <AppShell title={t.nav.writing}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          AI Writing evaluation is disabled in this local frontend prototype (no fake band scores are generated). Your drafts are saved safely in your browser, and your original text is never modified automatically.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-4 space-y-2">
            {WRITING_TOPICS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                  item.id === selectedId
                    ? 'border-[#7C3AED] bg-[#7C3AED]/10'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
                }`}
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {item.taskType} · min {item.minWords}w
                </div>
                <div className="text-sm font-semibold mt-0.5">{item.title}</div>
              </button>
            ))}
          </aside>

          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[#A78BFA] font-medium">
                    {topic.taskType} · Recommended {topic.recommendedMinutes}m
                  </div>
                  <h2 className="font-display font-bold text-xl mt-0.5">{topic.title}</h2>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span>{Math.floor(secondsElapsed / 60)}m {secondsElapsed % 60}s</span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15"
                  >
                    {timerRunning ? 'Pause' : 'Start Timer'}
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10">
                {topic.prompt}
              </p>

              <div className="p-3 rounded-xl bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-xs text-slate-700 dark:text-slate-200">
                {topic.localizedGuidance[language]}
              </div>

              <textarea
                rows={12}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your response here..."
                className="w-full p-4 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm leading-relaxed focus:outline-none focus:border-[#7C3AED]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="font-mono tabular-nums">
                  Words: <span className={wordCount >= topic.minWords ? 'text-[#10B981] font-semibold' : 'text-[#F59E0B] font-semibold'}>{wordCount}</span> / {topic.minWords} minimum
                </div>
                {savedNotice && <span className="text-[#10B981]">{savedNotice}</span>}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Self-Review Checklist</div>
                {topic.checklist[language].map((crit) => (
                  <label key={crit} className="flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checkedCriteria.includes(crit)}
                      onChange={() =>
                        setCheckedCriteria((prev) =>
                          prev.includes(crit) ? prev.filter((c) => c !== crit) : [...prev, crit]
                        )
                      }
                      className="accent-[#7C3AED]"
                    />
                    <span>{crit}</span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={handleManualSave}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
              >
                <PenTool className="w-3.5 h-3.5" />
                Save Writing Draft
              </button>
            </div>

            {state.writingSubmissions.length > 0 && (
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-3">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Saved Local Drafts ({state.writingSubmissions.length})
                </div>
                <div className="divide-y divide-slate-200 dark:divide-white/10">
                  {state.writingSubmissions.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedId(sub.topicId)}
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-xs hover:text-[#7C3AED] dark:hover:text-[#A78BFA]"
                    >
                      <span className="font-medium truncate">{sub.topicTitle}</span>
                      <span className="font-mono text-slate-500 shrink-0">{sub.wordCount}w</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const ReadingLabPage: React.FC = () => {
  const { state, language, t, recordReadingCompletion } = useApp();
  const [passageId, setPassageId] = useState(READING_PASSAGES[0].id);
  const passage = READING_PASSAGES.find((p) => p.id === passageId) ?? READING_PASSAGES[0];
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [highlightedIdx, setHighlightedIdx] = useState<number[]>([]);
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('passage');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!state.adminConfig.featureFlags.readingLab) {
    return <DisabledLabNotice title={t.nav.reading} labName="Reading Lab" />;
  }

  const selectPassage = (id: string) => {
    setPassageId(id);
    setAnswers({});
    setSubmitted(false);
    setHighlightedIdx([]);
  };

  const handleGrade = () => {
    let correct = 0;
    passage.questions.forEach((q) => {
      if ((answers[q.id] ?? '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
        correct += 1;
      }
    });
    setSubmitted(true);
    recordReadingCompletion(passage.id, correct, passage.questions.length, passage.estimatedMinutes);
  };

  const textCls = fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg' : 'text-base';

  return (
    <AppShell title={t.nav.reading}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {READING_PASSAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPassage(p.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                  p.id === passageId ? 'border-[#7C3AED] bg-[#7C3AED] text-white' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
                }`}
              >
                {p.level} · {p.title}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {(['sm', 'base', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono border ${
                  fontSize === sz ? 'border-[#7C3AED] text-[#A78BFA]' : 'border-slate-300 dark:border-white/15'
                }`}
              >
                A{sz === 'sm' ? '-' : sz === 'lg' ? '+' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="lg:hidden grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-[#171724] border border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={() => setMobileTab('passage')}
            className={`py-2 rounded-lg text-xs font-medium ${mobileTab === 'passage' ? 'bg-[#7C3AED] text-white' : ''}`}
          >
            Passage
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('questions')}
            className={`py-2 rounded-lg text-xs font-medium ${mobileTab === 'questions' ? 'bg-[#7C3AED] text-white' : ''}`}
          >
            Questions ({passage.questions.length})
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4 ${mobileTab === 'questions' ? 'hidden lg:block' : ''}`}>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{passage.topic[language]} · {passage.level} · {passage.estimatedMinutes}m</span>
              <span className="inline-flex items-center gap-1">
                <Highlighter className="w-3.5 h-3.5" />
                Click paragraph to highlight
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-xs text-slate-700 dark:text-slate-200">
              {passage.instructions[language]}
            </div>
            <h2 className="font-display font-bold text-xl">{passage.title}</h2>
            <div className={`space-y-4 leading-relaxed ${textCls}`}>
              {passage.paragraphs.map((para, idx) => (
                <p
                  key={para.slice(0, 24)}
                  onClick={() =>
                    setHighlightedIdx((prev) =>
                      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
                    )
                  }
                  className={`p-2 rounded-lg cursor-pointer transition-colors ${
                    highlightedIdx.includes(idx)
                      ? 'bg-[#7C3AED]/15 text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {para}
                </p>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Vocabulary Glossary</div>
              {passage.glossary.map((g) => (
                <div key={g.term} className="text-xs text-slate-600 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white">{g.term}:</strong> {g.definition[language]}
                </div>
              ))}
            </div>
          </div>

          <div className={`lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-5 ${mobileTab === 'passage' ? 'hidden lg:block' : ''}`}>
            <h3 className="font-display font-semibold text-lg">Comprehension Questions</h3>
            {passage.questions.map((q, idx) => {
              const isCorrect =
                submitted && (answers[q.id] ?? '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
              return (
                <div key={q.id} className="space-y-2 pb-4 border-b border-slate-200 dark:border-white/10 last:border-0">
                  <div className="text-xs font-mono text-slate-500">Q{idx + 1} · {q.type.toUpperCase()}</div>
                  <div className="text-sm font-medium">{q.prompt}</div>
                  {q.options ? (
                    <div className="space-y-1.5">
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs ${
                            answers[q.id] === opt
                              ? 'border-[#7C3AED] bg-[#7C3AED]/15'
                              : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={answers[q.id] ?? ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Type missing word..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs"
                    />
                  )}
                  {submitted && (
                    <div className={`text-xs ${isCorrect ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                      {isCorrect ? t.lessonUx.correctAnswer : `${t.lessonUx.correctAnswer}: ${q.correctAnswer}`} — {q.explanation[language]}
                    </div>
                  )}
                </div>
              );
            })}

            {submitted && (
              <div className="p-3 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 text-xs font-semibold text-[#10B981]">
                Score:{' '}
                {passage.questions.filter(
                  (q) => (answers[q.id] ?? '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()
                ).length}{' '}
                / {passage.questions.length}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleGrade}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
              >
                Check Answers (+50 XP)
              </button>
              {submitted && (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const ListeningLabPage: React.FC = () => {
  const { state, language, t, recordListeningCompletion } = useApp();
  const [scriptId, setScriptId] = useState(LISTENING_SCRIPTS[0].id);
  const script = LISTENING_SCRIPTS.find((s) => s.id === scriptId) ?? LISTENING_SCRIPTS[0];
  const [speed, setSpeed] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [ttsSupported]);

  if (!state.adminConfig.featureFlags.listeningLab) {
    return <DisabledLabNotice title={t.nav.listening} labName="Listening Lab" />;
  }

  const speakAtRate = (rateValue: number) => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    const combined = script.speakers.map((s) => `${s.speaker} says: ${s.line}`).join(' ');
    const utter = new SpeechSynthesisUtterance(combined);
    utter.lang = 'en-US';
    utter.rate = rateValue;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handlePlay = () => {
    speakAtRate(speed);
  };

  const handleStop = () => {
    if (ttsSupported) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    if (isSpeaking) {
      speakAtRate(nextSpeed);
    }
  };

  const handleSubmit = () => {
    let correct = 0;
    script.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    setSubmitted(true);
    recordListeningCompletion(script.id, correct, script.questions.length, 6);
  };

  return (
    <AppShell title={t.nav.listening}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#101019] p-4 text-xs text-slate-600 dark:text-slate-300">
          Synthetic Practice Audio Notice: Browser text-to-speech playback is provided as an optional synthetic study aid and is not an official IELTS studio recording.
        </div>

        <div className="flex flex-wrap gap-2">
          {LISTENING_SCRIPTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                handleStop();
                setScriptId(s.id);
                setAnswers({});
                setSubmitted(false);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border ${
                s.id === scriptId ? 'border-[#7C3AED] bg-[#7C3AED] text-white' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724]'
              }`}
            >
              {s.level} · {s.title}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {script.context[language]} · {script.durationLabel}
              </div>
              <h2 className="font-display font-bold text-xl mt-0.5">{script.title}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ttsSupported ? (
                isSpeaking ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#EF4444] text-white"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    Stop Synthetic Audio
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePlay}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#22D3EE] text-slate-950"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Play Synthetic Audio
                  </button>
                )
              ) : (
                <span className="text-xs text-slate-500">Speech synthesis unavailable; use transcript below.</span>
              )}

              <select
                value={speed}
                onChange={(e) => handleSpeedChange(Number(e.target.value))}
                className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs font-mono"
                aria-label="Playback speed"
              >
                <option value={0.85}>0.85x</option>
                <option value={1}>1.0x</option>
                <option value={1.15}>1.15x</option>
              </select>

              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
              >
                <Headphones className="w-3.5 h-3.5" />
                {showTranscript ? 'Hide Transcript' : 'Show Transcript'}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-xs text-slate-700 dark:text-slate-200">
            {script.instructions[language]}
          </div>

          {showTranscript && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-2.5">
              {script.speakers.map((line, i) => (
                <p key={i} className="text-sm text-slate-700 dark:text-slate-200">
                  <strong className="text-[#A78BFA]">{line.speaker}:</strong> {line.line}
                </p>
              ))}
            </div>
          )}

          <div className="space-y-4">
            {script.questions.map((q, idx) => (
              <div key={q.id} className="space-y-2 pb-4 border-b border-slate-200 dark:border-white/10 last:border-0">
                <div className="text-sm font-medium">
                  <span className="font-mono text-slate-500 mr-2">0{idx + 1}.</span>
                  {q.prompt}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs ${
                        answers[q.id] === optIdx
                          ? 'border-[#7C3AED] bg-[#7C3AED]/15'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {submitted && (
                  <p className={`text-xs ${answers[q.id] === q.correctIndex ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                    {answers[q.id] === q.correctIndex ? t.lessonUx.correctAnswer : `${t.lessonUx.correctAnswer}: ${q.options[q.correctIndex]}`} — {q.explanation[language]}
                  </p>
                )}
              </div>
            ))}
          </div>

          {submitted && (
            <div className="p-3 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 text-xs font-semibold text-[#10B981]">
              Score:{' '}
              {script.questions.filter((q) => answers[q.id] === q.correctIndex).length} / {script.questions.length}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
            >
              Submit Listening Answers (+45 XP)
            </button>
            {submitted && (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
