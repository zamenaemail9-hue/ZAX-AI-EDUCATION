import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CANONICAL_TEACHERS } from './teachersRegistry.ts';
import type { SupportedModel } from './teachersRegistry.ts';

export interface TeacherServerOverride {
  enabled: boolean;
  model: SupportedModel;
  systemInstructionOverride: string;
}

export interface TesterAccessCodeRecord {
  id: string;
  codeHash: string;
  codeHint: string;
  label: string;
  active: boolean;
  createdAt: string;
  usedCount: number;
}

export interface AIErrorLogEntry {
  id: string;
  timestamp: string;
  teacherId: string;
  statusCode: number;
  errorCode: string;
  message: string;
}

export interface AIGatewayServerConfig {
  emergencyKillSwitch: boolean;
  publicAccessEnabled: boolean;
  dailyPerUserQuota: number;
  dailyGlobalQuota: number;
  burstLimitPerMinute: number;
  maxInputChars: number;
  defaultModel: SupportedModel;
  allowedTesterEmails: string[];
  adminEmails: string[];
  testerAccessCodes: TesterAccessCodeRecord[];
  teacherOverrides: Record<string, TeacherServerOverride>;
}

export interface AIGatewayUsageState {
  dateUTC: string;
  globalDailyCount: number;
  perUserDailyCounts: Record<string, number>;
  perTeacherDailyCounts: Record<string, number>;
  perModelDailyCounts: Record<string, number>;
  recentErrors: AIErrorLogEntry[];
}

export interface GatewayStoreSchema {
  config: AIGatewayServerConfig;
  usage: AIGatewayUsageState;
  adminPasscodeHash: string | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'ai-gateway-store.json');
const SEED_OWNER_EMAIL = 'zaxriddinbek15@gmail.com';

function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultTeacherOverrides(): Record<string, TeacherServerOverride> {
  const map: Record<string, TeacherServerOverride> = {};
  for (const t of CANONICAL_TEACHERS) {
    map[t.id] = {
      enabled: true,
      model: 'gemini-3.5-flash-lite',
      systemInstructionOverride: '',
    };
  }
  return map;
}

function createDefaultStore(): GatewayStoreSchema {
  return {
    config: {
      emergencyKillSwitch: false,
      publicAccessEnabled: false,
      dailyPerUserQuota: 10,
      dailyGlobalQuota: 100,
      burstLimitPerMinute: 5,
      maxInputChars: 1500,
      defaultModel: 'gemini-3.5-flash-lite',
      allowedTesterEmails: [SEED_OWNER_EMAIL],
      adminEmails: [SEED_OWNER_EMAIL],
      testerAccessCodes: [],
      teacherOverrides: defaultTeacherOverrides(),
    },
    usage: {
      dateUTC: utcToday(),
      globalDailyCount: 0,
      perUserDailyCounts: {},
      perTeacherDailyCounts: {},
      perModelDailyCounts: {},
      recentErrors: [],
    },
    adminPasscodeHash: null,
  };
}

let cachedStore: GatewayStoreSchema | null = null;
const burstWindowByUser = new Map<string, number[]>();

function ensureStoreLoaded(): GatewayStoreSchema {
  if (!cachedStore) {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw) as Partial<GatewayStoreSchema>;
        const defaults = createDefaultStore();
        const mergedOverrides = {
          ...defaults.config.teacherOverrides,
          ...(parsed.config?.teacherOverrides ?? {}),
        };
        cachedStore = {
          config: {
            ...defaults.config,
            ...(parsed.config ?? {}),
            allowedTesterEmails: Array.isArray(parsed.config?.allowedTesterEmails)
              ? Array.from(
                  new Set([
                    SEED_OWNER_EMAIL,
                    ...parsed.config.allowedTesterEmails.map((e) => e.trim().toLowerCase()).filter(Boolean),
                  ])
                )
              : defaults.config.allowedTesterEmails,
            adminEmails: Array.isArray(parsed.config?.adminEmails)
              ? Array.from(
                  new Set([
                    SEED_OWNER_EMAIL,
                    ...parsed.config.adminEmails.map((e) => e.trim().toLowerCase()).filter(Boolean),
                  ])
                )
              : defaults.config.adminEmails,
            testerAccessCodes: Array.isArray(parsed.config?.testerAccessCodes)
              ? parsed.config.testerAccessCodes
              : [],
            teacherOverrides: mergedOverrides,
          },
          usage: {
            ...defaults.usage,
            ...(parsed.usage ?? {}),
            perUserDailyCounts: parsed.usage?.perUserDailyCounts ?? {},
            perTeacherDailyCounts: parsed.usage?.perTeacherDailyCounts ?? {},
            perModelDailyCounts: parsed.usage?.perModelDailyCounts ?? {},
            recentErrors: Array.isArray(parsed.usage?.recentErrors)
              ? parsed.usage.recentErrors.slice(0, 50)
              : [],
          },
          adminPasscodeHash: typeof parsed.adminPasscodeHash === 'string' ? parsed.adminPasscodeHash : null,
        };
      } else {
        cachedStore = createDefaultStore();
        persistStore(cachedStore);
      }
    } catch {
      cachedStore = createDefaultStore();
    }
  }

  // Daily UTC reset check
  const today = utcToday();
  if (cachedStore.usage.dateUTC !== today) {
    cachedStore.usage = {
      dateUTC: today,
      globalDailyCount: 0,
      perUserDailyCounts: {},
      perTeacherDailyCounts: {},
      perModelDailyCounts: {},
      recentErrors: cachedStore.usage.recentErrors.slice(0, 50),
    };
    persistStore(cachedStore);
  }

  return cachedStore;
}

function persistStore(store: GatewayStoreSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${STORE_PATH}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmp, STORE_PATH);
  } catch (err) {
    console.error('[ZAX Store] Failed to persist gateway store:', err instanceof Error ? err.message : 'unknown');
  }
}

export function getGatewayStore(): GatewayStoreSchema {
  return ensureStoreLoaded();
}

export function updateGatewayStore(mutator: (draft: GatewayStoreSchema) => void): GatewayStoreSchema {
  const store = ensureStoreLoaded();
  mutator(store);
  persistStore(store);
  return store;
}

export function checkAndReserveBurstWindow(userKey: string, maxPerMinute: number): { ok: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const cutoff = now - 60_000;
  const existing = (burstWindowByUser.get(userKey) ?? []).filter((ts) => ts > cutoff);
  if (existing.length >= maxPerMinute) {
    const oldest = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + 60_000 - now) / 1000));
    burstWindowByUser.set(userKey, existing);
    return { ok: false, retryAfterSec };
  }
  existing.push(now);
  burstWindowByUser.set(userKey, existing);
  return { ok: true };
}

export function checkUserAndGlobalQuota(userKey: string): {
  allowed: boolean;
  reason?: 'user_quota' | 'global_quota';
  userUsed: number;
  userLimit: number;
  globalUsed: number;
  globalLimit: number;
} {
  const store = ensureStoreLoaded();
  const userUsed = store.usage.perUserDailyCounts[userKey] ?? 0;
  const userLimit = store.config.dailyPerUserQuota;
  const globalUsed = store.usage.globalDailyCount;
  const globalLimit = store.config.dailyGlobalQuota;

  if (globalUsed >= globalLimit) {
    return { allowed: false, reason: 'global_quota', userUsed, userLimit, globalUsed, globalLimit };
  }
  if (userUsed >= userLimit) {
    return { allowed: false, reason: 'user_quota', userUsed, userLimit, globalUsed, globalLimit };
  }
  return { allowed: true, userUsed, userLimit, globalUsed, globalLimit };
}

export function incrementUsageCounters(userKey: string, teacherId: string, model: SupportedModel): {
  userUsed: number;
  userLimit: number;
  globalUsed: number;
  globalLimit: number;
} {
  const store = updateGatewayStore((s) => {
    s.usage.globalDailyCount += 1;
    s.usage.perUserDailyCounts[userKey] = (s.usage.perUserDailyCounts[userKey] ?? 0) + 1;
    s.usage.perTeacherDailyCounts[teacherId] = (s.usage.perTeacherDailyCounts[teacherId] ?? 0) + 1;
    s.usage.perModelDailyCounts[model] = (s.usage.perModelDailyCounts[model] ?? 0) + 1;
  });

  return {
    userUsed: store.usage.perUserDailyCounts[userKey] ?? 0,
    userLimit: store.config.dailyPerUserQuota,
    globalUsed: store.usage.globalDailyCount,
    globalLimit: store.config.dailyGlobalQuota,
  };
}

export function recordSanitizedAIError(params: {
  teacherId: string;
  statusCode: number;
  errorCode: string;
  message: string;
}): void {
  const safeMsg = params.message.replace(/AIza[A-Za-z0-9_-]{10,}/g, '[REDACTED]').slice(0, 240);
  updateGatewayStore((s) => {
    s.usage.recentErrors = [
      {
        id: `err-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        timestamp: new Date().toISOString(),
        teacherId: params.teacherId,
        statusCode: params.statusCode,
        errorCode: params.errorCode,
        message: safeMsg,
      },
      ...s.usage.recentErrors,
    ].slice(0, 50);
  });
}

export function hashSecret(raw: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(raw, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifySecretHash(raw: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = crypto.scryptSync(raw, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
