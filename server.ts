import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  claimInitialAdminPasscode,
  getFirebaseProjectId,
  hasEnvAdminPasscode,
  isAdminPasscodeConfigured,
  isSafeRequestOrigin,
  issueSessionToken,
  verifyAdminPasscode,
  verifyCallerFromRequest,
  verifyTesterInviteCode,
} from './server/auth.ts';
import {
  handleGatewayChatStream,
  isGeminiKeyConfigured,
} from './server/geminiGateway.ts';
import {
  checkUserAndGlobalQuota,
  getGatewayStore,
  hashSecret,
  updateGatewayStore,
} from './server/store.ts';
import {
  ALLOWED_MODELS,
  CANONICAL_TEACHERS,
  TEACHER_BY_ID,
} from './server/teachersRegistry.ts';
import type { SupportedModel } from './server/teachersRegistry.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Public non-secret health check
app.get('/api/health', (_req, res) => {
  const store = getGatewayStore();
  res.json({
    ok: true,
    geminiKeyConfigured: isGeminiKeyConfigured(),
    firebaseProjectId: getFirebaseProjectId(),
    emergencyKillSwitch: store.config.emergencyKillSwitch,
    publicAccessEnabled: store.config.publicAccessEnabled,
    dateUTC: store.usage.dateUTC,
  });
});

// Auth & Session Readiness
app.get('/api/auth/session', async (req, res) => {
  const store = getGatewayStore();
  const caller = await verifyCallerFromRequest(req);
  const userKey = caller?.userKey ?? 'anonymous';
  const quota = caller
    ? checkUserAndGlobalQuota(userKey)
    : {
        allowed: false,
        userUsed: 0,
        userLimit: store.config.dailyPerUserQuota,
        globalUsed: store.usage.globalDailyCount,
        globalLimit: store.config.dailyGlobalQuota,
      };

  res.json({
    authenticated: Boolean(caller),
    hasEnvAdminPasscode: hasEnvAdminPasscode(),
    adminPasscodeConfigured: isAdminPasscodeConfigured(),
    geminiKeyConfigured: isGeminiKeyConfigured(),
    emergencyKillSwitch: store.config.emergencyKillSwitch,
    publicAccessEnabled: store.config.publicAccessEnabled,
    caller: caller
      ? {
          userKey: caller.userKey,
          displayName: caller.displayName,
          email: caller.email,
          authSource: caller.authSource,
          isAdmin: caller.isAdmin,
          isApprovedAdultTester: caller.isApprovedAdultTester,
        }
      : null,
    quota: {
      userUsed: quota.userUsed,
      userLimit: quota.userLimit,
      globalUsed: quota.globalUsed,
      globalLimit: quota.globalLimit,
      burstLimitPerMinute: store.config.burstLimitPerMinute,
      maxInputChars: store.config.maxInputChars,
    },
  });
});

app.post('/api/auth/admin-claim', (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const passcode = typeof body.passcode === 'string' ? body.passcode : '';
  const result = claimInitialAdminPasscode(passcode);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  const session = issueSessionToken({
    sub: 'admin:local-console',
    displayName: 'ZAX Admin',
    email: null,
    authSource: 'admin-passcode',
    isAdmin: true,
    ttlHours: 12,
  });
  res.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
    caller: {
      userKey: 'admin:local-console',
      displayName: 'ZAX Admin',
      email: null,
      authSource: 'admin-passcode',
      isAdmin: true,
      isApprovedAdultTester: true,
    },
  });
});

app.post('/api/auth/admin-login', (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const passcode = typeof body.passcode === 'string' ? body.passcode : '';
  if (!verifyAdminPasscode(passcode)) {
    res.status(401).json({ error: 'Invalid admin passcode.' });
    return;
  }
  const session = issueSessionToken({
    sub: 'admin:local-console',
    displayName: 'ZAX Admin',
    email: null,
    authSource: 'admin-passcode',
    isAdmin: true,
    ttlHours: 12,
  });
  res.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
    caller: {
      userKey: 'admin:local-console',
      displayName: 'ZAX Admin',
      email: null,
      authSource: 'admin-passcode',
      isAdmin: true,
      isApprovedAdultTester: true,
    },
  });
});

app.post('/api/auth/tester-code', (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const code = typeof body.code === 'string' ? body.code : '';
  const isAdultConfirmed = body.isAdultConfirmed === true;
  if (!isAdultConfirmed) {
    res.status(403).json({ error: 'Adult 18+ confirmation is required.' });
    return;
  }
  const verified = verifyTesterInviteCode(code);
  if (!verified.ok || !verified.codeId) {
    res.status(401).json({ error: 'Invalid or inactive adult tester invite code.' });
    return;
  }
  const session = issueSessionToken({
    sub: `tester:${verified.codeId}`,
    displayName: verified.label ? `Tester (${verified.label})` : 'Approved Adult Tester',
    email: null,
    authSource: 'tester-code',
    isAdmin: false,
    ttlHours: 12,
  });
  res.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
    caller: {
      userKey: `tester:${verified.codeId}`,
      displayName: verified.label ? `Tester (${verified.label})` : 'Approved Adult Tester',
      email: null,
      authSource: 'tester-code',
      isAdmin: false,
      isApprovedAdultTester: true,
    },
  });
});

// Shared AI Gateway Status for Teachers & Contextual Drawer
app.get('/api/ai/status', async (req, res) => {
  const store = getGatewayStore();
  const caller = await verifyCallerFromRequest(req);
  const quota = caller
    ? checkUserAndGlobalQuota(caller.userKey)
    : {
        allowed: false,
        userUsed: 0,
        userLimit: store.config.dailyPerUserQuota,
        globalUsed: store.usage.globalDailyCount,
        globalLimit: store.config.dailyGlobalQuota,
      };

  const teachers: Record<string, { enabled: boolean; model: SupportedModel }> = {};
  for (const t of CANONICAL_TEACHERS) {
    const ov = store.config.teacherOverrides[t.id];
    teachers[t.id] = {
      enabled: ov?.enabled ?? true,
      model: ov?.model ?? store.config.defaultModel,
    };
  }

  res.json({
    geminiKeyConfigured: isGeminiKeyConfigured(),
    emergencyKillSwitch: store.config.emergencyKillSwitch,
    publicAccessEnabled: store.config.publicAccessEnabled,
    authenticated: Boolean(caller),
    isAdmin: caller?.isAdmin ?? false,
    isApprovedAdultTester: caller?.isApprovedAdultTester ?? false,
    usage: {
      userUsed: quota.userUsed,
      userLimit: quota.userLimit,
      globalUsed: quota.globalUsed,
      globalLimit: quota.globalLimit,
      burstLimitPerMinute: store.config.burstLimitPerMinute,
      maxInputChars: store.config.maxInputChars,
      dateUTC: store.usage.dateUTC,
    },
    teachers,
  });
});

// Single Unified AI Gateway Endpoint (SSE) for all 10 Specialized Teachers
app.post('/api/ai/chat', async (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Cross-origin request rejected.', errorCode: 'INVALID_ORIGIN' });
    return;
  }
  const caller = await verifyCallerFromRequest(req);
  if (!caller) {
    res.status(401).json({
      error:
        'Authentication required. Sign in with an approved Google account or enter an adult tester invite code.',
      errorCode: 'AUTH_REQUIRED',
    });
    return;
  }
  await handleGatewayChatStream(req, res, caller);
});

// Admin Middleware
async function requireAdmin(
  req: express.Request,
  res: express.Response
): Promise<boolean> {
  const caller = await verifyCallerFromRequest(req);
  if (!caller || !caller.isAdmin) {
    res.status(403).json({ error: 'Admin authorization required.' });
    return false;
  }
  return true;
}

// Admin AI Governance Overview (never leaks secret API keys or hashes)
app.get('/api/admin/ai/overview', async (req, res) => {
  if (!(await requireAdmin(req, res))) return;
  const store = getGatewayStore();

  res.json({
    geminiKeyConfigured: isGeminiKeyConfigured(),
    config: {
      emergencyKillSwitch: store.config.emergencyKillSwitch,
      publicAccessEnabled: store.config.publicAccessEnabled,
      dailyPerUserQuota: store.config.dailyPerUserQuota,
      dailyGlobalQuota: store.config.dailyGlobalQuota,
      burstLimitPerMinute: store.config.burstLimitPerMinute,
      maxInputChars: store.config.maxInputChars,
      defaultModel: store.config.defaultModel,
      allowedTesterEmails: store.config.allowedTesterEmails,
      adminEmails: store.config.adminEmails,
    },
    teachers: CANONICAL_TEACHERS.map((t) => {
      const ov = store.config.teacherOverrides[t.id];
      return {
        id: t.id,
        name: t.name,
        specialty: t.specialty,
        enabled: ov?.enabled ?? true,
        model: ov?.model ?? store.config.defaultModel,
        defaultPromptSummary: t.baseInstruction,
        systemInstructionOverride: ov?.systemInstructionOverride ?? '',
        dailyRequests: store.usage.perTeacherDailyCounts[t.id] ?? 0,
      };
    }),
    testerAccessCodes: store.config.testerAccessCodes.map((c) => ({
      id: c.id,
      codeHint: c.codeHint,
      label: c.label,
      active: c.active,
      createdAt: c.createdAt,
      usedCount: c.usedCount,
    })),
    usage: store.usage,
  });
});

app.put('/api/admin/ai/config', async (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid origin.' });
    return;
  }
  if (!(await requireAdmin(req, res))) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const updated = updateGatewayStore((s) => {
    if (typeof body.emergencyKillSwitch === 'boolean') {
      s.config.emergencyKillSwitch = body.emergencyKillSwitch;
    }
    if (typeof body.publicAccessEnabled === 'boolean') {
      s.config.publicAccessEnabled = body.publicAccessEnabled;
    }
    if (typeof body.dailyPerUserQuota === 'number' && Number.isFinite(body.dailyPerUserQuota)) {
      s.config.dailyPerUserQuota = Math.min(100, Math.max(1, Math.round(body.dailyPerUserQuota)));
    }
    if (typeof body.dailyGlobalQuota === 'number' && Number.isFinite(body.dailyGlobalQuota)) {
      s.config.dailyGlobalQuota = Math.min(2000, Math.max(5, Math.round(body.dailyGlobalQuota)));
    }
    if (typeof body.burstLimitPerMinute === 'number' && Number.isFinite(body.burstLimitPerMinute)) {
      s.config.burstLimitPerMinute = Math.min(30, Math.max(1, Math.round(body.burstLimitPerMinute)));
    }
    if (typeof body.maxInputChars === 'number' && Number.isFinite(body.maxInputChars)) {
      s.config.maxInputChars = Math.min(4000, Math.max(200, Math.round(body.maxInputChars)));
    }
    if (
      typeof body.defaultModel === 'string' &&
      ALLOWED_MODELS.includes(body.defaultModel as SupportedModel)
    ) {
      s.config.defaultModel = body.defaultModel as SupportedModel;
    }
    if (Array.isArray(body.allowedTesterEmails)) {
      const cleaned = body.allowedTesterEmails
        .filter((e): e is string => typeof e === 'string')
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.includes('@') && e.length <= 120);
      s.config.allowedTesterEmails = Array.from(new Set([...s.config.adminEmails, ...cleaned]));
    }
  });

  res.json({ ok: true, config: updated.config });
});

app.put('/api/admin/ai/teachers/:teacherId', async (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid origin.' });
    return;
  }
  if (!(await requireAdmin(req, res))) return;

  const teacherId = req.params.teacherId;
  if (!TEACHER_BY_ID.has(teacherId)) {
    res.status(404).json({ error: 'Teacher not found.' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const updated = updateGatewayStore((s) => {
    const existing = s.config.teacherOverrides[teacherId] ?? {
      enabled: true,
      model: s.config.defaultModel,
      systemInstructionOverride: '',
    };
    if (typeof body.enabled === 'boolean') {
      existing.enabled = body.enabled;
    }
    if (typeof body.model === 'string' && ALLOWED_MODELS.includes(body.model as SupportedModel)) {
      existing.model = body.model as SupportedModel;
    }
    if (typeof body.systemInstructionOverride === 'string') {
      existing.systemInstructionOverride = body.systemInstructionOverride.trim().slice(0, 1200);
    }
    s.config.teacherOverrides[teacherId] = existing;
  });

  res.json({ ok: true, teacher: updated.config.teacherOverrides[teacherId] });
});

app.post('/api/admin/ai/tester-codes', async (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid origin.' });
    return;
  }
  if (!(await requireAdmin(req, res))) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const label =
    typeof body.label === 'string' && body.label.trim()
      ? body.label.trim().slice(0, 60)
      : 'Approved Adult Tester';
  const rawCode = `ZAX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const codeRecord = {
    id: `code-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    codeHash: hashSecret(rawCode),
    codeHint: `${rawCode.slice(0, 6)}••••${rawCode.slice(-2)}`,
    label,
    active: true,
    createdAt: new Date().toISOString(),
    usedCount: 0,
  };

  updateGatewayStore((s) => {
    s.config.testerAccessCodes = [codeRecord, ...s.config.testerAccessCodes].slice(0, 50);
  });

  res.status(201).json({
    ok: true,
    plainCodeOnce: rawCode,
    record: {
      id: codeRecord.id,
      codeHint: codeRecord.codeHint,
      label: codeRecord.label,
      active: codeRecord.active,
      createdAt: codeRecord.createdAt,
      usedCount: codeRecord.usedCount,
    },
  });
});

app.delete('/api/admin/ai/tester-codes/:codeId', async (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid origin.' });
    return;
  }
  if (!(await requireAdmin(req, res))) return;

  const codeId = req.params.codeId;
  updateGatewayStore((s) => {
    s.config.testerAccessCodes = s.config.testerAccessCodes.filter((c) => c.id !== codeId);
  });
  res.json({ ok: true });
});

app.delete('/api/admin/ai/errors', async (req, res) => {
  if (!isSafeRequestOrigin(req)) {
    res.status(403).json({ error: 'Invalid origin.' });
    return;
  }
  if (!(await requireAdmin(req, res))) return;

  updateGatewayStore((s) => {
    s.usage.recentErrors = [];
  });
  res.json({ ok: true });
});

// Mount Vite in dev or static dist in production
async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build missing. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[ZAX AI EDUCATION] Server running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`
    );
  });
}

startServer().catch((err) => {
  console.error('[ZAX Server] Fatal startup error:', err);
  process.exit(1);
});
