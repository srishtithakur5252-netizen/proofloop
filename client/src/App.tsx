import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/ToastContext';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const UploadPage = lazy(() =>
  import('./pages/UploadPage').then((m) => ({ default: m.UploadPage }))
);
const EvidencePage = lazy(() =>
  import('./pages/EvidencePage').then((m) => ({ default: m.EvidencePage }))
);
const AnalysisPage = lazy(() =>
  import('./pages/AnalysisPage').then((m) => ({ default: m.AnalysisPage }))
);
const SkillGraphPage = lazy(() =>
  import('./pages/SkillGraphPage').then((m) => ({ default: m.SkillGraphPage }))
);
const GapsPage = lazy(() =>
  import('./pages/GapsPage').then((m) => ({ default: m.GapsPage }))
);
const ChallengesPage = lazy(() =>
  import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page content"
      className="space-y-4 py-4 animate-pulse"
    >
      <div className="h-10 bg-slate-900/80 rounded-xl w-1/3" />
      <div className="h-56 bg-slate-900/70 rounded-2xl border border-slate-800" />
    </div>
  );
}

export function AppRoutes() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/evidence" element={<EvidencePage />} />
            <Route path="/analysis/:id" element={<AnalysisPage />} />
            <Route path="/skill-graph" element={<SkillGraphPage />} />
            <Route path="/gaps" element={<GapsPage />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ToastProvider>
  );
}
