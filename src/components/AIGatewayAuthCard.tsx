import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const AIGatewayAuthCard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    state,
    t,
    authSession,
    gatewayStatus,
    updateProfile,
    signInGoogleForAI,
    redeemAdultTesterCode,
    signOutGatewaySession,
  } = useApp();

  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isAdultConfirmed = state.profile.isAdultConfirmed;

  const handleGoogleSignIn = async () => {
    if (!isAdultConfirmed) {
      setFeedback({ type: 'err', text: t.aiChat.adultConfirmRequired });
      return;
    }
    setBusy(true);
    setFeedback(null);
    const res = await signInGoogleForAI();
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Google Sign-In failed.' });
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdultConfirmed) {
      setFeedback({ type: 'err', text: t.aiChat.adultConfirmRequired });
      return;
    }
    if (!inviteCode.trim()) return;
    setBusy(true);
    setFeedback(null);
    const res = await redeemAdultTesterCode(inviteCode.trim(), isAdultConfirmed);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Invalid invite code.' });
    } else {
      setInviteCode('');
      setFeedback({ type: 'ok', text: t.aiChat.gatewayStatusActive });
    }
  };

  if (authSession?.isApprovedAdultTester) {
    return (
      <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-[#10B981]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-semibold">
            {authSession.displayName}
            {authSession.email ? ` (${authSession.email})` : ''}
          </span>
          <span className="font-mono opacity-80">
            · {gatewayStatus?.usage.userUsed ?? 0}/{gatewayStatus?.usage.userLimit ?? 10}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void signOutGatewaySession()}
          className="text-xs underline text-slate-600 dark:text-slate-300 hover:text-[#EF4444]"
        >
          {t.aiChat.signOutSession}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border border-[#7C3AED]/30 bg-white dark:bg-[#171724] ${
        compact ? 'p-4 space-y-3' : 'p-5 sm:p-6 space-y-4'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/15 text-[#A78BFA] flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4" />
        </div>
        <div className="space-y-1 min-w-0">
          <div className="font-display font-semibold text-sm sm:text-base flex flex-wrap items-center gap-2">
            <span>{t.aiChat.authGateTitle}</span>
            {authSession && !authSession.isApprovedAdultTester && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-500">
                Allowlist pending
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.aiChat.authGateSubtitle}
          </p>
        </div>
      </div>

      <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-[#101019] border border-slate-200 dark:border-white/10 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={isAdultConfirmed}
          onChange={(e) => updateProfile({ isAdultConfirmed: e.target.checked })}
          className="accent-[#7C3AED] w-4 h-4 shrink-0"
        />
        <span className="font-medium text-slate-700 dark:text-slate-200">
          {t.aiChat.adultConfirmRequired}
        </span>
      </label>

      {authSession && !authSession.isApprovedAdultTester && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Signed in as <strong>{authSession.email ?? authSession.displayName}</strong>, which is not yet on the approved adult tester allowlist. Ask an admin to allowlist this email or enter a tester invite code below.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleGoogleSignIn()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          {t.aiChat.signInGoogle}
        </button>

        <form onSubmit={handleRedeemCode} className="flex gap-2">
          <div className="relative flex-1">
            <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder={t.aiChat.inviteCodePlaceholder}
              aria-label={t.aiChat.redeemInviteCode}
              className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-xs font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={busy || !inviteCode.trim()}
            className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-[#22D3EE]/40 text-[#22D3EE] hover:bg-[#22D3EE]/10 disabled:opacity-50 whitespace-nowrap"
          >
            {t.aiChat.unlockTesterBtn}
          </button>
        </form>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
            feedback.type === 'ok'
              ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
              : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{feedback.text}</span>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.aiChat.quotaWarningNote}</p>
    </div>
  );
};
