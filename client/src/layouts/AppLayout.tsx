import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileCode2,
  GitBranch,
  Target,
  User,
  Upload,
  Sparkles,
  RotateCcw,
  Menu,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ProofLoopLogo } from '../components/ProofLoopLogo';
import { useToast } from '../components/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/evidence', label: 'My Evidence', icon: FileCode2 },
  { to: '/skill-graph', label: 'Skill Graph', icon: GitBranch },
  { to: '/gaps', label: 'Gap Detector', icon: Sparkles },
  { to: '/challenges', label: 'Challenges', icon: Target },
  { to: '/profile', label: 'Profile', icon: User },
];

export const AppLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await api.resetDemoData();
      setResetDialogOpen(false);
      setRefreshKey((k) => k + 1);
      notify('success', 'Demo data for Alex Sharma has been restored.');
      navigate('/dashboard');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to reset demo data.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-xl supports-[backdrop-filter]:bg-[#070B14]/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              aria-label="ProofLoop home"
              className="group focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg transition-transform duration-200 hover:scale-[1.01]"
            >
              <ProofLoopLogo />
            </Link>
            <span className="hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-900/90 border border-slate-800 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              Alex Sharma · Demo
            </span>
          </div>

          {/* Segmented Pill Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[#0D1322]/90 border border-slate-800/90 shadow-inner"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-b from-blue-500/20 to-violet-500/15 text-white border border-blue-500/40 shadow-sm shadow-blue-950/50'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 xl:w-4 xl:h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/upload"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-medium transition-all duration-200 shadow-md shadow-blue-600/20 active:scale-[0.98]"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Submit Code
            </Link>

            <button
              type="button"
              onClick={() => setResetDialogOpen(true)}
              title="Restore fictional demo profile and submissions"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-800 bg-[#0D1322]/80 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-800/70 text-xs font-medium transition-all duration-200"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Demo
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden p-2 rounded-xl border border-slate-800 bg-[#0D1322] text-slate-200 hover:bg-slate-800 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-800/90 bg-[#0D1322]/95 backdrop-blur-xl px-4 py-3.5 space-y-1.5 shadow-2xl animate-drawer-reveal"
          >
            <div className="px-3 py-1.5 mb-1 flex items-center justify-between text-xs text-slate-400 border-b border-slate-800/80">
              <span>Demo Profile: Alex Sharma</span>
              <span className="text-emerald-400 font-medium">PW IOI Noida</span>
            </div>
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-500/15 text-blue-200 border border-blue-500/35'
                      : 'text-slate-300 hover:bg-slate-800/60 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
            <div className="pt-2.5 flex items-center gap-2 border-t border-slate-800">
              <Link
                to="/upload"
                onClick={() => setMobileOpen(false)}
                className="flex-1 inline-flex justify-center items-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                Submit Code
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setResetDialogOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Reset
              </button>
            </div>
          </nav>
        )}
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 focus:outline-none"
      >
        <div key={`${location.pathname}-${refreshKey}`} className="animate-page-enter">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-slate-800/70 bg-[#070B14] py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-400">
          <p>
            ProofLoop — Educational technical skill evidence insights. Does not issue official academic grades or certifications.
          </p>
          <p>Sample student profile (Alex Sharma, PW IOI Noida) is fictional demo data.</p>
        </div>
      </footer>

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset Demo Data?"
        description="This restores Alex Sharma's fictional sample submissions, initial skill evidence, declared skills, and starter challenges, removing any newly uploaded submissions."
        confirmLabel="Reset Demo Data"
        destructive
        busy={resetting}
        onConfirm={handleResetDemo}
        onCancel={() => setResetDialogOpen(false)}
      />
    </div>
  );
};
