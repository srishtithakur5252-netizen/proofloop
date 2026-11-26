import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, GraduationCap, RotateCcw, ShieldCheck, User } from 'lucide-react';
import { api } from '../services/api';
import { DashboardResponse } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastContext';

export const ProfilePage: React.FC = () => {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { notify } = useToast();

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.getDashboard();
      setDashboard(res);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await api.resetDemoData();
      setDashboard(res.dashboard);
      setConfirmOpen(false);
      notify('success', 'Fictional demo profile and sample data restored.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setResetting(false);
    }
  };

  if (loading || !dashboard) {
    return <div className="h-64 rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse" />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Student Profile & System Status</h1>
        <p className="mt-1 text-sm text-slate-400">
          Demo profile details, AI engine configuration status, and data management controls.
        </p>
      </div>

      {/* Profile Card */}
      <section className="card-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-300">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-white">{dashboard.student.name}</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300">
                {dashboard.student.profileType} (Fictional)
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-300 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-slate-400" />
              {dashboard.student.course} · {dashboard.student.institution}
            </p>
            <p className="mt-2 text-xs text-slate-400 max-w-xl leading-relaxed">
              {dashboard.student.bio}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-700 hover:border-blue-500/50 text-sm font-medium text-slate-200 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Demo Data
        </button>
      </section>

      {/* AI Engine & Security */}
      <div className="grid sm:grid-cols-2 gap-6">
        <section className="card-surface rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              AI Analysis Engine
            </h3>
            <StatusBadge status={dashboard.aiEngineStatus.activeMode} />
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            {dashboard.aiEngineStatus.geminiConfigured
              ? 'Server-side GEMINI_API_KEY is configured. Submissions are analyzed using the Google GenAI SDK with strict Zod schema verification.'
              : 'GEMINI_API_KEY is not set on the server. ProofLoop is running its deterministic offline Demo Analyzer so all workflows operate cleanly without external credentials.'}
          </p>
        </section>

        <section className="card-surface rounded-2xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Responsible AI & Scope
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            ProofLoop inspects code statically, never executes uploaded files, and never exposes API keys to the browser. It provides educational evidence insights rather than official academic grades or employability scores.
          </p>
          <Link to="/gaps" className="inline-block text-xs font-medium text-blue-400 hover:text-blue-300">
            Manage declared skills in Gap Detector →
          </Link>
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Reset Fictional Demo Data?"
        description="Restores Alex Sharma's 4 sample submissions, initial skill evidence, declared skills, and starter challenges."
        confirmLabel="Reset Demo Data"
        destructive
        busy={resetting}
        onConfirm={handleReset}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
