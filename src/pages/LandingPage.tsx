import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Headphones,
  Menu,
  Mic,
  Moon,
  PenTool,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { AI_TEACHERS, COURSES, LESSONS } from '../data/teachersAndCourses';
import { useApp } from '../store/AppContext';
import { Language } from '../types';
import { BrandLogo } from '../components/BrandLogo';
import { OfflineIndicator, PWAInstallButton } from '../components/PWAInstallButton';

export const LandingPage: React.FC = () => {
  const { t, language, setLanguage, theme, setTheme } = useApp();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<'dashboard' | 'labs' | 'planner'>('dashboard');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactError, setContactError] = useState('');

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const faqs = [
    {
      q: language === 'uz' ? 'Nima uchun hozir jonli AI javoblari o‘chirilgan?' : language === 'ru' ? 'Почему сейчас отключены живые ответы ИИ?' : 'Why are live AI responses disabled in this preview?',
      a: language === 'uz'
        ? "ZAX AI EDUCATION nol byudjet va maxfiylik siyosatiga amal qiladi. Server tomonida Gemini integratsiyasi va kattalar uchun ruxsat tekshiruvi yoqilmaguncha, platforma soxta AI javoblarini yaratmaydi."
        : language === 'ru'
        ? 'ZAX AI EDUCATION придерживается политики нулевого бюджета и приватности. До подключения серверного шлюза Gemini платформа не генерирует фейковые ответы ИИ.'
        : 'ZAX AI EDUCATION enforces a strict zero-budget and privacy architecture. Until a server-side Gemini gateway is enabled by the owner, the app never fabricates fake AI replies.',
    },
    {
      q: language === 'uz' ? 'Qaysi bo‘limlar hozir to‘liq ishlaydi?' : language === 'ru' ? 'Какие разделы полностью работают уже сейчас?' : 'Which modules work completely right now?',
      a: language === 'uz'
        ? "20 ta to'liq dars (A0–C1), 30 ta SRS lug'at kartochkasi, 8 ta grammatika qo'llanmasi va 30 ta savol, Reading/Listening/Writing/Speaking laboratoriyalari, qisqa amaliy imtihonlar, o‘quv reja va ZAX AI OFFICE CMS paneli to‘liq ishlaydi."
        : language === 'ru'
        ? '20 структурированных уроков (A0–C1), 30 карточек словаря с SRS, 8 справочников и 30 тестов по грамматике, лаборатории Reading/Listening/Writing/Speaking, короткие тесты, учебный план и CMS ZAX AI OFFICE.'
        : 'All 20 structured lessons (A0–C1), 30 spaced-repetition flashcards, 8 grammar guides & 30 questions, Reading/Listening/Writing/Speaking labs, short practice exams, study planner, and ZAX AI OFFICE CMS work locally.',
    },
    {
      q: language === 'uz' ? 'Amaliy imtihon ballari rasmiy IELTS sertifikatiga tengmi?' : language === 'ru' ? 'Являются ли баллы тестов официальным результатом IELTS?' : 'Are practice exam scores official IELTS or CEFR ratings?',
      a: language === 'uz'
        ? "Yo‘q. Barcha testlar faqat norasmiy tayyorgarlik diagnostikasi bo‘lib, ZAX AI OFFICE rasmiy IELTS, TOEFL yoki SAT tashkilotlari bilan bog‘liq emas."
        : language === 'ru'
        ? 'Нет. Все тесты — это неофициальная учебная диагностика. ZAX AI OFFICE не аффилирован с официальными экзаменационными центрами.'
        : 'No. Every practice exercise is clearly labeled as an unofficial preparation check. ZAX AI OFFICE is not affiliated with IELTS, TOEFL, or SAT.',
    },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || contactMsg.trim().length < 8) {
      setContactError(
        language === 'uz'
          ? 'Iltimos, ism, to‘g‘ri email va kamida 8 ta belgidan iborat xabar kiriting.'
          : language === 'ru'
          ? 'Пожалуйста, укажите имя, корректный email и сообщение (от 8 символов).'
          : 'Please provide your name, a valid email address, and a message of at least 8 characters.'
      );
      return;
    }
    setContactError('');
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMsg('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#09090F] text-slate-900 dark:text-white overflow-x-hidden">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#09090F]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.features}
            </a>
            <a href="#teachers" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.teachers}
            </a>
            <a href="#categories" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.exams}
            </a>
            <a href="#pricing" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.pricing}
            </a>
            <a href="#faq" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.getStarted}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile landing navigation"
            className="md:hidden border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019] px-4 py-3 flex flex-col gap-2 text-sm font-medium"
          >
            {[
              { href: '#features', label: t.nav.features },
              { href: '#teachers', label: t.nav.teachers },
              { href: '#categories', label: t.nav.exams },
              { href: '#pricing', label: t.nav.pricing },
              { href: '#faq', label: t.nav.faq },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 text-slate-700 dark:text-slate-200 hover:text-[#7C3AED]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Workspace Quick Controls below header */}
      <div className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#101019]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
          <span>{t.landing.heroEyebrow}</span>
          <div className="flex items-center gap-2.5">
            <PWAInstallButton />
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-0.5">
              {(['uz', 'en', 'ru'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  className={`px-2 py-1 rounded-md font-medium uppercase transition-colors ${
                    language === code ? 'bg-[#7C3AED] text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] hover:bg-slate-100 dark:hover:bg-white/5"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{theme === 'dark' ? t.common.lightMode : t.common.darkMode}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-[#7C3AED] dark:text-[#A78BFA]">
              {t.brand.slogan}
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl leading-[1.12] tracking-tight text-balance">
              {t.landing.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.landing.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap"
              >
                {t.landing.heroPrimaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#categories"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                {t.landing.heroSecondaryCta}
              </a>
              <Link
                to="/login"
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#7C3AED] dark:hover:text-[#A78BFA] underline-offset-4 hover:underline whitespace-nowrap"
              >
                {t.nav.signIn}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-[#101019] min-h-[280px]">
              <img
                src="/src/assets/images/hero_zax_learning_1797532800058.jpg"
                alt="ZAX AI EDUCATION focused study workspace"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090F]/85 via-[#09090F]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 text-white">
                <div>
                  <p className="font-display font-semibold text-base">ZAX AI EDUCATION · Phase 1 MVP</p>
                  <p className="text-xs text-slate-300">Uzbek Latin · English · Russian · Offline PWA Ready</p>
                </div>
                <Link
                  to="/dashboard"
                  className="px-3.5 py-2 rounded-lg text-xs font-medium bg-white/15 hover:bg-white/25 backdrop-blur-md transition-colors whitespace-nowrap"
                >
                  {t.nav.dashboard}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Workspace Preview */}
      <section id="features" className="border-y border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-balance">
                {t.landing.previewTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {t.landing.previewSubtitle}
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#171724] border border-slate-200 dark:border-white/10 shrink-0">
              {[
                { key: 'dashboard', label: t.nav.dashboard },
                { key: 'labs', label: t.nav.labs },
                { key: 'planner', label: t.nav.studyPlan },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setPreviewTab(tab.key as 'dashboard' | 'labs' | 'planner')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    previewTab === tab.key
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724] p-6 sm:p-8">
            {previewTab === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">01 · Honest Telemetry</div>
                  <h3 className="font-display font-semibold text-lg">Zero Fabricated Metrics</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Every XP point, completed lesson, vocabulary review interval, and exam score is computed deterministically from your real browser actions.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">02 · Smart Diagnostics</div>
                  <h3 className="font-display font-semibold text-lg">Practice & Timed Exam Engine</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Navigate questions, mark items for review, auto-save drafts, and inspect objective answer explanations immediately on submission.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400">03 · Trilingual UI</div>
                  <h3 className="font-display font-semibold text-lg">Uzbek Latin · English · Russian</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Switch interface language seamlessly while keeping English academic exercises, passages, and audio scripts authentic.
                  </p>
                </div>
              </div>
            )}

            {previewTab === 'labs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { icon: BookOpen, title: 'Reading Lab', detail: '3 original passages · 15 questions · split view · font scaling & highlights', to: '/reading' },
                  { icon: Headphones, title: 'Listening Lab', detail: '3 original scripts · synthetic Web Speech fallback · transcript toggle', to: '/listening' },
                  { icon: PenTool, title: 'Writing Lab', detail: 'Task 1 & Task 2 prompts · word counter · timer · autosaved drafts', to: '/writing' },
                  { icon: Mic, title: 'Speaking Lab', detail: 'Part 1–3 topics · prep & speaking timers · local browser recording', to: '/speaking' },
                ].map((lab) => {
                  const Icon = lab.icon;
                  return (
                    <Link
                      key={lab.title}
                      to={lab.to}
                      className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019] hover:border-[#7C3AED] transition-colors space-y-2"
                    >
                      <Icon className="w-5 h-5 text-[#7C3AED] dark:text-[#A78BFA]" />
                      <div className="font-display font-semibold text-base">{lab.title}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{lab.detail}</p>
                    </Link>
                  );
                })}
              </div>
            )}

            {previewTab === 'planner' && (
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#22D3EE]">
                    <CalendarDays className="w-4 h-4" />
                    Deterministic Scheduling Engine
                  </div>
                  <h3 className="font-display font-semibold text-lg">Adaptive Study Plan Built From Your Weakest Skills</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Choose your exam date, daily study budget, and priority skills during onboarding. Edit, reschedule, or add custom tasks anytime.
                  </p>
                </div>
                <Link
                  to="/study-plan"
                  className="px-5 py-2.5 rounded-xl text-sm font-medium bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.nav.studyPlan}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Ten AI Teachers */}
      <section id="teachers" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-balance">
              {t.landing.teachersTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {t.landing.teachersSubtitle}
            </p>
          </div>
          <Link
            to="/ai-teachers"
            className="text-sm font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline whitespace-nowrap"
          >
            {t.nav.teachers} →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {AI_TEACHERS.map((teacher, idx) => (
            <Link
              key={teacher.id}
              to={`/ai-chat/${teacher.id}`}
              className="group p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] hover:border-[#7C3AED] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  <span>UZ · EN · RU</span>
                </div>
                <div className="font-display font-semibold text-base text-slate-900 dark:text-white group-hover:text-[#A78BFA] transition-colors">
                  {teacher.name}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{teacher.roleTitle[language]}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                  {teacher.shortDescription[language]}
                </p>
              </div>
              <span className="text-xs font-medium text-[#7C3AED] dark:text-[#22D3EE]">
                {t.nav.getStarted} →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Education Categories & Visual Lab Showcase */}
      <section id="categories" className="border-y border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-balance">
              {t.landing.categoriesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              {t.landing.categoriesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/speaking" className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724]">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src="/src/assets/images/lab_speaking_studio_1797532800817.jpg"
                  alt="Speaking Lab studio desk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Speaking Lab · Part 1 / 2 / 3</div>
                <h3 className="font-display font-semibold text-lg">Timed Speaking & Local Playback</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">10 structured topics, countdown timers, local mic capture, and self-review checklists.</p>
              </div>
            </Link>

            <Link to="/writing" className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724]">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src="/src/assets/images/lab_writing_desk_1797532801453.jpg"
                  alt="Writing Lab workspace desk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Writing Lab · Academic & General</div>
                <h3 className="font-display font-semibold text-lg">Essay Workspace & Autosave</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">10 curated writing prompts with live word count, session timer, and criterion checklist.</p>
              </div>
            </Link>

            <Link to="/reading" className="group rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724]">
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src="/src/assets/images/lab_reading_library_1797532801054.jpg"
                  alt="Reading Lab study library"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">Reading Lab · Split-Screen</div>
                <h3 className="font-display font-semibold text-lg">Passages, Glossary & Explanations</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">Adjustable typography, text highlights, and TFNG / MCQ / Gap-fill questions.</p>
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {COURSES.map((course) => (
              <div
                key={course.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#171724] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {course.category[language]} · {course.cefrRange} ·{' '}
                    {course.status === 'active'
                      ? course.routeHint
                        ? t.nav.labs
                        : `${course.lessonCount} lessons`
                      : t.lessonUx.inDevelopmentBadge}
                  </div>
                  <h4 className="font-display font-semibold text-base">{course.title[language]}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{course.description[language]}</p>
                </div>
                {course.status === 'active' ? (
                  <Link
                    to={course.routeHint ?? `/courses/${course.id}`}
                    className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
                  >
                    {t.common.start} →
                  </Link>
                ) : (
                  <span className="text-xs text-[#F59E0B]">{t.lessonUx.inDevelopmentBadge}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-balance">
            {t.landing.pricingTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            {t.landing.pricingSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display font-bold text-xl">{t.landing.freePlanTitle}</h3>
                <span className="font-mono tabular-nums text-2xl font-bold">$0</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.landing.freePlanDesc}</p>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                {[
                  `${LESSONS.length} structured General English & IELTS lessons`,
                  '30 Academic vocabulary cards with spaced repetition',
                  '30 Grammar accuracy questions across 8 topics',
                  'Reading, Listening, Writing, and Speaking Labs',
                  '2 Short Unofficial Practice Exams & Study Plan',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/onboarding"
              className="w-full py-3 rounded-xl text-center text-sm font-semibold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors"
            >
              {t.landing.heroPrimaryCta}
            </Link>
          </div>

          <div className="rounded-2xl border border-[#7C3AED]/40 bg-white dark:bg-[#171724] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display font-bold text-xl">{t.landing.premiumPlanTitle}</h3>
                <span className="font-mono tabular-nums text-sm font-medium text-slate-500 dark:text-slate-400">
                  {t.common.comingSoon}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t.landing.premiumPlanDesc}</p>
              <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                {[
                  'Expanded server-side Gemini AI daily tutoring quotas',
                  'Structured AI essay feedback (unofficial band estimates)',
                  'Additional CEFR, Multilevel, TOEFL & SAT tracks',
                  'Cloud cross-device synchronization',
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#A78BFA] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-xl text-sm font-semibold bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 cursor-not-allowed"
              >
                {t.common.comingSoon}
              </button>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.landing.checkoutDisabledNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
            {t.landing.faqTitle}
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-white/10 border-y border-slate-200 dark:border-white/10">
            {faqs.map((item, index) => (
              <div key={item.q} className="py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between gap-4 text-left font-medium text-base text-slate-900 dark:text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === index && (
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-2xl tracking-tight">{t.landing.contactTitle}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.landing.contactSubtitle}</p>
        </div>

        <form onSubmit={handleContactSubmit} className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#171724] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Name"
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm focus:outline-none focus:border-[#7C3AED]"
            />
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Email"
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm focus:outline-none focus:border-[#7C3AED]"
            />
          </div>
          <textarea
            rows={3}
            value={contactMsg}
            onChange={(e) => setContactMsg(e.target.value)}
            placeholder="Message..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#101019] text-sm focus:outline-none focus:border-[#7C3AED]"
          />
          {contactError && <p className="text-xs text-[#EF4444]">{contactError}</p>}
          {contactSubmitted && (
            <p className="text-xs text-[#10B981]">
              Feedback recorded locally in preview mode. Cloud email dispatch is not configured yet.
            </p>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-colors"
          >
            {t.common.submit}
          </button>
        </form>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#101019]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900 dark:text-white">{t.brand.name}</span>
            <span>·</span>
            <span>{t.brand.parent}</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white">{t.landing.privacy}</Link>
            <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">{t.landing.terms}</Link>
            <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">{t.landing.contact}</Link>
            <Link to="/admin" className="hover:text-slate-900 dark:hover:text-white">{t.nav.admin}</Link>
          </div>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
};
