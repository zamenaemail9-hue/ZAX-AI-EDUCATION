import {
  CEFRLevel,
  Language,
  LessonAIContextPayload,
  LessonItem,
  SkillKey,
  TeacherRecommendation,
} from '../types';

const ALLOWED_REC_ROUTES = new Set([
  '/reading',
  '/writing',
  '/speaking',
  '/listening',
  '/grammar',
  '/vocabulary',
  '/exams',
  '/study-plan',
  '/courses',
]);

const ALLOWED_REC_SKILLS = new Set<SkillKey>([
  'reading',
  'listening',
  'writing',
  'speaking',
  'grammar',
  'vocabulary',
]);

export function buildSafeLessonContext(lesson: LessonItem, lang: Language): LessonAIContextPayload {
  return {
    lessonId: lesson.id,
    title: lesson.title[lang] || lesson.title.en,
    cefrLevel: lesson.cefrLevel,
    moduleTitle: lesson.moduleTitle[lang] || lesson.moduleTitle.en,
    objectives: (lesson.objectives[lang] ?? lesson.objectives.en ?? []).slice(0, 5),
    formulaSummary: lesson.grammarFormulas
      .slice(0, 5)
      .map((f) => `${f.label[lang] || f.label.en}: ${f.formula}`),
  };
}

export function extractTeacherRecommendation(rawText: string): {
  cleanText: string;
  recommendation: TeacherRecommendation | null;
} {
  const startTag = '<<<ZAX_RECOMMENDATION>';
  const endTag = '</ZAX_RECOMMENDATION>>>';
  const startIdx = rawText.indexOf(startTag);
  if (startIdx === -1) {
    return { cleanText: rawText, recommendation: null };
  }
  const endIdx = rawText.indexOf(endTag, startIdx);
  if (endIdx === -1) {
    // Still streaming the tag — hide incomplete tag from display
    return { cleanText: rawText.slice(0, startIdx).trimEnd(), recommendation: null };
  }

  const jsonSlice = rawText.slice(startIdx + startTag.length, endIdx).trim();
  const cleanText = `${rawText.slice(0, startIdx)}${rawText.slice(endIdx + endTag.length)}`.trim();

  try {
    const parsed = JSON.parse(jsonSlice) as Record<string, unknown>;
    const rawSkill = typeof parsed.skill === 'string' ? (parsed.skill as SkillKey) : 'grammar';
    const skill: SkillKey = ALLOWED_REC_SKILLS.has(rawSkill) ? rawSkill : 'grammar';
    const rawRoute = typeof parsed.route === 'string' ? parsed.route : `/${skill}`;
    const route = ALLOWED_REC_ROUTES.has(rawRoute) ? rawRoute : '/study-plan';
    const durationMinutes =
      typeof parsed.durationMinutes === 'number' && Number.isFinite(parsed.durationMinutes)
        ? Math.min(60, Math.max(5, Math.round(parsed.durationMinutes)))
        : 15;

    const titleObj = parsed.title as Record<string, unknown> | undefined;
    const reasonObj = parsed.reason as Record<string, unknown> | undefined;
    const fallbackTitle = typeof titleObj?.en === 'string' ? titleObj.en : 'Focused Skill Practice';
    const fallbackReason =
      typeof reasonObj?.en === 'string' ? reasonObj.en : 'Recommended based on your current chat.';

    const rec: TeacherRecommendation = {
      title: {
        uz: typeof titleObj?.uz === 'string' && titleObj.uz.trim() ? titleObj.uz : fallbackTitle,
        en: fallbackTitle,
        ru: typeof titleObj?.ru === 'string' && titleObj.ru.trim() ? titleObj.ru : fallbackTitle,
      },
      skill,
      durationMinutes,
      route,
      suggestedTeacherId:
        typeof parsed.suggestedTeacherId === 'string' ? parsed.suggestedTeacherId : undefined,
      reason: {
        uz: typeof reasonObj?.uz === 'string' && reasonObj.uz.trim() ? reasonObj.uz : fallbackReason,
        en: fallbackReason,
        ru: typeof reasonObj?.ru === 'string' && reasonObj.ru.trim() ? reasonObj.ru : fallbackReason,
      },
    };
    return { cleanText, recommendation: rec };
  } catch {
    return { cleanText, recommendation: null };
  }
}

export async function apiFetchJson<T>(
  url: string,
  options?: {
    method?: string;
    token?: string | null;
    body?: unknown;
  }
): Promise<{ ok: boolean; status: number; data?: T; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (options?.token) {
      headers.Authorization = `Bearer ${options.token}`;
    }
    const resp = await fetch(url, {
      method: options?.method ?? 'GET',
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    const text = await resp.text();
    let parsed: unknown = undefined;
    try {
      parsed = text ? JSON.parse(text) : undefined;
    } catch {
      parsed = undefined;
    }
    if (!resp.ok) {
      const errMsg =
        (parsed as { error?: string } | undefined)?.error ||
        `Request failed (${resp.status})`;
      return { ok: false, status: resp.status, error: errMsg, data: parsed as T };
    }
    return { ok: true, status: resp.status, data: parsed as T };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : 'Network error connecting to AI server.',
    };
  }
}

export interface StreamTeacherChatParams {
  token: string;
  teacherId: string;
  language: Language;
  cefrLevel: CEFRLevel;
  weakSkills: SkillKey[];
  isAdultConfirmed: boolean;
  message: string;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  lessonContext?: LessonAIContextPayload | null;
  signal?: AbortSignal;
  onMeta?: (meta: { model: string; teacherId: string }) => void;
  onDelta: (chunk: string) => void;
  onDone?: (payload: {
    model: string;
    usage?: { userUsed: number; userLimit: number; globalUsed: number; globalLimit: number };
  }) => void;
  onError: (err: { message: string; errorCode?: string; statusCode?: number }) => void;
}

export async function streamTeacherChat(params: StreamTeacherChatParams): Promise<void> {
  try {
    const resp = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.token}`,
      },
      body: JSON.stringify({
        teacherId: params.teacherId,
        language: params.language,
        cefrLevel: params.cefrLevel,
        weakSkills: params.weakSkills,
        isAdultConfirmed: params.isAdultConfirmed,
        message: params.message,
        history: params.history,
        lessonContext: params.lessonContext ?? undefined,
      }),
      signal: params.signal,
    });

    const contentType = resp.headers.get('content-type') || '';
    if (!resp.ok || !contentType.includes('text/event-stream') || !resp.body) {
      let errMessage = `AI Gateway returned status ${resp.status}.`;
      let errorCode: string | undefined;
      try {
        const json = (await resp.json()) as { error?: string; errorCode?: string };
        if (json.error) errMessage = json.error;
        if (json.errorCode) errorCode = json.errorCode;
      } catch {
        // Keep status message
      }
      params.onError({ message: errMessage, errorCode, statusCode: resp.status });
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let receivedError = false;
    let receivedDone = false;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split('\n\n');
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        const lines = frame.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payloadRaw = line.slice(5).trim();
          if (!payloadRaw) continue;
          try {
            const event = JSON.parse(payloadRaw) as {
              type?: string;
              text?: string;
              model?: string;
              teacherId?: string;
              usage?: {
                userUsed: number;
                userLimit: number;
                globalUsed: number;
                globalLimit: number;
              };
              message?: string;
              errorCode?: string;
              statusCode?: number;
            };
            if (event.type === 'meta' && event.model && event.teacherId) {
              params.onMeta?.({ model: event.model, teacherId: event.teacherId });
            } else if (event.type === 'delta' && typeof event.text === 'string') {
              params.onDelta(event.text);
            } else if (event.type === 'done') {
              receivedDone = true;
              params.onDone?.({ model: event.model ?? 'gemini-3.5-flash-lite', usage: event.usage });
            } else if (event.type === 'error') {
              receivedError = true;
              params.onError({
                message: event.message || 'AI model error.',
                errorCode: event.errorCode,
                statusCode: event.statusCode,
              });
            }
          } catch {
            // Ignore malformed SSE fragment
          }
        }
      }
    }

    if (!receivedError && !receivedDone) {
      params.onDone?.({ model: 'gemini-4-hydrogen' });
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    params.onError({
      message: err instanceof Error ? err.message : 'Connection to AI server interrupted.',
      errorCode: 'STREAM_INTERRUPTED',
    });
  }
}
