import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AI_TEACHERS } from '../data/teachersAndCourses';
import { buildSafeLessonContext, extractTeacherRecommendation, streamTeacherChat } from '../lib/aiClient';
import { useApp } from '../store/AppContext';
import { CEFRLevel, ChatMessage, Language, LessonItem } from '../types';
import { AIGatewayAuthCard } from './AIGatewayAuthCard';
import { TeacherAvatar } from './TeacherAvatar';

function resolveDefaultLessonTeacher(lesson: LessonItem): string {
  if (lesson.category === 'grammar') return 'zax-grammar';
  if (lesson.category === 'vocabulary') return 'zax-vocabulary';
  if (lesson.category === 'ielts-academic' || lesson.category === 'ielts-general') return 'zax-examiner';
  if (lesson.category === 'zero') return 'zax-mentor';
  return 'zax-grammar';
}

function getBeginnerQuickPrompts(lang: Language, lesson: LessonItem): string[] {
  const title = lesson.title[lang] || lesson.title.en;
  if (lang === 'uz') {
    return [
      `"${title}" mavzusini eng sodda misollar bilan bosqichma-bosqich tushuntiring.`,
      `Bu qoidada nima uchun shunday yozilishini va asosiy xatolarni tushuntiring.`,
      `Shu dars bo'yicha menga 2 ta qo'shimcha mashq bering.`,
    ];
  }
  if (lang === 'ru') {
    return [
      `Объясните тему «${title}» простыми шагами с примерами.`,
      `Почему здесь работает именно это правило и каких ошибок избегать?`,
      `Дайте 2 дополнительных мини-упражнения по этому уроку.`,
    ];
  }
  return [
    `Explain "${title}" step by step with simple examples.`,
    `Why does this rule work this way and what mistakes should I avoid?`,
    `Give me 2 extra practice exercises for this lesson.`,
  ];
}

export const AskAITeacherDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  lesson: LessonItem;
  explainLang: Language;
}> = ({ open, onClose, lesson, explainLang }) => {
  const {
    state,
    t,
    authSession,
    gatewayStatus,
    getActiveBearerToken,
    refreshGatewayStatus,
    createConversationThread,
    upsertThreadMessages,
    applyTeacherRecommendation,
  } = useApp();

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(() =>
    resolveDefaultLessonTeacher(lesson)
  );
  const [chatLang, setChatLang] = useState<Language>(explainLang);
  const [threadId, setThreadId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setChatLang(explainLang);
  }, [explainLang]);

  useEffect(() => {
    setSelectedTeacherId(resolveDefaultLessonTeacher(lesson));
  }, [lesson.id]);

  // Bind to existing lesson thread if available
  useEffect(() => {
    if (!open) return;
    const existingList = state.aiConversations[selectedTeacherId] ?? [];
    const matched = existingList.find((c) => c.lessonId === lesson.id);
    if (matched) {
      setThreadId(matched.id);
      setMessages(matched.messages);
    } else {
      setThreadId('');
      setMessages([]);
    }
  }, [open, lesson.id, selectedTeacherId]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages.length]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const teacherIndex = Math.max(
    0,
    AI_TEACHERS.findIndex((item) => item.id === selectedTeacherId)
  );
  const teacher = AI_TEACHERS[teacherIndex] ?? AI_TEACHERS[0];
  const quickPrompts = useMemo(() => getBeginnerQuickPrompts(chatLang, lesson), [chatLang, lesson]);
  const safeContext = useMemo(() => buildSafeLessonContext(lesson, chatLang), [lesson, chatLang]);

  if (!open) return null;

  const canSendLive =
    Boolean(authSession?.isApprovedAdultTester) &&
    state.profile.isAdultConfirmed &&
    !gatewayStatus?.emergencyKillSwitch;

  const sendMessage = async (promptText: string, baseMessages?: ChatMessage[]) => {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    const token = await getActiveBearerToken();
    if (!token || !authSession?.isApprovedAdultTester) return;

    const activeThreadId =
      threadId ||
      createConversationThread(
        teacher.id,
        `${lesson.cefrLevel}: ${lesson.title[chatLang]}`.slice(0, 46),
        lesson.id
      );
    if (!threadId) setThreadId(activeThreadId);

    const priorMsgs = baseMessages ?? messages;
    const historyForServer = priorMsgs
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.text.trim() && m.status !== 'error')
      .slice(-8)
      .map((m) => ({ role: m.role as 'user' | 'assistant', text: m.text }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
      lessonContextTitle: safeContext.title,
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      createdAt: new Date().toISOString(),
      status: 'streaming',
    };

    const nextMsgs = [...priorMsgs, userMsg, assistantPlaceholder];
    setMessages(nextMsgs);
    setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let rawAccum = '';
    let resolvedModel = 'gemini-3.5-flash-lite';

    await streamTeacherChat({
      token,
      teacherId: teacher.id,
      language: chatLang,
      cefrLevel: (lesson.cefrLevel || state.profile.cefrLevel || 'A1') as CEFRLevel,
      weakSkills: state.profile.weakSkills,
      isAdultConfirmed: state.profile.isAdultConfirmed,
      message: trimmed,
      history: historyForServer,
      lessonContext: safeContext,
      signal: controller.signal,
      onMeta: (meta) => {
        resolvedModel = meta.model;
      },
      onDelta: (chunk) => {
        rawAccum += chunk;
        const { cleanText } = extractTeacherRecommendation(rawAccum);
        setMessages((curr) =>
          curr.map((m) =>
            m.id === assistantMsgId ? { ...m, text: cleanText, modelUsed: resolvedModel } : m
          )
        );
      },
      onDone: (payload) => {
        const { cleanText, recommendation } = extractTeacherRecommendation(rawAccum);
        const finalized = nextMsgs.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text: cleanText,
                status: 'done' as const,
                modelUsed: payload.model,
                recommendation,
              }
            : m
        );
        setMessages(finalized);
        upsertThreadMessages(teacher.id, activeThreadId, finalized, safeContext.title);
        setStreaming(false);
        void refreshGatewayStatus(token);
      },
      onError: (err) => {
        const errored = nextMsgs.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                status: 'error' as const,
                errorMessage: err.message,
              }
            : m
        );
        setMessages(errored);
        upsertThreadMessages(teacher.id, activeThreadId, errored, safeContext.title);
        setStreaming(false);
      },
    });
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
    setMessages((curr) =>
      curr.map((m) => (m.status === 'streaming' ? { ...m, status: 'done' } : m))
    );
  };

  const handleRetry = (failedAssistantIdx: number) => {
    const prior = messages.slice(0, failedAssistantIdx);
    const lastUser = [...prior].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    const trimmedPrior = prior.slice(0, prior.lastIndexOf(lastUser));
    void sendMessage(lastUser.text, trimmedPrior);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard blocked gracefully
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingMsgId === id) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = chatLang === 'ru' ? 'ru-RU' : chatLang === 'uz' ? 'uz-UZ' : 'en-US';
    utter.rate = state.speechRate;
    utter.onend = () => setSpeakingMsgId(null);
    utter.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(id);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.aiChat.askLessonTutorTitle}
    >
      <div className="w-full max-w-xl h-full bg-white dark:bg-[#101019] border-l border-slate-200 dark:border-white/15 flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TeacherAvatar teacher={teacher} index={teacherIndex} size="sm" />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm truncate flex items-center gap-2">
                <span>{t.aiChat.askLessonTutorTitle}</span>
                <span className="font-mono text-[11px] text-[#22D3EE]">{lesson.cefrLevel}</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {lesson.title[chatLang]}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/ai-chat/${teacher.id}`}
              onClick={onClose}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs text-slate-500 hover:text-[#A78BFA]"
              title="Open full workspace"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:border-[#EF4444]"
              aria-label={t.common.cancel}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Teacher & Language Controls + Privacy Banner */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724] flex flex-wrap items-center justify-between gap-2 text-xs">
          <select
            value={selectedTeacherId}
            onChange={(e) => setSelectedTeacherId(e.target.value)}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#101019] text-xs font-medium"
          >
            {AI_TEACHERS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#101019]">
            {(['uz', 'ru', 'en'] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setChatLang(l)}
                className={`px-2 py-0.5 rounded font-mono uppercase ${
                  chatLang === l ? 'bg-[#7C3AED] text-white' : 'text-slate-500'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-2 bg-[#7C3AED]/10 border-b border-[#7C3AED]/20 text-[11px] text-slate-700 dark:text-slate-200">
          {t.aiChat.lessonContextAttached}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!authSession?.isApprovedAdultTester && <AIGatewayAuthCard compact />}

          {messages.length === 0 ? (
            <div className="space-y-3 pt-2">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" />
                {t.aiChat.suggestedPrompts}
              </div>
              <div className="space-y-2">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={!canSendLive}
                    onClick={() => void sendMessage(q)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724] hover:border-[#7C3AED] text-xs transition-colors disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div key={msg.id} className="space-y-2">
                <div
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'ml-auto max-w-[85%] bg-[#7C3AED] text-white'
                      : msg.status === 'error'
                      ? 'mr-auto max-w-[92%] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444]'
                      : 'mr-auto max-w-[92%] bg-slate-100 dark:bg-[#171724] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.status === 'error' ? (
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{msg.errorMessage}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRetry(idx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EF4444]/20 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3 h-3" />
                        {t.aiChat.retryRequest}
                      </button>
                    </div>
                  ) : (
                    <>
                      {msg.text || (msg.status === 'streaming' ? t.aiChat.streamingReply : '')}
                      {msg.role === 'assistant' && msg.status !== 'streaming' && msg.text && (
                        <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span className="font-mono">{msg.modelUsed ?? 'gemini-4-hydrogen'}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 hover:text-[#A78BFA]"
                            >
                              {copiedId === msg.id ? <Check className="w-3 h-3 text-[#10B981]" /> : <Copy className="w-3 h-3" />}
                              {copiedId === msg.id ? t.aiChat.copied : t.aiChat.copyResponse}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSpeak(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 hover:text-[#22D3EE]"
                            >
                              {speakingMsgId === msg.id ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                              {speakingMsgId === msg.id ? t.aiChat.stopTTS : t.aiChat.listenTTS}
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {msg.recommendation && (
                  <div className="mr-auto max-w-[92%] p-3 rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-xs space-y-2">
                    <div className="font-semibold text-[#22D3EE]">{msg.recommendation.title[chatLang]}</div>
                    <p className="text-slate-600 dark:text-slate-300">{msg.recommendation.reason[chatLang]}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={msg.recommendation.applied}
                        onClick={() =>
                          applyTeacherRecommendation(teacher.id, threadId, msg.id, msg.recommendation!)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#7C3AED] text-white font-semibold disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {msg.recommendation.applied ? t.aiChat.appliedToPlan : t.aiChat.applyToPlan}
                      </button>
                      <Link
                        to={msg.recommendation.route}
                        onClick={onClose}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 font-medium"
                      >
                        {t.aiChat.openRecommendedModule} →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 border-t border-slate-200 dark:border-white/10 flex gap-2 bg-white dark:bg-[#171724]"
        >
          <input
            type="text"
            value={input}
            maxLength={gatewayStatus?.usage.maxInputChars ?? 1500}
            disabled={!canSendLive || streaming}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.aiChat.inputPlaceholder}
            className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs sm:text-sm disabled:opacity-50"
          />
          {streaming ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#EF4444] text-white"
            >
              <Square className="w-3.5 h-3.5" />
              {t.aiChat.stopGeneration}
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSendLive || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {t.aiChat.sendBtn}
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
