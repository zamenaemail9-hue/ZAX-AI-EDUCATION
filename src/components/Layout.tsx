import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  FileText,
  Headphones,
  LayoutDashboard,
  Menu,
  Mic,
  Moon,
  PenTool,
  Settings,
  Shield,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { Language } from '../types';
import { BrandLogo } from './BrandLogo';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';

interface AppShellProps {
  title: string;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ title, children }) => {
  const { t, language, setLanguage, theme, setTheme, state } = useApp();
  const location = useLocation();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen]);

  const navGroups = [
    {
      label: t.nav.dashboard,
      items: [
        { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
        { to: '/study-plan', label: t.nav.studyPlan, icon: CalendarDays },
        { to: '/courses', label: t.nav.courses, icon: Compass },
        { to: '/exams', label: t.nav.exams, icon: CheckSquare },
      ],
    },
    {
      label: t.nav.labs,
      items: [
        { to: '/speaking', label: t.nav.speaking, icon: Mic },
        { to: '/writing', label: t.nav.writing, icon: PenTool },
        { to: '/reading', label: t.nav.reading, icon: BookOpen },
        { to: '/listening', label: t.nav.listening, icon: Headphones },
        { to: '/grammar', label: t.nav.grammar, icon: FileText },
        { to: '/vocabulary', label: t.nav.vocabulary, icon: Sparkles },
      ],
    },
    {
      label: 'ZAX Ecosystem',
      items: [
        { to: '/ai-teachers', label: t.nav.teachers, icon: Sparkles },
        { to: '/results', label: t.nav.results, icon: Award },
        { to: '/achievements', label: t.nav.achievements, icon: Award },
        { to: '/admin', label: t.nav.admin, icon: Shield },
        { to: '/settings', label: t.nav.settings, icon: Settings },
      ],
    },
  ];

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  const languages: { code: Language; label: string }[] = [
    { code: 'uz', label: 'UZ' },
    { code: 'en', label: 'EN' },
    { code: 'ru', label: 'RU' },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#09090F] text-slate-900 dark:text-white overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019]">
        <div className="h-16 px-5 flex items-center border-b border-slate-200 dark:border-white/10">
          <Link to="/" className="focus-visible:outline-2 focus-visible:outline-[#7C3AED] rounded-lg">
            <BrandLogo />
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Main navigation">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {group.label}
              </div>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#7C3AED] text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{state.profile.displayName}</span>
            <span className="font-mono tabular-nums text-[#7C3AED] dark:text-[#A78BFA] font-semibold">
              {state.xp} XP
            </span>
          </div>
          <Link
            to="/profile"
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            <User className="w-3.5 h-3.5" />
            {t.nav.profile}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#101019]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-white truncate">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <PWAInstallButton />
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#171724] p-0.5">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLanguage(l.code)}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    language === l.code
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              aria-label={theme === 'dark' ? t.common.lightMode : t.common.darkMode}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Honest local preview notice bar */}
        <div className="px-4 sm:px-6 py-2 bg-[#7C3AED]/10 border-b border-[#7C3AED]/20 text-xs text-slate-700 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
          <span>{t.common.demoNotice}</span>
          <Link to="/onboarding" className="text-[#7C3AED] dark:text-[#A78BFA] font-medium hover:underline whitespace-nowrap">
            {state.profile.onboardingCompleted ? t.nav.profile : t.onboarding.title}
          </Link>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileDrawerOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#101019] h-full flex flex-col border-r border-slate-200 dark:border-white/10 z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-white/10">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-5">
              {navGroups.map((group) => (
                <div key={group.label}>
                  <div className="px-3 mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {group.label}
                  </div>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.to}>
                          <Link
                            to={item.to}
                            onClick={() => setMobileDrawerOpen(false)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                              isActive(item.to)
                                ? 'bg-[#7C3AED] text-white'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation (compact <= 64px height to respect 15% mobile cap) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 h-16 bg-white/95 dark:bg-[#101019]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/10 z-30 grid grid-cols-5"
      >
        {[
          { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
          { to: '/courses', label: t.nav.courses, icon: BookOpen },
          { to: '/exams', label: t.nav.exams, icon: CheckSquare },
          { to: '/ai-teachers', label: 'AI', icon: Sparkles },
          { to: '/study-plan', label: t.nav.studyPlan, icon: CalendarDays },
        ].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium px-1 ${
                active ? 'text-[#7C3AED] dark:text-[#A78BFA]' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
};
