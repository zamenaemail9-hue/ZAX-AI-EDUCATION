import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  History,
  MessageSquare,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AI_TEACHERS } from '../data/teachersAndCourses';
import { extractTeacherRecommendation, streamTeacherChat } from '../lib/aiClient';
import { useApp } from '../store/AppContext';
import { CEFRLevel, ChatMessage, Language } from '../types';
import { AIGatewayAuthCard } from '../components/AIGatewayAuthCard';
import { AppShell } from '../components/Layout';
import { TeacherAvatar } from '../components/TeacherAvatar';

export const AITeachersPage: React.FC = () => {
  const { language, t, authSession, gatewayStatus } = useApp();
  const [filter, setFilter] = useState<'all' | 'skills' | 'strategy'>('all');

  const filtered = AI_TEACHERS.filter((teacher) => {
    if (filter === 'all') return true;
    if (filter === 'skills') {
      return ['speaking', 'writing', 'reading', 'listening', 'grammar', 'vocabulary'].includes(
        teacher.specialty
      );
    }
    return ['general', 'exam', 'planning', 'analytics'].includes(teacher.specialty);
  });

  const userUsed = gatewayStatus?.usage.userUsed ?? 0;
  const userLimit = gatewayStatus?.usage.userLimit ?? 10;

  return (
    <AppShell title={t.nav.teachers}>
      <div className="space-y-6">
        {gatewayStatus?.emergencyKillSwitch ? (
          <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#EF4444]">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Emergency AI Shutdown Active</div>
              <p className="mt-1 opacity-90">
                All live AI teacher requests are currently paused by the administrator.
              </p>
            </div>
          </div>
        ) : !authSession?.isApprovedAdultTester ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">{t.aiChat.gatewayStatusDisabled}</div>
              <p className="mt-1 opacity-90">{t.aiChat.publicDisabledNotice}</p>
            </div>
          </div>
        ) : null}

        <AIGatewayAuthCard />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#171724] border border-slate-200 dark:border-white/10">
            {[
              { id: 'all', label: 'All 10 Teachers' },
              { id: 'skills', label: 'Skill Specialists (6)' },
              { id: 'strategy', label: 'Mentor, Exam & Analytics (4)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as 'all' | 'skills' | 'strategy')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === tab.id ? 'bg-[#7C3AED] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {gatewayStatus?.emergencyKillSwitch
              ? 'Gateway: Emergency Shutdown'
              : authSession?.isApprovedAdultTester
              ? `${t.aiChat.gatewayStatusActive} · ${userUsed}/${userLimit}`
              : t.aiChat.gatewayStatusDisabled}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((teacher) => {
            const idx = AI_TEACHERS.findIndex((item) => item.id === teacher.id);
            const serverInfo = gatewayStatus?.teachers?.[teacher.id];
            const teacherEnabled = serverInfo ? serverInfo.enabled : true;
            const teacherModel = serverInfo?.model ?? 'gemini-3.5-flash-lite';

            return (
              <div
                key={teacher.id}
                className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <TeacherAvatar teacher={teacher} index={idx} />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {teacher.roleTitle[language]} · UZ / EN / RU
                        </div>
                        <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white truncate">
                          {teacher.name}
                        </h2>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                        teacherEnabled
                          ? 'bg-[#10B981]/15 text-[#10B981]'
                          : 'bg-[#EF4444]/15 text-[#EF4444]'
                      }`}
                    >
                      {teacherEnabled ? teacherModel : 'Paused'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {teacher.shortDescription[language]}
                  </p>
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
                    {teacher.adaptiveBehavior[language]}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-500 dark:text-slate-400 list-disc pl-4">
                    {teacher.responsibilities[language].map((resp) => (
                      <li key={resp}>{resp}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10 text-xs">
                  <span className="font-mono text-slate-500">
                    Quota: {userUsed}/{userLimit} daily
                  </span>
                  <Link
                    to={`/ai-chat/${teacher.id}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
                  >
                    Open Workspace
                    <ArrowRight className="w-3.5 h-3.5" />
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

export const AIChatPage: React.FC = () => {
  const { teacherId } = useParams<{ teacherId: string }>();
  const {
    state,
    language,
    t,
    authSession,
    gatewayStatus,
    getActiveBearerToken,
    refreshGatewayStatus,
    createConversationThread,
    selectConversationThread,
    deleteConversationThread,
    upsertThreadMessages,
    applyTeacherRecommendation,
  } = useApp();

  const teacherIdx = Math.max(
    0,
    AI_TEACHERS.findIndex((item) => item.id === teacherId)
  );
  const teacher = AI_TEACHERS[teacherIdx] ?? AI_TEACHERS[0];

  const [chatLang, setChatLang] = useState<Language>(language);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setChatLang(language);
  }, [language]);

  useEffect(() => {
    setInput('');
    setEditingMsgId(null);
    setMobilePanelOpen(false);
  }, [teacher.id]);

  const threads = state.aiConversations[teacher.id] ?? [];
  const activeThreadId = state.activeConversationIds[teacher.id] ?? threads[0]?.id ?? '';
  const activeThread = useMemo(
    () => threads.find((c) => c.id === activeThreadId) ?? threads[0] ?? null,
    [threads, activeThreadId]
  );
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>(() => activeThread?.messages ?? []);

  useEffect(() => {
    if (!streaming) {
      setLiveMessages(activeThread?.messages ?? []);
    }
  }, [activeThread?.id, activeThread?.messages, streaming]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [liveMessages.length]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const teacherServerState = gatewayStatus?.teachers?.[teacher.id];
  const isTeacherEnabled = teacherServerState ? teacherServerState.enabled : true;
  const activeModel = teacherServerState?.model ?? 'gemini-3.5-flash-lite';
  const userUsed = gatewayStatus?.usage.userUsed ?? 0;
  const userLimit = gatewayStatus?.usage.userLimit ?? 10;
  const maxChars = gatewayStatus?.usage.maxInputChars ?? 1500;

  const canSendLive =
    Boolean(authSession?.isApprovedAdultTester) &&
    state.profile.isAdultConfirmed &&
    !gatewayStatus?.emergencyKillSwitch &&
    isTeacherEnabled;

  const cefrFromProfile = (state.profile.cefrLevel ??
    (state.profile.currentLevel.slice(0, 2) as CEFRLevel)) || 'B1';

  const sendPrompt = async (promptText: string, baseHistory?: ChatMessage[], overrideThreadId?: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    const token = await getActiveBearerToken();
    if (!token || !authSession?.isApprovedAdultTester) return;

    const targetThreadId =
      overrideThreadId ||
      activeThread?.id ||
      createConversationThread(teacher.id, trimmed.slice(0, 48));

    const priorMsgs = baseHistory ?? liveMessages;
    const historyForServer = priorMsgs
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.text.trim() && m.status !== 'error')
      .slice(-8)
      .map((m) => ({ role: m.role as 'user' | 'assistant', text: m.text }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      createdAt: new Date().toISOString(),
      status: 'streaming',
    };

    const optimisticList = [...priorMsgs, userMsg, assistantPlaceholder];
    setLiveMessages(optimisticList);
    upsertThreadMessages(teacher.id, targetThreadId, optimisticList, trimmed);
    setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let rawAccum = '';
    let resolvedModel: string = activeModel;

    await streamTeacherChat({
      token,
      teacherId: teacher.id,
      language: chatLang,
      cefrLevel: cefrFromProfile,
      weakSkills: state.profile.weakSkills,
      isAdultConfirmed: state.profile.isAdultConfirmed,
      message: trimmed,
      history: historyForServer,
      signal: controller.signal,
      onMeta: (meta) => {
        resolvedModel = meta.model;
      },
      onDelta: (chunk) => {
        rawAccum += chunk;
        const { cleanText } = extractTeacherRecommendation(rawAccum);
        setLiveMessages((curr) =>
          curr.map((m) =>
            m.id === assistantMsgId ? { ...m, text: cleanText, modelUsed: resolvedModel } : m
          )
        );
      },
      onDone: (payload) => {
        const { cleanText, recommendation } = extractTeacherRecommendation(rawAccum);
        const finalized = optimisticList.map((m) =>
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
        setLiveMessages(finalized);
        upsertThreadMessages(teacher.id, targetThreadId, finalized, trimmed);
        setStreaming(false);
        void refreshGatewayStatus(token);
      },
      onError: (err) => {
        const errored = optimisticList.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                status: 'error' as const,
                errorMessage: err.message,
              }
            : m
        );
        setLiveMessages(errored);
        upsertThreadMessages(teacher.id, targetThreadId, errored, trimmed);
        setStreaming(false);
      },
    });
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
    const finalized = liveMessages.map((m) =>
      m.status === 'streaming' ? { ...m, status: 'done' as const } : m
    );
    setLiveMessages(finalized);
    if (activeThread?.id) {
      upsertThreadMessages(teacher.id, activeThread.id, finalized);
    }
  };

  const handleRetry = (failedAssistantIdx: number) => {
    const prior = liveMessages.slice(0, failedAssistantIdx);
    const lastUser = [...prior].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    const trimmedPrior = prior.slice(0, prior.lastIndexOf(lastUser));
    void sendPrompt(lastUser.text, trimmedPrior, activeThread?.id);
  };

  const handleSaveEditAndResend = (msgIdx: number) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;
    const priorBeforeEdited = liveMessages.slice(0, msgIdx);
    setEditingMsgId(null);
    setEditingText('');
    void sendPrompt(trimmed, priorBeforeEdited, activeThread?.id);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = chatLang === 'ru' ? 'ru-RU' : chatLang === 'uz' ? 'uz-UZ' : 'en-US';
    utter.rate = state.speechRate;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const handleNewConversation = () => {
    if (streaming) return;
    const id = createConversationThread(teacher.id, 'New conversation');
    selectConversationThread(teacher.id, id);
    setLiveMessages([]);
    setMobilePanelOpen(false);
  };

  const sidebarBody = (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <TeacherAvatar teacher={teacher} index={teacherIdx} />
        <div className="min-w-0">
          <h2 className="font-display font-bold text-lg truncate">{teacher.name}</h2>
          <div className="text-xs text-slate-500 dark:text-slate-400">{teacher.roleTitle[chatLang]}</div>
        </div>
      </div>

      {/* Conversation History Controls */}
      <div className="rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold inline-flex items-center gap-1.5 text-[#A78BFA]">
            <History className="w-3.5 h-3.5" />
            {t.aiChat.conversations} ({threads.length})
          </span>
          <button
            type="button"
            disabled={streaming}
            onClick={handleNewConversation}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#7C3AED] text-white text-[11px] font-semibold disabled:opacity-50"
          >
            <Plus className="w-3 h-3" />
            {t.aiChat.newConversation}
          </button>
        </div>

        {threads.length === 0 ? (
          <div className="text-[11px] text-slate-500 py-1">No saved chats yet.</div>
        ) : (
          <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
            {threads.map((th) => {
              const isSelected = th.id === activeThread?.id;
              return (
                <div
                  key={th.id}
                  className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                    isSelected
                      ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-slate-900 dark:text-white'
                      : 'border-transparent hover:bg-white dark:hover:bg-[#171724] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    disabled={streaming}
                    onClick={() => {
                      selectConversationThread(teacher.id, th.id);
                      setMobilePanelOpen(false);
                    }}
                    className="flex-1 text-left truncate inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3 h-3 shrink-0 text-[#A78BFA]" />
                    <span className="truncate">{th.title}</span>
                  </button>
                  <button
                    type="button"
                    disabled={streaming}
                    onClick={() => deleteConversationThread(teacher.id, th.id)}
                    aria-label={t.aiChat.deleteConversation}
                    className="p-1 text-slate-400 hover:text-[#EF4444] shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 space-y-1.5">
        <div className="text-xs font-semibold text-[#A78BFA]">{t.aiChat.systemScope}</div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {teacher.adaptiveBehavior[chatLang]}
        </p>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t.aiChat.suggestedPrompts}</div>
        <div className="space-y-1.5">
          {teacher.suggestedQuestions[chatLang].map((q) => (
            <button
              key={q}
              type="button"
              disabled={!canSendLive || streaming}
              onClick={() => {
                setInput(q);
                setMobilePanelOpen(false);
              }}
              className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] hover:border-[#7C3AED] text-xs transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <Link
        to={teacher.fallbackRoute}
        className="block w-full text-center py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED]/15 text-[#7C3AED] dark:text-[#A78BFA] hover:bg-[#7C3AED]/25"
      >
        {t.aiChat.tryNonAiInstead} →
      </Link>
    </div>
  );

  return (
    <AppShell title={teacher.name}>
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/ai-teachers" className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-[#7C3AED]">
              <ArrowLeft className="w-3.5 h-3.5" />
              All 10 AI Teachers
            </Link>
            <button
              type="button"
              onClick={() => setMobilePanelOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 text-xs"
            >
              <History className="w-3.5 h-3.5" />
              {t.aiChat.conversations}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="inline-flex items-center p-0.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]">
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

            <span className="font-mono text-slate-500 dark:text-slate-400">
              {gatewayStatus?.emergencyKillSwitch
                ? 'Emergency Shutdown'
                : !isTeacherEnabled
                ? 'Teacher Paused'
                : `${activeModel} · ${userUsed}/${userLimit}`}
            </span>
          </div>
        </div>

        {/* Auth Gate or Approved Banner */}
        <AIGatewayAuthCard compact />

        {/* Mobile Drawer for Conversations & Teacher Info */}
        {mobilePanelOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex bg-black/60">
            <div className="w-80 max-w-[85vw] h-full bg-white dark:bg-[#171724] p-5 overflow-y-auto space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-sm">{teacher.name}</span>
                <button
                  type="button"
                  onClick={() => setMobilePanelOpen(false)}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {sidebarBody}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 h-fit">
            {sidebarBody}
          </aside>

          {/* Main Chat Workspace */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] flex flex-col min-h-[540px] max-h-[75vh]">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#A78BFA]" />
                <span className="font-semibold">{teacher.name}</span>
                <span className="text-slate-500 font-mono">({cefrFromProfile} · {chatLang.toUpperCase()})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={streaming}
                  onClick={handleNewConversation}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 hover:border-[#7C3AED] text-xs"
                >
                  <Plus className="w-3 h-3" />
                  {t.aiChat.newConversation}
                </button>
                {activeThread && (
                  <button
                    type="button"
                    disabled={streaming}
                    onClick={() => deleteConversationThread(teacher.id, activeThread.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15 hover:text-[#EF4444] text-xs"
                  >
                    <Trash2 className="w-3 h-3" />
                    {t.aiChat.deleteConversation}
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 p-4 sm:p-5 space-y-4 overflow-y-auto">
              {liveMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-4">
                  <div className="space-y-1.5 max-w-md">
                    <Sparkles className="w-6 h-6 text-[#A78BFA] mx-auto" />
                    <p className="text-sm font-semibold">{teacher.name} Workspace</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.aiChat.noFakeResponsesNotice}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 w-full max-w-md">
                    {teacher.suggestedQuestions[chatLang].map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={!canSendLive}
                        onClick={() => void sendPrompt(q)}
                        className="text-left p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] hover:border-[#7C3AED] text-xs transition-colors disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                liveMessages.map((msg, idx) => (
                  <div key={msg.id} className="space-y-2">
                    {editingMsgId === msg.id ? (
                      <div className="ml-auto max-w-[90%] p-3 rounded-xl border border-[#7C3AED] bg-slate-50 dark:bg-[#101019] space-y-2">
                        <textarea
                          rows={2}
                          value={editingText}
                          maxLength={maxChars}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] text-xs sm:text-sm"
                        />
                        <div className="flex items-center justify-end gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setEditingMsgId(null)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-white/15"
                          >
                            {t.common.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEditAndResend(idx)}
                            className="px-3 py-1 rounded-lg bg-[#7C3AED] text-white font-semibold"
                          >
                            {t.aiChat.saveAndResend}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                          msg.role === 'user'
                            ? 'ml-auto max-w-[85%] bg-[#7C3AED] text-white'
                            : msg.status === 'error'
                            ? 'mr-auto max-w-[90%] bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444]'
                            : 'mr-auto max-w-[92%] bg-slate-100 dark:bg-[#101019] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100'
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
                            {msg.role === 'user' && canSendLive && !streaming && (
                              <div className="mt-1.5 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMsgId(msg.id);
                                    setEditingText(msg.text);
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] opacity-80 hover:opacity-100"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  {t.aiChat.editMessage}
                                </button>
                              </div>
                            )}
                            {msg.role === 'assistant' && msg.status !== 'streaming' && msg.text && (
                              <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                                <span className="font-mono">{msg.modelUsed ?? activeModel}</span>
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => void handleCopy(msg.id, msg.text)}
                                    className="inline-flex items-center gap-1 hover:text-[#A78BFA]"
                                  >
                                    {copiedId === msg.id ? (
                                      <Check className="w-3 h-3 text-[#10B981]" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                    {copiedId === msg.id ? t.aiChat.copied : t.aiChat.copyResponse}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSpeak(msg.id, msg.text)}
                                    className="inline-flex items-center gap-1 hover:text-[#22D3EE]"
                                  >
                                    {speakingId === msg.id ? (
                                      <VolumeX className="w-3 h-3" />
                                    ) : (
                                      <Volume2 className="w-3 h-3" />
                                    )}
                                    {speakingId === msg.id ? t.aiChat.stopTTS : t.aiChat.listenTTS}
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}

                    {/* Connected Teacher Recommendation Preview Card (Explicit User Approval Required) */}
                    {msg.recommendation && activeThread && (
                      <div className="mr-auto max-w-[92%] p-4 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 text-xs space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#22D3EE]">
                            {msg.recommendation.title[chatLang]}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-300">
                            {msg.recommendation.skill} · {msg.recommendation.durationMinutes}m
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {msg.recommendation.reason[chatLang]}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={msg.recommendation.applied}
                            onClick={() =>
                              applyTeacherRecommendation(
                                teacher.id,
                                activeThread.id,
                                msg.id,
                                msg.recommendation!
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white font-semibold disabled:opacity-60"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {msg.recommendation.applied
                              ? t.aiChat.appliedToPlan
                              : t.aiChat.applyToPlan}
                          </button>
                          <Link
                            to={msg.recommendation.route}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 font-medium"
                          >
                            {t.aiChat.openRecommendedModule} →
                          </Link>
                          {msg.recommendation.suggestedTeacherId &&
                            msg.recommendation.suggestedTeacherId !== teacher.id && (
                              <Link
                                to={`/ai-chat/${msg.recommendation.suggestedTeacherId}`}
                                className="px-3 py-1.5 rounded-lg border border-[#A78BFA]/40 text-[#A78BFA] font-medium"
                              >
                                {t.aiChat.askSuggestedSpecialist} →
                              </Link>
                            )}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendPrompt(input);
              }}
              className="p-4 border-t border-slate-200 dark:border-white/10 space-y-1.5"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  maxLength={maxChars}
                  disabled={!canSendLive || streaming}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.aiChat.inputPlaceholder}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm disabled:opacity-50"
                />
                {streaming ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#EF4444] text-white"
                  >
                    <Square className="w-3.5 h-3.5" />
                    {t.aiChat.stopGeneration}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!canSendLive || !input.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {t.aiChat.sendBtn}
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>{input.length}/{maxChars}</span>
                <span>{t.aiChat.quotaWarningNote}</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
