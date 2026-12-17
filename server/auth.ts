import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import {
  getGatewayStore,
  hashSecret,
  timingSafeEqualStrings,
  updateGatewayStore,
  verifySecretHash,
} from './store.ts';

export interface VerifiedCaller {
  userKey: string;
  displayName: string;
  email: string | null;
  authSource: 'firebase' | 'tester-code' | 'admin-passcode';
  isAdmin: boolean;
  isApprovedAdultTester: boolean;
}

interface SignedSessionPayload {
  sub: string;
  displayName: string;
  email: string | null;
  authSource: 'tester-code' | 'admin-passcode';
  isAdmin: boolean;
  exp: number;
}

let cachedFirebaseProjectId: string | null = null;
let firebaseAuthReady = false;
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : EPHEMERAL_SESSION_SECRET;
}

function initFirebaseAdminIfConfigured(): void {
  if (firebaseAuthReady) return;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
      if (parsed.projectId) {
        cachedFirebaseProjectId = parsed.projectId;
        if (getApps().length === 0) {
          initializeApp({ projectId: parsed.projectId });
        }
        firebaseAuthReady = true;
      }
    }
  } catch (err) {
    console.warn(
      '[ZAX Auth] Firebase Admin init skipped:',
      err instanceof Error ? err.message : 'unknown'
    );
  }
}

export function getFirebaseProjectId(): string | null {
  initFirebaseAdminIfConfigured();
  return cachedFirebaseProjectId;
}

export function issueSessionToken(params: {
  sub: string;
  displayName: string;
  email: string | null;
  authSource: 'tester-code' | 'admin-passcode';
  isAdmin: boolean;
  ttlHours?: number;
}): { token: string; expiresAt: string } {
  const ttlMs = (params.ttlHours ?? 12) * 3600 * 1000;
  const payload: SignedSessionPayload = {
    sub: params.sub,
    displayName: params.displayName,
    email: params.email,
    authSource: params.authSource,
    isAdmin: params.isAdmin,
    exp: Date.now() + ttlMs,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  return {
    token: `zaxsess.${payloadB64}.${sig}`,
    expiresAt: new Date(payload.exp).toISOString(),
  };
}

function verifyServerSessionToken(token: string): SignedSessionPayload | null {
  if (!token.startsWith('zaxsess.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');
  if (!timingSafeEqualStrings(sig, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as SignedSessionPayload;
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

export async function verifyCallerFromRequest(req: Request): Promise<VerifiedCaller | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const store = getGatewayStore();

  // 1. Check server-signed session token first
  if (token.startsWith('zaxsess.')) {
    const session = verifyServerSessionToken(token);
    if (!session) return null;
    return {
      userKey: session.sub,
      displayName: session.displayName,
      email: session.email,
      authSource: session.authSource,
      isAdmin: session.isAdmin,
      isApprovedAdultTester: true,
    };
  }

  // 2. Otherwise verify Firebase ID token (zero IAM required)
  initFirebaseAdminIfConfigured();
  if (!firebaseAuthReady) return null;

  try {
    const decoded = await getAuth().verifyIdToken(token);
    const email = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : null;
    const isAdmin = Boolean(email && store.config.adminEmails.includes(email));
    const isAllowedEmail = Boolean(email && store.config.allowedTesterEmails.includes(email));
    const isApprovedAdultTester =
      isAdmin || isAllowedEmail || store.config.publicAccessEnabled;

    return {
      userKey: `fb:${decoded.uid}`,
      displayName:
        (typeof decoded.name === 'string' && decoded.name.trim()) ||
        email ||
        'Authenticated Learner',
      email,
      authSource: 'firebase',
      isAdmin,
      isApprovedAdultTester,
    };
  } catch {
    return null;
  }
}

export function hasEnvAdminPasscode(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE?.trim());
}

export function isAdminPasscodeConfigured(): boolean {
  const store = getGatewayStore();
  return hasEnvAdminPasscode() || Boolean(store.adminPasscodeHash);
}

export function claimInitialAdminPasscode(passcode: string): { ok: boolean; error?: string } {
  if (isAdminPasscodeConfigured()) {
    return { ok: false, error: 'Admin passcode is already configured.' };
  }
  const trimmed = passcode.trim();
  if (trimmed.length < 8) {
    return { ok: false, error: 'Admin passcode must be at least 8 characters.' };
  }
  const hashed = hashSecret(trimmed);
  updateGatewayStore((s) => {
    s.adminPasscodeHash = hashed;
  });
  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const candidate = passcode.trim();
  if (!candidate) return false;
  if (envPass) {
    return timingSafeEqualStrings(candidate, envPass);
  }
  const store = getGatewayStore();
  if (!store.adminPasscodeHash) return false;
  return verifySecretHash(candidate, store.adminPasscodeHash);
}

export function verifyTesterInviteCode(rawCode: string): {
  ok: boolean;
  codeId?: string;
  label?: string;
} {
  const normalized = rawCode.trim();
  if (!normalized) return { ok: false };
  const store = getGatewayStore();
  for (const entry of store.config.testerAccessCodes) {
    if (entry.active && verifySecretHash(normalized, entry.codeHash)) {
      updateGatewayStore((s) => {
        const target = s.config.testerAccessCodes.find((c) => c.id === entry.id);
        if (target) target.usedCount += 1;
      });
      return { ok: true, codeId: entry.id, label: entry.label };
    }
  }
  return { ok: false };
}

export function isSafeRequestOrigin(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers.host;
  const appUrl = process.env.APP_URL?.trim();
  try {
    const parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host === host) return true;
    if (appUrl) {
      const parsedApp = new URL(appUrl);
      if (parsedApp.origin === parsedOrigin.origin) return true;
    }
    if (
      parsedOrigin.hostname === 'localhost' ||
      parsedOrigin.hostname === '127.0.0.1'
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}
