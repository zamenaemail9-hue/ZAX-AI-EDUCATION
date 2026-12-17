import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Download, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Language } from '../types';
import { AppShell } from '../components/Layout';
import { BrandLogo } from '../components/BrandLogo';
import { AIGatewayAuthCard } from '../components/AIGatewayAuthCard';

export const AuthPreviewPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const { state, updateProfile, authSession } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState(state.profile.displayName);

  useEffect(() => {
    if (authSession?.displayName && state.profile.displayName === 'Adult Learner') {
      setName(authSession.displayName);
    } else {
      setName(state.profile.displayName);
    }
  }, [state.profile.displayName, authSession?.displayName]);

  const handleEnterWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ displayName: name.trim() || authSession?.displayName || 'Adult Learner' });
    navigate(state.profile.onboardingCompleted ? '/dashboard' : '/onboarding');
  };

  return (
    <div className="min-h-screen bg-[#09090F] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#171724] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link to="/" className="text-xs text-slate-400 hover:text-white">
            Home
          </Link>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display font-bold text-2xl">
            {mode === 'login' ? 'Sign In & AI Tester Access' : 'Create Profile & Tester Session'}
          </h1>
          <p className="text-xs text-slate-300 leading-relaxed">
            Learning progress is stored locally in your browser. Authenticate below with an approved Google account or adult tester invite code to unlock the 10 live Gemini AI teachers.
          </p>
        </div>

        <AIGatewayAuthCard compact />

        <form onSubmit={handleEnterWorkspace} className="space-y-4 pt-2 border-t border-white/10">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#101019] text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
          >
            Continue to Workspace
          </button>
        </form>

        <div className="text-xs text-slate-400 flex items-center justify-between pt-2 border-t border-white/10">
          <span>{mode === 'login' ? 'New here?' : 'Already have a profile?'}</span>
          <Link to={mode === 'login' ? '/register' : '/login'} className="text-[#A78BFA] hover:underline">
            {mode === 'login' ? 'Switch to Setup' : 'Switch to Sign In'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ProfileSettingsPage: React.FC = () => {
  const { state, t, language, setLanguage, theme, setTheme, updateProfile, exportAllData, resetAllData } = useApp();
  const [displayName, setDisplayName] = useState(state.profile.displayName);
  const [targetScore, setTargetScore] = useState(state.profile.targetScore);
  const [savedFlag, setSavedFlag] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDisplayName(state.profile.displayName);
    setTargetScore(state.profile.targetScore);
  }, [state.profile.displayName, state.profile.targetScore]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ displayName: displayName.trim() || 'Adult Learner', targetScore });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2000);
  };

  const handleExport = () => {
    const json = exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zax-ai-education-local-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell title={t.nav.settings}>
      <div className="max-w-3xl mx-auto space-y-6">
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg">{t.nav.profile} & Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Target Score</label>
              <input
                type="text"
                value={targetScore}
                onChange={(e) => setTargetScore(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">{t.common.language}</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
              >
                <option value="uz">O'zbekcha (Lotin)</option>
                <option value="en">English</option>
                <option value="ru">Русский</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Appearance</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm"
              >
                <option value="dark">{t.common.darkMode}</option>
                <option value="light">{t.common.lightMode}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#7C3AED] text-white">
              {t.common.save}
            </button>
            {savedFlag && <span className="text-xs text-[#10B981]">{t.common.saved}</span>}
          </div>
        </form>

        <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
          <h3 className="font-display font-semibold text-base">Local Data Management</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export your localStorage learning progress as JSON or reset all local browser records.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
            >
              <Download className="w-3.5 h-3.5" />
              Export Local JSON
            </button>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-[#EF4444]/40 text-[#EF4444]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Local Data
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAllData();
                    setConfirmReset(false);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#EF4444] text-white"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Confirm Wipe Local Storage
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-white/15"
                >
                  {t.common.cancel}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export const NotificationsPage: React.FC = () => {
  const { state, language, t, markNotificationRead } = useApp();
  return (
    <AppShell title={t.nav.notifications}>
      <div className="max-w-2xl mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] divide-y divide-slate-200 dark:divide-white/10">
        {state.notifications.map((n) => (
          <div key={n.id} className="p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Bell className="w-4 h-4 text-[#A78BFA] mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-semibold">{n.localizedTitle?.[language] ?? n.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {n.localizedMessage?.[language] ?? n.message}
                </p>
              </div>
            </div>
            {!n.read && (
              <button
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className="text-xs text-[#7C3AED] dark:text-[#A78BFA] font-medium whitespace-nowrap"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
};

export const LegalAndContactPage: React.FC<{ page: 'privacy' | 'terms' | 'contact' | 'pricing' }> = ({ page }) => {
  const { t } = useApp();
  const titleMap = {
    privacy: t.landing.privacy,
    terms: t.landing.terms,
    contact: t.landing.contact,
    pricing: t.nav.pricing,
  };

  return (
    <AppShell title={titleMap[page]}>
      <div className="max-w-3xl mx-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-xs text-[#A78BFA]">
          <ShieldCheck className="w-4 h-4" />
          <span>ZAX AI OFFICE · {titleMap[page]}</span>
        </div>
        <h2 className="font-display font-bold text-2xl">{titleMap[page]}</h2>
        {page === 'privacy' && (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              In this local frontend preview, ZAX AI EDUCATION stores only non-sensitive study progress, language preferences, and practice drafts inside your browser localStorage.
            </p>
            <p>
              No audio recordings, essays, or personal identifiers are uploaded to external servers or unpaid AI APIs. You may export or delete your local records at any time from Settings.
            </p>
          </div>
        )}
        {page === 'terms' && (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              ZAX AI EDUCATION is an adult-only (18+) educational preparation platform operated by ZAX AI OFFICE. All practice scores and progress estimates are unofficial study aids.
            </p>
            <p>
              ZAX AI EDUCATION is an independent product and is not affiliated with, endorsed by, or officially connected to IELTS, TOEFL, SAT, or CEFR examination bodies.
            </p>
          </div>
        )}
        {page === 'contact' && (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>
              Operated by ZAX AI OFFICE. For product inquiries or feedback during this local preview, use the contact form on the Landing Page or review your local settings.
            </p>
            <Link to="/#contact" className="inline-block text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
              Go to Landing Contact Form →
            </Link>
          </div>
        )}
        {page === 'pricing' && (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>{t.landing.pricingSubtitle}</p>
            <p>{t.landing.checkoutDisabledNote}</p>
            <Link to="/#pricing" className="inline-block text-xs font-semibold text-[#7C3AED] dark:text-[#A78BFA] hover:underline">
              View Full Plan Comparison →
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
};
