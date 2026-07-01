import React, { Suspense, lazy } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';

// Layouts
import { PublicLayout } from '../layouts/PublicLayout';
import { CandidateLayout } from '../layouts/CandidateLayout';
import { AdminLayout } from '../layouts/AdminLayout'; // Replaces Operations/ExecutiveLayout

// Protection Guard
import { ProtectedRoute } from '../routes/protected/ProtectedRoute';

// Public Pages (Lazy Loaded)
const LandingPage = lazy(() => import('../modules/public/pages/LandingPage').then(module => ({ default: module.LandingPage })));
const CareersPage = lazy(() => import('../modules/public/pages/CareersPage').then(module => ({ default: module.CareersPage })));
const JobDetailsPage = lazy(() => import('../modules/public/pages/JobDetailsPage').then(module => ({ default: module.JobDetailsPage })));
const LoginPage = lazy(() => import('../modules/public/pages/LoginPage').then(module => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import('../modules/public/pages/RegisterPage').then(module => ({ default: module.RegisterPage })));
const PrivacyConsentPage = lazy(() => import('../modules/public/pages/PrivacyConsentPage').then(module => ({ default: module.PrivacyConsentPage })));
const FAQPage = lazy(() => import('../modules/public/pages/FAQPage').then(module => ({ default: module.FAQPage })));
const ContactPage = lazy(() => import('../modules/public/pages/ContactPage').then(module => ({ default: module.ContactPage })));

// Candidate Pages
const CandidateDashboardPage = lazy(() => import('../modules/candidate/pages/CandidateDashboardPage').then(module => ({ default: module.CandidateDashboardPage })));
const ApplicationsPage = lazy(() => import('../modules/candidate/pages/ApplicationsPage').then(module => ({ default: module.ApplicationsPage })));
const CandidateAssessmentPage = lazy(() => import('../modules/candidate/pages/CandidateAssessmentPage').then(module => ({ default: module.CandidateAssessmentPage })));
const CandidateAIReadinessPage = lazy(() => import('../modules/candidate/pages/CandidateAIReadinessPage').then(module => ({ default: module.CandidateAIReadinessPage })));
const CandidateAIInterviewPage = lazy(() => import('../modules/candidate/pages/CandidateAIInterviewPage').then(module => ({ default: module.CandidateAIInterviewPage })));
const AssessmentsPage = lazy(() => import('../modules/candidate/pages/AssessmentsPage').then(module => ({ default: module.AssessmentsPage })));
const InterviewsPage = lazy(() => import('../modules/candidate/pages/InterviewsPage').then(module => ({ default: module.InterviewsPage })));
const ProfilePage = lazy(() => import('../modules/candidate/pages/ProfilePage').then(module => ({ default: module.ProfilePage })));
const DocumentsPage = lazy(() => import('../modules/candidate/pages/DocumentsPage').then(module => ({ default: module.DocumentsPage })));
const ApplicationSubmissionPage = lazy(() => import('../modules/candidate/pages/ApplicationSubmissionPage').then(module => ({ default: module.ApplicationSubmissionPage })));
const NotificationsPage = lazy(() => import('../modules/candidate/pages/NotificationsPage').then(module => ({ default: module.NotificationsPage })));
const SettingsPage = lazy(() => import('../modules/candidate/pages/SettingsPage').then(module => ({ default: module.SettingsPage })));

// Loading Fallback
const PageLoader = () => (
  <div className="flex-1 min-h-screen flex items-center justify-center bg-slate-50">
    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 shadow-xl flex items-center justify-center shadow-indigo-500/10 animate-pulse">
      <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
    </div>
  </div>
);

const NotFoundPage = lazy(() => import('../routes/NotFoundPage').then(module => ({ default: module.NotFoundPage })));

const AdminJobsPage = lazy(() => import('../modules/admin/pages/AdminJobsPage').then(module => ({ default: module.AdminJobsPage })));
const AdminCandidatesPage = lazy(() => import('../modules/admin/pages/AdminCandidatesPage').then(module => ({ default: module.AdminCandidatesPage })));
const AdminInterviewsPage = lazy(() => import('../modules/admin/pages/AdminInterviewsPage').then(module => ({ default: module.AdminInterviewsPage })));
const AdminCalendarPage = lazy(() => import('../modules/admin/pages/AdminCalendarPage').then(module => ({ default: module.AdminCalendarPage })));
const AdminAIInterviewsPage = lazy(() => import('../modules/admin/pages/AdminAIInterviewsPage').then(module => ({ default: module.AdminAIInterviewsPage })));
const AdminDecisionsPage = lazy(() => import('../modules/admin/pages/AdminDecisionsPage').then(module => ({ default: module.AdminDecisionsPage })));

// Temporary placeholder for dashboard content until modules are built
import { AdminVerificationPage } from '../modules/admin/pages/AdminVerificationPage';
import { AdminCompensationPage } from '../modules/admin/pages/AdminCompensationPage';
import { AdminOffersPage } from '../modules/admin/pages/AdminOffersPage';
import { AdminPreJoiningPage } from '../modules/admin/pages/AdminPreJoiningPage';
import { AdminTalentPoolPage } from '../modules/admin/pages/AdminTalentPoolPage';
import { CandidateOfferPage } from '../modules/candidate/pages/CandidateOfferPage';
import { CandidatePreJoiningPage } from '../modules/candidate/pages/CandidatePreJoiningPage';

import { AdminOverviewPage } from '../modules/admin/pages/AdminOverviewPage';
import { AdminScreeningPage } from '../modules/admin/pages/AdminScreeningPage';
import { AdminAssessmentsPage } from '../modules/admin/pages/AdminAssessmentsPage';
import { AdminAnalyticsPage } from '../modules/admin/pages/AdminAnalyticsPage';
import { AdminCommunicationsPage } from '../modules/admin/pages/AdminCommunicationsPage';
import { AdminAuditLogsPage } from '../modules/admin/pages/AdminAuditLogsPage';
import { AdminSettingsPage } from '../modules/admin/pages/AdminSettingsPage';
import { AdminPipelinePage } from '../modules/admin/pages/AdminPipelinePage';
import { AdminProfilePage } from '../modules/admin/pages/AdminProfilePage';

const PlaceholderDashboard = ({ title }: { title: string }) => (
  <div className="flex-1 flex flex-col">
    <h1 className="text-2xl font-display font-bold text-slate-900 border-b border-slate-200 pb-4">{title}</h1>
    <div className="flex-1 mt-8 p-12 bg-white rounded-3xl border border-slate-200 border-dashed flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100 shadow-sm">
        <span className="text-xl">🚀</span>
      </div>
      <h3 className="text-lg font-bold text-slate-900">Coming Soon</h3>
      <p className="text-slate-500 max-w-sm mt-2 text-sm">This module is part of a future phase and has not been configured yet.</p>
    </div>
  </div>
);

const RoleBasedDashboardRouter = () => {
  const { profile, loading } = useAuth();
  
  if (loading) return <PageLoader />;
  if (!profile) return <Navigate to="/login" replace />;

  if (profile.role === 'admin') {
    return <Navigate to="/admin/overview" replace />;
  } else {
    return <Navigate to="/candidate/dashboard" replace />;
  }
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { index: true, element: <Suspense fallback={<PageLoader />}><LandingPage /></Suspense> },
      { path: "careers", element: <Suspense fallback={<PageLoader />}><CareersPage /></Suspense> },
      { path: "job/:id", element: <Suspense fallback={<PageLoader />}><JobDetailsPage /></Suspense> },
      { path: "faq", element: <Suspense fallback={<PageLoader />}><FAQPage /></Suspense> },
      { path: "contact", element: <Suspense fallback={<PageLoader />}><ContactPage /></Suspense> },
      { path: "privacy-consent", element: <Suspense fallback={<PageLoader />}><PrivacyConsentPage /></Suspense> },
    ]
  },
  {
    path: "/login",
    element: <Suspense fallback={<PageLoader />}><LoginPage /></Suspense>
  },
  {
    path: "/register",
    element: <Suspense fallback={<PageLoader />}><RegisterPage /></Suspense>
  },
  {
    path: "/dashboard",
    element: <RoleBasedDashboardRouter />
  },
  {
    path: "/candidate",
    element: <ProtectedRoute allowedRoles={['candidate']}><CandidateLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: "dashboard", element: <Suspense fallback={<PageLoader />}><CandidateDashboardPage /></Suspense> },
      { path: "profile", element: <Suspense fallback={<PageLoader />}><ProfilePage /></Suspense> },
      { path: "applications", element: <Suspense fallback={<PageLoader />}><ApplicationsPage /></Suspense> },
      { path: "apply/:id", element: <Suspense fallback={<PageLoader />}><ApplicationSubmissionPage /></Suspense> },
      { path: "assessments", element: <Suspense fallback={<PageLoader />}><AssessmentsPage /></Suspense> },
      { path: "assessment/:id", element: <Suspense fallback={<PageLoader />}><CandidateAssessmentPage /></Suspense> },
      { path: "ai-readiness/:id", element: <Suspense fallback={<PageLoader />}><CandidateAIReadinessPage /></Suspense> },
      { path: "ai-interview/:id", element: <Suspense fallback={<PageLoader />}><CandidateAIInterviewPage /></Suspense> },
      { path: "interviews", element: <Suspense fallback={<PageLoader />}><InterviewsPage /></Suspense> },
      { path: "documents", element: <Suspense fallback={<PageLoader />}><DocumentsPage /></Suspense> },
      { path: "verification", element: <Suspense fallback={<PageLoader />}><DocumentsPage /></Suspense> },
      { path: "offer", element: <Navigate to="dashboard" replace /> },
      { path: "offer/:id", element: <CandidateOfferPage /> },
      { path: "pre-joining", element: <Navigate to="dashboard" replace /> },
      { path: "pre-joining/:id", element: <CandidatePreJoiningPage /> },
      { path: "messages", element: <Suspense fallback={<PageLoader />}><NotificationsPage /></Suspense> },
      { path: "notifications", element: <Suspense fallback={<PageLoader />}><NotificationsPage /></Suspense> },
      { path: "settings", element: <Suspense fallback={<PageLoader />}><SettingsPage /></Suspense> },
      // Previous complex modules hidden for phase 1 focus
    ]
  },
  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: "overview", element: <AdminOverviewPage /> },
      { path: "requirements", element: <Navigate to="/admin/jobs" replace /> },
      { path: "jobs", element: <Suspense fallback={<PageLoader />}><AdminJobsPage /></Suspense> },
      { path: "candidates", element: <Suspense fallback={<PageLoader />}><AdminCandidatesPage /></Suspense> },
      { path: "pipeline", element: <AdminPipelinePage /> },
      { path: "screening", element: <AdminScreeningPage /> },
      { path: "assessments", element: <AdminAssessmentsPage /> },
      { path: "interviews", element: <Suspense fallback={<PageLoader />}><AdminInterviewsPage /></Suspense> },
      { path: "ai-interviews", element: <Suspense fallback={<PageLoader />}><AdminAIInterviewsPage /></Suspense> },
      { path: "calendar", element: <Suspense fallback={<PageLoader />}><AdminCalendarPage /></Suspense> },
      { path: "decisions", element: <Suspense fallback={<PageLoader />}><AdminDecisionsPage /></Suspense> },
      { path: "verification", element: <AdminVerificationPage /> },
      { path: "compensation", element: <AdminCompensationPage /> },
      { path: "offers", element: <AdminOffersPage /> },
      { path: "pre-joining", element: <AdminPreJoiningPage /> },
      { path: "talent-pool", element: <AdminTalentPoolPage /> },
      { path: "communications", element: <AdminCommunicationsPage /> },
      { path: "analytics", element: <AdminAnalyticsPage /> },
      { path: "audit", element: <AdminAuditLogsPage /> },
      { path: "settings", element: <AdminSettingsPage /> },
      { path: "profile", element: <AdminProfilePage /> }
    ]
  },
  // Catch-all route to 404
  { path: "*", element: <Suspense fallback={<PageLoader />}><NotFoundPage /></Suspense> }
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
