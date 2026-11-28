import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileCode2,
  FolderGit2,
  Sparkles,
  Target,
  AlertTriangle,
  Upload,
  Trash2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../services/api';
import { DashboardResponse } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { Tooltip } from '../components/Tooltip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastContext';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { notify } = useToast();

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDeleteSubmission = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteSubmission(deleteTarget.id);
      notify('success', `Deleted "${deleteTarget.name}" and its associated evidence.`);
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete submission.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 bg-slate-900/70 rounded-xl w-2/3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 bg-slate-900/70 rounded-xl border border-slate-800" />
          ))}
        </div>
        <div className="h-64 bg-slate-900/70 rounded-xl border border-slate-800" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="card-surface rounded-2xl p-8 text-center">
        <p className="text-red-400 font-medium">{error ?? 'Dashboard data unavailable.'}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  const chartData = data.skillOverview.map((s) => ({
    name: s.label === 'Object-Oriented Programming' ? 'OOP' : s.label,
    evidenceCount: s.evidenceCount,
    submissions: s.supportingSubmissions,
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {data.student.name.split(' ')[0]}.
            </h1>
            <StatusBadge status={data.aiEngineStatus.activeMode} />
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
              {data.student.profileType} · {data.student.institution}
            </span>
          </div>
          <p className="mt-1.5 text-sm sm:text-base text-slate-400">
            Let&apos;s turn your latest work into proof of your abilities.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/gaps"
            className="px-3.5 py-2 rounded-xl border border-slate-700 hover:border-slate-500 text-sm font-medium text-slate-200 transition-colors"
          >
            Inspect Gaps
          </Link>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            Upload Code
          </Link>
        </div>
      </div>

      {/* Four Summary Cards */}
      <section aria-label="Dashboard summary metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Projects Submitted',
            value: data.summary.projectsSubmitted,
            icon: FolderGit2,
            tone: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
            hint: 'Total code submissions stored in SQLite',
          },
          {
            label: 'Skills With Evidence',
            value: data.summary.skillsWithEvidence,
            icon: CheckCircle2,
            tone: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
            hint: 'Taxonomy skills backed by extracted code lines',
          },
          {
            label: 'Evidence Gaps',
            value: data.summary.evidenceGaps,
            icon: AlertTriangle,
            tone: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
            hint: 'Declared or partial skills needing stronger proof',
          },
          {
            label: 'Challenges Completed',
            value: data.summary.challengesCompleted,
            icon: Target,
            tone: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
            hint: 'Practical ProofLoop challenges passed with code verification',
          },
        ].map((card) => (
          <div key={card.label} className="card-surface rounded-2xl p-5 card-surface-hover">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{card.label}</span>
              <div className={`p-2 rounded-lg border ${card.tone}`}>
                <card.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold text-white tabular-nums">{card.value}</p>
            <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
          </div>
        ))}
      </section>

      {/* C. AI Insight & D. Recommended Next Challenge */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface rounded-2xl p-6 border-blue-500/25">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-blue-300 font-semibold text-sm">
              <Sparkles className="w-4 h-4" />
              AI Evidence Insight
              <Tooltip content="Insights are synthesized strictly from stored submission evidence records and declared skill comparisons—never arbitrary scores." />
            </div>
            <Link to="/gaps" className="text-xs text-blue-400 hover:text-blue-300 inline-flex items-center gap-1">
              Open Gap Detector <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="mt-3 text-slate-200 leading-relaxed text-sm sm:text-base">{data.aiInsight}</p>
          {data.topGap && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#090E1A] border border-amber-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-300">Priority Gap: {data.topGap.skillName}</p>
                <p className="text-xs text-slate-400 mt-0.5">{data.topGap.recommendedAction}</p>
              </div>
              <Link
                to="/gaps"
                className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-200 border border-amber-500/30 hover:bg-amber-500/25 transition-colors"
              >
                Inspect Gap
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 card-surface rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Recommended Next Challenge
              </span>
              {data.recommendedChallenge && (
                <StatusBadge status={data.recommendedChallenge.status} />
              )}
            </div>
            {data.recommendedChallenge ? (
              <>
                <h2 className="mt-2.5 text-lg font-semibold text-white">
                  {data.recommendedChallenge.title}
                </h2>
                <p className="mt-1.5 text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {data.recommendedChallenge.problemStatement}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    Skill: {data.recommendedChallenge.skillTested}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize">
                    {data.recommendedChallenge.difficulty}
                  </span>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                All active challenges are completed! Generate a new challenge from the Challenges page.
              </p>
            )}
          </div>
          <Link
            to="/challenges"
            className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600/90 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
          >
            <Target className="w-4 h-4" />
            {data.recommendedChallenge ? 'Open Challenge Workspace' : 'Generate Challenge'}
          </Link>
        </div>
      </div>

      {/* A. Skill Overview + Evidence Volume Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 card-surface rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-white">Skill Overview</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Derived directly from analyzed submissions — click any skill to inspect its graph cluster.
              </p>
            </div>
            <Link
              to="/skill-graph"
              className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
            >
              Interactive Skill Graph <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {data.skillOverview.map((skill) => (
              <button
                key={skill.label}
                type="button"
                onClick={() => navigate(`/skill-graph?cluster=${skill.clusterId}`)}
                className="text-left p-4 rounded-xl bg-[#090E1A] border border-slate-800 hover:border-blue-500/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-slate-100">{skill.label}</span>
                  <StatusBadge status={skill.status} />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  {skill.evidenceCount} verified excerpt{skill.evidenceCount === 1 ? '' : 's'} across{' '}
                  {skill.supportingSubmissions} submission{skill.supportingSubmissions === 1 ? '' : 's'}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 card-surface rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-semibold text-white">Evidence Distribution</h2>
            <Tooltip content="Shows actual count of extracted code evidence records per domain (not an arbitrary score)." />
          </div>
          <p className="text-xs text-slate-400 mb-4">Verified code excerpts recorded per domain</p>
          <div className="flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 16 }}>
                <XAxis type="number" allowDecimals={false} stroke="#64748B" fontSize={11} />
                <YAxis type="category" dataKey="name" width={90} stroke="#94A3B8" fontSize={11} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#0D1322',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="evidenceCount" name="Evidence Excerpts" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* B. Recent Submissions */}
      <section className="card-surface rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-lg font-semibold text-white">Recent Submissions</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Analyzed student work stored persistently in SQLite
            </p>
          </div>
          <Link
            to="/evidence"
            className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
          >
            View All Evidence <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {data.recentSubmissions.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-slate-800">
            <FileCode2 className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="mt-2 text-sm text-slate-300 font-medium">No submissions yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Upload a Java, Python, JavaScript, TypeScript, HTML, or CSS file to generate skill evidence.
            </p>
            <Link
              to="/upload"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
            >
              Submit First Project
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th scope="col" className="py-3 pr-4 font-medium">Project</th>
                  <th scope="col" className="py-3 px-4 font-medium">Language</th>
                  <th scope="col" className="py-3 px-4 font-medium">Date</th>
                  <th scope="col" className="py-3 px-4 font-medium">Status</th>
                  <th scope="col" className="py-3 px-4 font-medium">Skills Detected</th>
                  <th scope="col" className="py-3 pl-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {data.recentSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3.5 pr-4">
                      <Link
                        to={`/analysis/${sub.id}`}
                        className="font-medium text-slate-100 hover:text-blue-300 transition-colors"
                      >
                        {sub.projectName}
                      </Link>
                      <p className="text-xs text-slate-500 font-mono">{sub.filename}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{sub.language}</td>
                    <td className="py-3.5 px-4 text-slate-400 text-xs whitespace-nowrap">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={sub.analysisStatus} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {sub.skillsDetected.length > 0 ? (
                          sub.skillsDetected.slice(0, 3).map((sk) => (
                            <span
                              key={sk.skillId}
                              className="px-2 py-0.5 rounded bg-slate-800/90 text-xs text-slate-200 border border-slate-700"
                            >
                              {sk.skillName}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">None extracted yet</span>
                        )}
                        {sub.skillsDetected.length > 3 && (
                          <span className="text-xs text-slate-400">
                            +{sub.skillsDetected.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/analysis/${sub.id}`}
                          className="text-xs font-medium text-blue-400 hover:text-blue-300 px-2.5 py-1 rounded-lg border border-blue-500/30 bg-blue-500/10"
                        >
                          Inspect
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: sub.id, name: sub.projectName })}
                          aria-label={`Delete ${sub.projectName}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Submission?"
        description={`Deleting "${deleteTarget?.name ?? ''}" will permanently remove the submitted code and all extracted evidence records linked to it.`}
        confirmLabel="Delete Submission"
        destructive
        busy={deleting}
        onConfirm={handleDeleteSubmission}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
