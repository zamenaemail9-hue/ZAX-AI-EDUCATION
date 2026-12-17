import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';
import {
  ALLOWED_MODELS,
  TEACHER_BY_ID,
  buildTeacherSystemInstruction,
} from './teachersRegistry.ts';
import type {
  GatewayCefr,
  GatewayLanguage,
  SanitizedLessonContext,
  SupportedModel,
} from './teachersRegistry.ts';
import {
  checkAndReserveBurstWindow,
  checkUserAndGlobalQuota,
  getGatewayStore,
  incrementUsageCounters,
  recordSanitizedAIError,
} from './store.ts';
import type { VerifiedCaller } from './auth.ts';

interface HistoryTurnInput {
  role: 'user' | 'assistant';
  text: string;
}

const VALID_LANGUAGES = new Set<GatewayLanguage>(['uz', 'ru', 'en']);
const VALID_CEFR = new Set<GatewayCefr>(['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

let cachedAiClient: GoogleGenAI | null = null;
let cachedApiKeySnapshot: string | undefined;

export function isGeminiKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getAiClient(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!cachedAiClient || cachedApiKeySnapshot !== key) {
    cachedApiKeySnapshot = key;
    cachedAiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: { 'User-Agent': 'aistudio-build' },
      },
    });
  }
  return cachedAiClient;
}

export function sanitizeLessonContext(raw: unknown): SanitizedLessonContext | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const lessonId = typeof obj.lessonId === 'string' ? obj.lessonId.trim().slice(0, 64) : '';
  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 140) : '';
  if (!lessonId || !title) return null;

  const cefrLevel =
    typeof obj.cefrLevel === 'string' && VALID_CEFR.has(obj.cefrLevel.trim() as GatewayCefr)
      ? obj.cefrLevel.trim()
      : 'A1';
  const moduleTitle =
    typeof obj.moduleTitle === 'string' ? obj.moduleTitle.trim().slice(0, 120) : undefined;

  const objectives = Array.isArray(obj.objectives)
    ? obj.objectives
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 5)
        .map((item) => item.trim().slice(0, 180))
    : [];

  const formulaSummary = Array.isArray(obj.formulaSummary)
    ? obj.formulaSummary
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 5)
        .map((item) => item.trim().slice(0, 180))
    : [];

  return {
    lessonId,
    title,
    cefrLevel,
    moduleTitle,
    objectives,
    formulaSummary,
  };
}

function writeSseEvent(res: Response, payload: Record<string, unknown>): void {
  if (!res.writableEnded) {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  }
}

export async function handleGatewayChatStream(
  req: Request,
  res: Response,
  caller: VerifiedCaller
): Promise<void> {
  const store = getGatewayStore();
  const body = (req.body ?? {}) as Record<string, unknown>;
  const teacherId = typeof body.teacherId === 'string' ? body.teacherId.trim() : '';
  const teacher = TEACHER_BY_ID.get(teacherId);

  if (!teacher) {
    res.status(400).json({ error: 'Invalid AI teacher ID.', errorCode: 'INVALID_TEACHER' });
    return;
  }

  if (body.isAdultConfirmed !== true) {
    res.status(403).json({
      error: 'Adult eligibility (18+) confirmation is required before using AI teachers.',
      errorCode: 'ADULT_CONFIRMATION_REQUIRED',
    });
    return;
  }

  if (!caller.isApprovedAdultTester && !caller.isAdmin) {
    res.status(403).json({
      error:
        'Public AI access is disabled during compliance testing. Sign in with an approved adult tester account or invite code.',
      errorCode: 'TESTER_APPROVAL_REQUIRED',
    });
    return;
  }

  if (store.config.emergencyKillSwitch) {
    res.status(503).json({
      error: 'Emergency AI shutdown switch is active. Please try again later.',
      errorCode: 'EMERGENCY_SHUTDOWN',
    });
    return;
  }

  const teacherOverride = store.config.teacherOverrides[teacher.id];
  if (teacherOverride && !teacherOverride.enabled) {
    res.status(403).json({
      error: `${teacher.name} is temporarily disabled by the administrator.`,
      errorCode: 'TEACHER_DISABLED',
    });
    return;
  }

  if (!isGeminiKeyConfigured()) {
    recordSanitizedAIError({
      teacherId: teacher.id,
      statusCode: 503,
      errorCode: 'GEMINI_KEY_MISSING',
      message: 'Server GEMINI_API_KEY is missing.',
    });
    res.status(503).json({
      error: 'Gemini API key is not configured on the server.',
      errorCode: 'GEMINI_KEY_MISSING',
    });
    return;
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    res.status(400).json({ error: 'Message cannot be empty.', errorCode: 'EMPTY_MESSAGE' });
    return;
  }
  if (rawMessage.length > store.config.maxInputChars) {
    res.status(400).json({
      error: `Message exceeds the ${store.config.maxInputChars}-character limit.`,
      errorCode: 'INPUT_TOO_LONG',
    });
    return;
  }

  const language: GatewayLanguage =
    typeof body.language === 'string' && VALID_LANGUAGES.has(body.language as GatewayLanguage)
      ? (body.language as GatewayLanguage)
      : 'uz';

  const cefrLevel: GatewayCefr =
    typeof body.cefrLevel === 'string' && VALID_CEFR.has(body.cefrLevel as GatewayCefr)
      ? (body.cefrLevel as GatewayCefr)
      : 'B1';

  const weakSkills = Array.isArray(body.weakSkills)
    ? body.weakSkills
        .filter((s): s is string => typeof s === 'string')
        .slice(0, 4)
        .map((s) => s.trim().slice(0, 24))
    : [];

  const lessonContext = sanitizeLessonContext(body.lessonContext);

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const historyTurns: HistoryTurnInput[] = rawHistory
    .filter(
      (item): item is { role: 'user' | 'assistant'; text: string } =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as { role?: unknown }).role === 'user' ||
          (item as { role?: unknown }).role === 'assistant') &&
        typeof (item as { text?: unknown }).text === 'string' &&
        (item as { text: string }).text.trim().length > 0
    )
    .slice(-8)
    .map((item) => ({
      role: item.role,
      text: item.text.trim().slice(0, store.config.maxInputChars),
    }));

  // Burst rate limit check
  const burstCheck = checkAndReserveBurstWindow(caller.userKey, store.config.burstLimitPerMinute);
  if (!burstCheck.ok) {
    res.status(429).json({
      error: `Rate limit exceeded. Please wait ${burstCheck.retryAfterSec ?? 15} seconds.`,
      errorCode: 'RATE_LIMIT_BURST',
      retryAfterSec: burstCheck.retryAfterSec ?? 15,
    });
    return;
  }

  // Daily quota check (admins remain protected by global ceiling too so runaway loops cannot exhaust free quota)
  const quotaCheck = checkUserAndGlobalQuota(caller.userKey);
  if (!quotaCheck.allowed) {
    res.status(429).json({
      error:
        quotaCheck.reason === 'global_quota'
          ? 'Daily platform AI request limit reached. Try again after UTC midnight.'
          : `Daily personal AI limit (${quotaCheck.userLimit} requests/day) reached.`,
      errorCode: quotaCheck.reason === 'global_quota' ? 'GLOBAL_QUOTA_EXCEEDED' : 'USER_QUOTA_EXCEEDED',
      usage: {
        userUsed: quotaCheck.userUsed,
        userLimit: quotaCheck.userLimit,
        globalUsed: quotaCheck.globalUsed,
        globalLimit: quotaCheck.globalLimit,
      },
    });
    return;
  }

  const candidateModel = teacherOverride?.model ?? store.config.defaultModel;
  const activeModel: SupportedModel = ALLOWED_MODELS.includes(candidateModel)
    ? candidateModel
    : 'gemini-3.5-flash-lite';

  const systemInstruction = buildTeacherSystemInstruction({
    teacher,
    adminOverride: teacherOverride?.systemInstructionOverride,
    language,
    cefrLevel,
    weakSkills,
    lessonContext,
  });

  // Build Interactions API input steps (stateless store: false)
  const steps: Array<
    | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
    | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
  > = [];

  for (const turn of historyTurns) {
    steps.push({
      type: turn.role === 'user' ? 'user_input' : 'model_output',
      content: [{ type: 'text', text: turn.text }],
    });
  }
  steps.push({
    type: 'user_input',
    content: [{ type: 'text', text: rawMessage }],
  });

  const abortController = new AbortController();
  let clientClosed = false;
  let timedOut = false;
  const upstreamTimer = setTimeout(() => {
    timedOut = true;
    abortController.abort(new Error('UPSTREAM_TIMEOUT'));
  }, 30_000);

  req.on('close', () => {
    clientClosed = true;
    clearTimeout(upstreamTimer);
    abortController.abort();
  });

  // Start SSE stream
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  writeSseEvent(res, {
    type: 'meta',
    teacherId: teacher.id,
    model: activeModel,
  });

  try {
    const ai = getAiClient();
    const interactionInput = steps.length === 1 ? rawMessage : steps;
    const stream = await ai.interactions.create(
      {
        model: activeModel,
        input: interactionInput,
        system_instruction: systemInstruction,
        stream: true,
        store: false,
      },
      {
        signal: abortController.signal,
      }
    );

    let fullText = '';

    for await (const rawEvent of stream) {
      if (clientClosed) break;
      const event = rawEvent as unknown as {
        event_type?: string;
        delta?: { type?: string; text?: string };
        step?: { type?: string; content?: Array<{ type?: string; text?: string }> };
        error?: { code?: string; message?: string };
      };

      if (
        (event.event_type === 'step.delta' || event.event_type === 'content.delta') &&
        event.delta?.type === 'text' &&
        typeof event.delta.text === 'string' &&
        event.delta.text.length > 0
      ) {
        fullText += event.delta.text;
        writeSseEvent(res, { type: 'delta', text: event.delta.text });
      } else if (event.event_type === 'error') {
        clearTimeout(upstreamTimer);
        const errMessage = event.error?.message || 'Gemini stream returned an error event.';
        const errCode = event.error?.code || 'GEMINI_STREAM_ERROR';
        recordSanitizedAIError({
          teacherId: teacher.id,
          statusCode: 502,
          errorCode: errCode,
          message: errMessage,
        });
        writeSseEvent(res, { type: 'error', errorCode: errCode, message: errMessage });
        res.end();
        return;
      }
    }

    clearTimeout(upstreamTimer);

    if (clientClosed) {
      res.end();
      return;
    }

    if (!fullText.trim()) {
      recordSanitizedAIError({
        teacherId: teacher.id,
        statusCode: 502,
        errorCode: 'EMPTY_AI_RESPONSE',
        message: 'Gemini returned an empty response.',
      });
      writeSseEvent(res, {
        type: 'error',
        errorCode: 'EMPTY_AI_RESPONSE',
        message: 'The AI model returned an empty response. Please retry.',
      });
      res.end();
      return;
    }

    const updatedUsage = incrementUsageCounters(caller.userKey, teacher.id, activeModel);
    writeSseEvent(res, {
      type: 'done',
      model: activeModel,
      usage: updatedUsage,
    });
    res.end();
  } catch (err) {
    clearTimeout(upstreamTimer);
    if (clientClosed) {
      res.end();
      return;
    }

    if (timedOut) {
      recordSanitizedAIError({
        teacherId: teacher.id,
        statusCode: 504,
        errorCode: 'UPSTREAM_TIMEOUT',
        message: `Model ${activeModel} exceeded the 30s response budget.`,
      });
      writeSseEvent(res, {
        type: 'error',
        errorCode: 'UPSTREAM_TIMEOUT',
        message: 'The AI model timed out while generating a response. Please retry.',
        statusCode: 504,
      });
      res.end();
      return;
    }

    if (abortController.signal.aborted) {
      res.end();
      return;
    }

    const rawErrMsg = err instanceof Error ? err.message : 'Unexpected Gemini gateway error';
    const normalized = rawErrMsg.toLowerCase();
    let statusCode = 502;
    let errorCode = 'GEMINI_GATEWAY_ERROR';
    let clientMessage = 'The AI tutor could not complete your request. Please retry in a moment.';

    if (normalized.includes('429') || normalized.includes('resource_exhausted') || normalized.includes('quota')) {
      statusCode = 429;
      errorCode = 'PROVIDER_QUOTA_EXCEEDED';
      clientMessage = 'Provider rate limit or quota reached temporarily. Please retry shortly.';
    } else if (normalized.includes('api_key') || normalized.includes('permission_denied') || normalized.includes('403')) {
      statusCode = 503;
      errorCode = 'PROVIDER_AUTH_ERROR';
      clientMessage = 'Server Gemini integration is not authorized for this environment.';
    } else if (normalized.includes('model') && normalized.includes('not found')) {
      statusCode = 502;
      errorCode = 'MODEL_UNAVAILABLE';
      clientMessage = `Configured model (${activeModel}) is unavailable.`;
    }

    recordSanitizedAIError({
      teacherId: teacher.id,
      statusCode,
      errorCode,
      message: rawErrMsg,
    });

    writeSseEvent(res, {
      type: 'error',
      errorCode,
      message: clientMessage,
      statusCode,
    });
    res.end();
  }
}
