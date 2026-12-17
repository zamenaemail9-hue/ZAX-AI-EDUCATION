/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './store/AppContext';
import { LandingPage } from './pages/LandingPage';

const OnboardingPage = React.lazy(() => import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const CoursesPage = React.lazy(() => import('./pages/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const LessonDetailPage = React.lazy(() => import('./pages/CoursesPage').then((m) => ({ default: m.LessonDetailPage })));
const ExamsPage = React.lazy(() => import('./pages/ExamsPage').then((m) => ({ default: m.ExamsPage })));
const SpeakingLabPage = React.lazy(() => import('./pages/LabsPages').then((m) => ({ default: m.SpeakingLabPage })));
const WritingLabPage = React.lazy(() => import('./pages/LabsPages').then((m) => ({ default: m.WritingLabPage })));
const ReadingLabPage = React.lazy(() => import('./pages/LabsPages').then((m) => ({ default: m.ReadingLabPage })));
const ListeningLabPage = React.lazy(() => import('./pages/LabsPages').then((m) => ({ default: m.ListeningLabPage })));
const GrammarPage = React.lazy(() => import('./pages/GrammarVocabPages').then((m) => ({ default: m.GrammarPage })));
const VocabularyPage = React.lazy(() => import('./pages/GrammarVocabPages').then((m) => ({ default: m.VocabularyPage })));
const StudyPlanPage = React.lazy(() => import('./pages/PlannerProgressPages').then((m) => ({ default: m.StudyPlanPage })));
const ResultsPage = React.lazy(() => import('./pages/PlannerProgressPages').then((m) => ({ default: m.ResultsPage })));
const AchievementsPage = React.lazy(() => import('./pages/PlannerProgressPages').then((m) => ({ default: m.AchievementsPage })));
const LeaderboardPage = React.lazy(() => import('./pages/PlannerProgressPages').then((m) => ({ default: m.LeaderboardPage })));
const AITeachersPage = React.lazy(() => import('./pages/AITeachersPages').then((m) => ({ default: m.AITeachersPage })));
const AIChatPage = React.lazy(() => import('./pages/AITeachersPages').then((m) => ({ default: m.AIChatPage })));
const AdminOfficePage = React.lazy(() => import('./pages/AdminOfficePage').then((m) => ({ default: m.AdminOfficePage })));
const AuthPreviewPage = React.lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.AuthPreviewPage })));
const ProfileSettingsPage = React.lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.ProfileSettingsPage })));
const NotificationsPage = React.lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.NotificationsPage })));
const LegalAndContactPage = React.lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.LegalAndContactPage })));

const RouteFallback = () => (
  <div className="min-h-screen bg-[#09090F] text-white flex items-center justify-center p-6">
    <div className="w-full max-w-md space-y-3 animate-pulse">
      <div className="h-5 w-40 rounded bg-white/10" />
      <div className="h-24 rounded-2xl bg-white/5" />
    </div>
  </div>
);

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPreviewPage mode="login" />} />
            <Route path="/register" element={<AuthPreviewPage mode="register" />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:courseId" element={<CoursesPage />} />
            <Route path="/lessons/:lessonId" element={<LessonDetailPage />} />
            <Route path="/ai-teachers" element={<AITeachersPage />} />
            <Route path="/ai-chat/:teacherId" element={<AIChatPage />} />
            <Route path="/speaking" element={<SpeakingLabPage />} />
            <Route path="/writing" element={<WritingLabPage />} />
            <Route path="/reading" element={<ReadingLabPage />} />
            <Route path="/listening" element={<ListeningLabPage />} />
            <Route path="/grammar" element={<GrammarPage />} />
            <Route path="/vocabulary" element={<VocabularyPage />} />
            <Route path="/exams" element={<ExamsPage />} />
            <Route path="/exams/:examId" element={<ExamsPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/study-plan" element={<StudyPlanPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/pricing" element={<LegalAndContactPage page="pricing" />} />
            <Route path="/profile" element={<ProfileSettingsPage />} />
            <Route path="/settings" element={<ProfileSettingsPage />} />
            <Route path="/admin" element={<AdminOfficePage />} />
            <Route path="/privacy" element={<LegalAndContactPage page="privacy" />} />
            <Route path="/terms" element={<LegalAndContactPage page="terms" />} />
            <Route path="/contact" element={<LegalAndContactPage page="contact" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
