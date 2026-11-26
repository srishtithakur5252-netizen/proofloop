import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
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
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg">
              <ProofLoopLogo />
            </Link>

            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-slate-900 border border-slate-800 text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
              Fictional Demo: Alex Sharma
            </span>

            <Link
              to="/upload"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors shadow-sm"
            >
              <Upload className="w-3.5 h-3.5" />
              Submit Code
            </Link>

            <button
              type="button"
              onClick={() => setResetDialogOpen(true)}
              title="Restore fictional demo profile and submissions"
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 hover:bg-slate-900 text-xs font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-lg border border-slate-800 text-slate-300 hover:bg-slate-900"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-slate-800 bg-[#0D1322] px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
            <div className="pt-2 flex items-center gap-2 border-t border-slate-800">
              <Link
                to="/upload"
                onClick={() => setMobileOpen(false)}
                className="flex-1 inline-flex justify-center items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
              >
                <Upload className="w-4 h-4" />
                Submit Code
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setResetDialogOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-slate-300 text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet key={refreshKey} />
      </main>

      <footer className="border-t border-slate-800/70 bg-[#070B14] py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            ProofLoop — Educational technical skill evidence insights. Does not issue official academic grades or certifications.
          </p>
          <p className="text-slate-400">Sample student profile (Alex Sharma, PW IOI Noida) is fictional demo data.</p>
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
