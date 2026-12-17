import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { apiFetchJson } from '../lib/aiClient';
import { useApp } from '../store/AppContext';

type ModelChoice = 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';

interface AdminOverviewResponse {
  geminiKeyConfigured: boolean;
  config: {
    emergencyKillSwitch: boolean;
    publicAccessEnabled: boolean;
    dailyPerUserQuota: number;
    dailyGlobalQuota: number;
    burstLimitPerMinute: number;
    maxInputChars: number;
    defaultModel: ModelChoice;
    allowedTesterEmails: string[];
    adminEmails: string[];
  };
  teachers: Array<{
    id: string;
    name: string;
    specialty: string;
    enabled: boolean;
    model: ModelChoice;
    defaultPromptSummary: string;
    systemInstructionOverride: string;
    dailyRequests: number;
  }>;
  testerAccessCodes: Array<{
    id: string;
    codeHint: string;
    label: string;
    active: boolean;
    createdAt: string;
    usedCount: number;
  }>;
  usage: {
    dateUTC: string;
    globalDailyCount: number;
    perTeacherDailyCounts: Record<string, number>;
    perModelDailyCounts: Record<string, number>;
    recentErrors: Array<{
      id: string;
      timestamp: string;
      teacherId: string;
      statusCode: number;
      errorCode: string;
      message: string;
    }>;
  };
}

export const AdminAIGovernancePanel: React.FC = () => {
  const {
    authSession,
    gatewayStatus,
    getActiveBearerToken,
    refreshGatewayStatus,
    signInGoogleForAI,
    claimAdminPasscode,
    loginAdminPasscode,
  } = useApp();

  const [passcode, setPasscode] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Editable config fields
  const [allowlistText, setAllowlistText] = useState('');
  const [newCodeLabel, setNewCodeLabel] = useState('');
  const [generatedPlainCode, setGeneratedPlainCode] = useState<string | null>(null);
  const [teacherDrafts, setTeacherDrafts] = useState<
    Record<string, { enabled: boolean; model: ModelChoice; systemInstructionOverride: string }>
  >({});

  const loadOverview = async () => {
    const token = await getActiveBearerToken();
    if (!token) return;
    setLoading(true);
    const res = await apiFetchJson<AdminOverviewResponse>('/api/admin/ai/overview', { token });
    setLoading(false);
    if (res.ok && res.data) {
      setOverview(res.data);
      setAllowlistText(res.data.config.allowedTesterEmails.join('\n'));
      const map: Record<string, { enabled: boolean; model: ModelChoice; systemInstructionOverride: string }> = {};
      for (const teacher of res.data.teachers) {
        map[teacher.id] = {
          enabled: teacher.enabled,
          model: teacher.model,
          systemInstructionOverride: teacher.systemInstructionOverride,
        };
      }
      setTeacherDrafts(map);
    } else {
      setFeedback({ type: 'err', text: res.error ?? 'Unable to load admin AI overview.' });
    }
  };

  useEffect(() => {
    if (authSession?.isAdmin) {
      void loadOverview();
    } else {
      setOverview(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authSession?.isAdmin, authSession?.token]);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    setAuthBusy(true);
    setAuthError(null);
    const res = gatewayStatus?.adminPasscodeConfigured
      ? await loginAdminPasscode(passcode)
      : await claimAdminPasscode(passcode);
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(res.error ?? 'Admin authentication failed.');
    } else {
      setPasscode('');
    }
  };

  const handleSaveConfigPatch = async (patch: Record<string, unknown>, successMsg: string) => {
    const token = await getActiveBearerToken();
    if (!token) return;
    const res = await apiFetchJson('/api/admin/ai/config', {
      method: 'PUT',
      token,
      body: patch,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Failed to update configuration.' });
      return;
    }
    setFeedback({ type: 'ok', text: successMsg });
    await Promise.all([loadOverview(), refreshGatewayStatus(token)]);
  };

  const handleSaveTeacher = async (teacherId: string) => {
    const token = await getActiveBearerToken();
    const draft = teacherDrafts[teacherId];
    if (!token || !draft) return;
    const res = await apiFetchJson(`/api/admin/ai/teachers/${teacherId}`, {
      method: 'PUT',
      token,
      body: draft,
    });
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? `Failed to update ${teacherId}.` });
      return;
    }
    setFeedback({ type: 'ok', text: `Saved settings for ${teacherId}.` });
    await Promise.all([loadOverview(), refreshGatewayStatus(token)]);
  };

  const handleGenerateInviteCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getActiveBearerToken();
    if (!token) return;
    const res = await apiFetchJson<{ ok: boolean; plainCodeOnce: string }>('/api/admin/ai/tester-codes', {
      method: 'POST',
      token,
      body: { label: newCodeLabel.trim() || 'Approved Adult Tester' },
    });
    if (!res.ok || !res.data) {
      setFeedback({ type: 'err', text: res.error ?? 'Could not create invite code.' });
      return;
    }
    setGeneratedPlainCode(res.data.plainCodeOnce);
    setNewCodeLabel('');
    setFeedback({ type: 'ok', text: 'Tester invite code generated (shown once below).' });
    await loadOverview();
  };

  const handleRevokeCode = async (codeId: string) => {
    const token = await getActiveBearerToken();
    if (!token) return;
    const res = await apiFetchJson(`/api/admin/ai/tester-codes/${codeId}`, {
      method: 'DELETE',
      token,
    });
    if (res.ok) {
      await loadOverview();
    }
  };

  const handleClearErrors = async () => {
    const token = await getActiveBearerToken();
    if (!token) return;
    const res = await apiFetchJson('/api/admin/ai/errors', { method: 'DELETE', token });
    if (res.ok) {
      setFeedback({ type: 'ok', text: 'AI error logs cleared.' });
      await loadOverview();
    }
  };

  if (!authSession?.isAdmin) {
    const configured = Boolean(gatewayStatus?.adminPasscodeConfigured);
    return (
      <div className="rounded-2xl border border-[#7C3AED]/30 bg-white dark:bg-[#171724] p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 text-[#A78BFA] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg">Server AI Gateway Admin Authentication</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Live AI teacher prompts, models, quotas, adult tester allowlists, and error logs are governed securely on the Express server. Sign in with the admin Google account or{' '}
              {configured ? 'enter the server admin passcode.' : 'claim an initial admin passcode (minimum 8 characters).'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <button
            type="button"
            disabled={authBusy}
            onClick={() => void signInGoogleForAI().then((r) => !r.ok && setAuthError(r.error ?? 'Failed'))}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50"
          >
            Sign in with Admin Google Account
          </button>

          <form onSubmit={handlePasscodeSubmit} className="flex gap-2">
            <input
              type="password"
              value={passcode}
              minLength={8}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder={configured ? 'Enter admin passcode...' : 'Set initial admin passcode (8+ chars)...'}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs"
            />
            <button
              type="submit"
              disabled={authBusy || passcode.trim().length < 8}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#22D3EE]/40 text-[#22D3EE] hover:bg-[#22D3EE]/10 disabled:opacity-50"
            >
              {configured ? 'Unlock Admin' : 'Claim Admin'}
            </button>
          </form>
        </div>

        {authError && (
          <div className="p-3 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 text-xs text-[#EF4444] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg">Live Server AI Gateway Governance</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            API secrets remain strictly on the server. Limits below are app-enforced safeguards and do not guarantee external free-tier quotas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs hover:border-[#7C3AED]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Stats
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
              : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {overview && (
        <>
          {/* Gateway Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] space-y-1">
              <div className="text-slate-500">Server Gemini Key</div>
              <div className={`font-mono font-bold text-sm ${overview.geminiKeyConfigured ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                {overview.geminiKeyConfigured ? 'Configured (Hidden)' : 'Missing GEMINI_API_KEY'}
              </div>
              <div className="text-[11px] text-slate-400">Default: {overview.config.defaultModel}</div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] space-y-1">
              <div className="text-slate-500">Global Daily Requests ({overview.usage.dateUTC})</div>
              <div className="font-mono font-bold text-xl">
                {overview.usage.globalDailyCount} / {overview.config.dailyGlobalQuota}
              </div>
              <div className="text-[11px] text-slate-400">
                Per student limit: {overview.config.dailyPerUserQuota}/day
              </div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] space-y-1">
              <div className="text-slate-500">Gateway Mode</div>
              <div className="font-mono font-bold text-sm text-[#22D3EE]">
                {overview.config.emergencyKillSwitch
                  ? 'EMERGENCY SHUTDOWN'
                  : overview.config.publicAccessEnabled
                  ? 'Public (Adult 18+)'
                  : 'Approved Adult Testers Only'}
              </div>
              <div className="text-[11px] text-slate-400">
                Burst cap: {overview.config.burstLimitPerMinute}/min
              </div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] space-y-1">
              <div className="text-slate-500">Logged AI Errors</div>
              <div className="font-mono font-bold text-xl text-[#F59E0B]">
                {overview.usage.recentErrors.length}
              </div>
              <div className="text-[11px] text-slate-400">Sanitized server entries</div>
            </div>
          </div>

          {/* Emergency Switch, Public Gate & Quota Controls */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-center justify-between p-4 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/5 cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-[#EF4444] flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    Emergency AI Shutdown Switch
                  </div>
                  <div className="text-xs text-slate-500">Immediately blocks all live Gemini gateway calls (503)</div>
                </div>
                <input
                  type="checkbox"
                  checked={overview.config.emergencyKillSwitch}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { emergencyKillSwitch: e.target.checked },
                      e.target.checked ? 'Emergency AI shutdown activated.' : 'Emergency shutdown lifted.'
                    )
                  }
                  className="accent-[#EF4444] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] cursor-pointer">
                <div>
                  <div className="text-sm font-semibold">Open Beyond Tester Allowlist</div>
                  <div className="text-xs text-slate-500">
                    Keep disabled until compliance, privacy, and provider quota checks are complete
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={overview.config.publicAccessEnabled}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { publicAccessEnabled: e.target.checked },
                      'Public AI gate setting updated.'
                    )
                  }
                  className="accent-[#7C3AED] w-4 h-4"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">Per-User Daily Limit</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={overview.config.dailyPerUserQuota}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { dailyPerUserQuota: Number(e.target.value) || 10 },
                      'Per-user daily quota updated.'
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Global Daily Limit</label>
                <input
                  type="number"
                  min={5}
                  max={2000}
                  value={overview.config.dailyGlobalQuota}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { dailyGlobalQuota: Number(e.target.value) || 100 },
                      'Global daily quota updated.'
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Burst Limit / Min</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={overview.config.burstLimitPerMinute}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { burstLimitPerMinute: Number(e.target.value) || 5 },
                      'Per-minute burst rate limit updated.'
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Max Input Chars</label>
                <input
                  type="number"
                  min={200}
                  max={4000}
                  step={100}
                  value={overview.config.maxInputChars}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { maxInputChars: Number(e.target.value) || 1500 },
                      'Max input length updated.'
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Default Gemini Model</label>
                <select
                  value={overview.config.defaultModel}
                  onChange={(e) =>
                    void handleSaveConfigPatch(
                      { defaultModel: e.target.value },
                      `Default model set to ${e.target.value}.`
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] font-mono"
                >
                  <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Fast / Default)</option>
                  <option value="gemini-4-hydrogen">gemini-4-hydrogen (Experimental)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Approved Adult Tester Allowlist & Invite Codes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-3">
              <h4 className="font-display font-semibold text-sm">Approved Adult Tester Emails (Allowlist)</h4>
              <p className="text-xs text-slate-500">
                One email per line. Admin emails are always included automatically.
              </p>
              <textarea
                rows={4}
                value={allowlistText}
                onChange={(e) => setAllowlistText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs font-mono"
              />
              <button
                type="button"
                onClick={() =>
                  void handleSaveConfigPatch(
                    {
                      allowedTesterEmails: allowlistText
                        .split(/[\n,]+/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                    'Approved adult tester allowlist saved.'
                  )
                }
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white"
              >
                Save Allowlist
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-3">
              <h4 className="font-display font-semibold text-sm flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#22D3EE]" />
                Adult Tester Invite Codes
              </h4>
              <form onSubmit={handleGenerateInviteCode} className="flex gap-2">
                <input
                  type="text"
                  value={newCodeLabel}
                  onChange={(e) => setNewCodeLabel(e.target.value)}
                  placeholder="Tester label (e.g. Cohort A)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#22D3EE] text-slate-950"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Generate Code
                </button>
              </form>

              {generatedPlainCode && (
                <div className="p-3 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="text-[11px] text-[#10B981] font-semibold">Copy now (shown once):</div>
                    <div className="font-mono font-bold text-sm">{generatedPlainCode}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void navigator.clipboard.writeText(generatedPlainCode)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#10B981] text-slate-950 font-semibold"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
              )}

              <div className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
                {overview.testerAccessCodes.length === 0 ? (
                  <div className="text-slate-500">No active tester codes created.</div>
                ) : (
                  overview.testerAccessCodes.map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold truncate">{c.codeHint} · {c.label}</div>
                        <div className="text-[11px] text-slate-500">Used: {c.usedCount}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRevokeCode(c.id)}
                        className="p-1 text-slate-400 hover:text-[#EF4444]"
                        title="Revoke code"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Per-Teacher Configuration (10 Specialized AI Teachers) */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-4">
            <h4 className="font-display font-semibold text-base">
              10 AI Teacher Configurations, Model Selection & System Instructions
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {overview.teachers.map((teacher) => {
                const draft = teacherDrafts[teacher.id] ?? {
                  enabled: teacher.enabled,
                  model: teacher.model,
                  systemInstructionOverride: teacher.systemInstructionOverride,
                };
                return (
                  <div
                    key={teacher.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019] space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-sm">{teacher.name}</div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {teacher.specialty} · Today: {teacher.dailyRequests} reqs
                        </div>
                      </div>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <span>Active</span>
                        <input
                          type="checkbox"
                          checked={draft.enabled}
                          onChange={(e) =>
                            setTeacherDrafts((prev) => ({
                              ...prev,
                              [teacher.id]: { ...draft, enabled: e.target.checked },
                            }))
                          }
                          className="accent-[#10B981] w-4 h-4"
                        />
                      </label>
                    </div>

                    <select
                      value={draft.model}
                      onChange={(e) =>
                        setTeacherDrafts((prev) => ({
                          ...prev,
                          [teacher.id]: { ...draft, model: e.target.value as ModelChoice },
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724] font-mono"
                    >
                      <option value="gemini-4-hydrogen">gemini-4-hydrogen</option>
                      <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite</option>
                    </select>

                    <textarea
                      rows={2}
                      value={draft.systemInstructionOverride}
                      onChange={(e) =>
                        setTeacherDrafts((prev) => ({
                          ...prev,
                          [teacher.id]: { ...draft, systemInstructionOverride: e.target.value },
                        }))
                      }
                      placeholder={`Optional extra instruction appended to: ${teacher.defaultPromptSummary.slice(0, 75)}...`}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#171724]"
                    />

                    <button
                      type="button"
                      onClick={() => void handleSaveTeacher(teacher.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#7C3AED] text-white font-semibold hover:bg-[#6D28D9]"
                    >
                      Save {teacher.name}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sanitized AI Error Logs */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-semibold text-sm">
                Server AI Error Logs ({overview.usage.recentErrors.length})
              </h4>
              {overview.usage.recentErrors.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleClearErrors()}
                  className="text-xs text-[#EF4444] hover:underline"
                >
                  Clear Logs
                </button>
              )}
            </div>
            {overview.usage.recentErrors.length === 0 ? (
              <div className="text-xs text-slate-500">No AI gateway errors recorded today.</div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-white/10 text-xs">
                {overview.usage.recentErrors.map((err) => (
                  <div key={err.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-semibold text-[#EF4444] mr-2">
                        {err.statusCode} · {err.errorCode}
                      </span>
                      <span className="font-mono text-[#A78BFA] mr-2">{err.teacherId}</span>
                      <span className="text-slate-600 dark:text-slate-300">{err.message}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      {new Date(err.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
