import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FolderGit2,
  GitBranch,
  Layers,
  Target,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../services/api';
import { GraphClusterNodeDTO, SkillSummaryDTO, VisualSkillStatus } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/ToastContext';

const STATUS_COLORS: Record<
  VisualSkillStatus,
  { fill: string; stroke: string; badge: string; ring: string }
> = {
  evidence_available: {
    fill: '#064E3B',
    stroke: '#10B981',
    badge: 'text-emerald-300',
    ring: 'rgba(16, 185, 129, 0.25)',
  },
  partial_evidence: {
    fill: '#78350F',
    stroke: '#F59E0B',
    badge: 'text-amber-300',
    ring: 'rgba(245, 158, 11, 0.25)',
  },
  not_demonstrated: {
    fill: '#1E293B',
    stroke: '#64748B',
    badge: 'text-slate-400',
    ring: 'rgba(100, 116, 139, 0.15)',
  },
};

export const SkillGraphPage: React.FC = () => {
  const [clusters, setClusters] = useState<GraphClusterNodeDTO[]>([]);
  const [selectedClusterId, setSelectedClusterId] = useState<string>('java');
  const [selectedSkill, setSelectedSkill] = useState<SkillSummaryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useToast();

  useEffect(() => {
    const loadGraph = async () => {
      setLoading(true);
      try {
        const res = await api.getSkillsAndGraph();
        setClusters(res.clusters);
        const paramCluster = searchParams.get('cluster');
        if (paramCluster && res.clusters.some((c) => c.id === paramCluster)) {
          setSelectedClusterId(paramCluster);
        } else if (res.clusters.length > 0) {
          setSelectedClusterId(res.clusters[0].id);
        }
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Unable to load skill graph.');
      } finally {
        setLoading(false);
      }
    };
    loadGraph();
  }, []);

  const selectedCluster =
    clusters.find((c) => c.id === selectedClusterId) ?? clusters[0] ?? null;

  const handleSelectCluster = (clusterId: string) => {
    setSelectedClusterId(clusterId);
    setSelectedSkill(null);
    setSearchParams({ cluster: clusterId }, { replace: true });
  };

  const handleGenerateChallenge = async (skillSlug: string, skillName: string) => {
    setGenerating(true);
    try {
      await api.generateChallenge({ skillSlug });
      notify('success', `Generated targeted challenge for ${skillName}.`);
      navigate('/challenges');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to generate challenge.');
    } finally {
      setGenerating(false);
    }
  };

  const cx = 340;
  const cy = 240;
  const radius = 165;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <GitBranch className="w-6 h-6 text-blue-400" />
            Interactive Skill Graph
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Generated live from your stored skill evidence records. Click any domain or sub-skill node to inspect supporting proof.
          </p>
        </div>
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            Evidence available
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Partial evidence
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
            Not yet demonstrated
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-[460px] rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG Knowledge Graph */}
          <div className="lg:col-span-7 min-w-0 card-surface rounded-2xl p-4 sm:p-6">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 680 480"
                className="w-full h-auto select-none"
                role="img"
                aria-label="Interactive Student Skill Evidence Graph"
              >
                <defs>
                  <radialGradient id="graph-center-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#070B14" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle cx={cx} cy={cy} r="210" fill="url(#graph-center-glow)" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="#1E293B"
                  strokeDasharray="5 6"
                  strokeWidth="1.5"
                />

                {/* Edges from Student Skills to each cluster */}
                {clusters.map((node) => {
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const nx = cx + radius * Math.cos(rad);
                  const ny = cy + radius * Math.sin(rad);
                  const colors = STATUS_COLORS[node.visualStatus];
                  const isSelected = node.id === selectedCluster?.id;

                  return (
                    <line
                      key={`edge-${node.id}`}
                      x1={cx}
                      y1={cy}
                      x2={nx}
                      y2={ny}
                      stroke={isSelected ? colors.stroke : '#334155'}
                      strokeWidth={isSelected ? 2.6 : 1.5}
                      strokeOpacity={isSelected ? 0.95 : 0.6}
                    />
                  );
                })}

                {/* Central Node: Student Skills */}
                <g>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="54"
                    fill="#0D1322"
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r="62"
                    fill="none"
                    stroke="#8B5CF6"
                    strokeOpacity="0.35"
                    strokeWidth="1.2"
                  />
                  <text
                    x={cx}
                    y={cy - 4}
                    textAnchor="middle"
                    className="fill-white text-[13px] font-semibold"
                  >
                    Student
                  </text>
                  <text
                    x={cx}
                    y={cy + 14}
                    textAnchor="middle"
                    className="fill-blue-300 text-[12px] font-medium"
                  >
                    Skills
                  </text>
                </g>

                {/* Connected Cluster Nodes */}
                {clusters.map((node) => {
                  const rad = (node.angleDeg * Math.PI) / 180;
                  const nx = cx + radius * Math.cos(rad);
                  const ny = cy + radius * Math.sin(rad);
                  const colors = STATUS_COLORS[node.visualStatus];
                  const isSelected = node.id === selectedCluster?.id;

                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.name}: ${node.demonstratedSkillsCount} of ${node.totalSkillsCount} skills demonstrated`}
                      onClick={() => handleSelectCluster(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectCluster(node.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      {isSelected && (
                        <circle cx={nx} cy={ny} r="50" fill={colors.ring} />
                      )}
                      <circle
                        cx={nx}
                        cy={ny}
                        r="40"
                        fill={colors.fill}
                        stroke={colors.stroke}
                        strokeWidth={isSelected ? 3 : 2}
                      />
                      <text
                        x={nx}
                        y={ny - 4}
                        textAnchor="middle"
                        className="fill-white text-[11px] font-semibold pointer-events-none"
                      >
                        {node.name === 'Frontend Development'
                          ? 'Frontend'
                          : node.name === 'Problem Solving'
                            ? 'Problem Solving'
                            : node.name === 'Data Structures'
                              ? 'Data Structs'
                              : node.name}
                      </text>
                      <text
                        x={nx}
                        y={ny + 12}
                        textAnchor="middle"
                        className="fill-slate-200 text-[10px] pointer-events-none"
                      >
                        {node.demonstratedSkillsCount}/{node.totalSkillsCount} proven
                      </text>
                      <text
                        x={nx}
                        y={ny + 54}
                        textAnchor="middle"
                        className="fill-slate-400 text-[10px] pointer-events-none"
                      >
                        {node.supportingSubmissionsCount} project{node.supportingSubmissionsCount === 1 ? '' : 's'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Accessible Quick Node Switcher for Mobile/Keyboard */}
            <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap gap-2">
              {clusters.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={node.id === selectedCluster?.id}
                  onClick={() => handleSelectCluster(node.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    node.id === selectedCluster?.id
                      ? 'bg-blue-500/15 border-blue-500/40 text-blue-200'
                      : 'bg-[#090E1A] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {node.name} ({node.evidenceStrength})
                </button>
              ))}
            </div>
          </div>

          {/* Detail Panel */}
          <aside className="lg:col-span-5 min-w-0 card-surface rounded-2xl p-6 space-y-5">
            {selectedCluster ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-white">
                        {selectedSkill ? selectedSkill.name : selectedCluster.name}
                      </h2>
                      <StatusBadge
                        status={
                          selectedSkill
                            ? selectedSkill.visualStatus
                            : selectedCluster.visualStatus
                        }
                      />
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-400">
                      {selectedSkill
                        ? selectedSkill.description
                        : selectedCluster.description}
                    </p>
                  </div>
                  {selectedSkill && (
                    <button
                      type="button"
                      onClick={() => setSelectedSkill(null)}
                      className="text-xs text-blue-400 hover:text-blue-300 shrink-0"
                    >
                      All {selectedCluster.name}
                    </button>
                  )}
                </div>

                {/* Metrics (no arbitrary % scores) */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#090E1A] border border-slate-800">
                    <span className="text-[11px] uppercase tracking-wider text-slate-400">
                      Supporting Projects
                    </span>
                    <p className="mt-1 text-lg font-semibold text-white">
                      {selectedSkill
                        ? selectedSkill.supportingSubmissionsCount
                        : selectedCluster.supportingSubmissionsCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#090E1A] border border-slate-800">
                    <span className="text-[11px] uppercase tracking-wider text-slate-400">
                      Evidence Strength
                    </span>
                    <p className="mt-1 text-lg font-semibold text-white">
                      {selectedSkill
                        ? selectedSkill.evidenceStrength
                        : selectedCluster.evidenceStrength}
                    </p>
                  </div>
                </div>

                {/* Sub-skills in this cluster */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Skills in {selectedCluster.name}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCluster.skills.map((sk) => {
                      const active = selectedSkill?.id === sk.id;
                      const badgeTone =
                        sk.visualStatus === 'evidence_available'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : sk.visualStatus === 'partial_evidence'
                            ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                            : 'border-slate-800 bg-[#090E1A] text-slate-400';

                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => setSelectedSkill(active ? null : sk)}
                          className={`px-2.5 py-1 rounded-lg text-xs border transition-all ${badgeTone} ${
                            active ? 'ring-2 ring-blue-500' : ''
                          }`}
                        >
                          {sk.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Supporting Projects */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <FolderGit2 className="w-3.5 h-3.5" />
                    Supporting Projects
                  </h3>
                  {(selectedSkill
                    ? selectedSkill.supportingProjects
                    : selectedCluster.connectedProjects
                  ).length === 0 ? (
                    <p className="text-xs text-slate-500">No supporting projects recorded yet.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {(selectedSkill
                        ? selectedSkill.supportingProjects
                        : selectedCluster.connectedProjects.map((p) => ({
                            ...p,
                            sourceType: 'submission' as const,
                          }))
                      ).map((proj) => (
                        <div
                          key={`${proj.sourceType}-${proj.id}`}
                          className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#090E1A] border border-slate-800 text-xs"
                        >
                          <span className="text-slate-200 font-medium">{proj.name}</span>
                          {proj.sourceType === 'submission' ? (
                            <Link
                              to={`/analysis/${proj.id}`}
                              className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
                            >
                              View <ArrowRight className="w-3 h-3" />
                            </Link>
                          ) : (
                            <span className="text-emerald-300">Challenge Proof</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Evidence Excerpts */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Evidence Excerpts
                  </h3>
                  {(selectedSkill
                    ? selectedSkill.evidenceExcerpts
                    : selectedCluster.evidenceExcerpts
                  ).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No verified code excerpts yet for this node.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {(selectedSkill
                        ? selectedSkill.evidenceExcerpts
                        : selectedCluster.evidenceExcerpts
                      )
                        .slice(0, 4)
                        .map((ex) => (
                          <div
                            key={ex.id}
                            className="p-2.5 rounded-lg bg-[#070B14] border border-slate-800 space-y-1"
                          >
                            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                              <span className="text-blue-300">{ex.skillName}</span>
                              <span>
                                {ex.sourceFilename}:{ex.startLine}–{ex.endLine}
                              </span>
                            </div>
                            <pre className="text-[11px] font-mono text-slate-200 overflow-x-auto">
                              <code>{ex.excerpt}</code>
                            </pre>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Missing Evidence & Suggested Next Challenge */}
                {selectedCluster.missingSkills.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/25 space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Missing Evidence ({selectedCluster.missingSkills.length})
                    </div>
                    <p className="text-xs text-slate-300">
                      Not yet proven:{' '}
                      {selectedCluster.missingSkills
                        .slice(0, 4)
                        .map((m) => m.name)
                        .join(', ')}
                      {selectedCluster.missingSkills.length > 4 ? '...' : ''}
                    </p>
                    {selectedCluster.suggestedChallenge && (
                      <button
                        type="button"
                        disabled={generating}
                        onClick={() =>
                          handleGenerateChallenge(
                            selectedSkill && selectedSkill.visualStatus !== 'evidence_available'
                              ? selectedSkill.slug
                              : selectedCluster.suggestedChallenge!.skillSlug,
                            selectedSkill && selectedSkill.visualStatus !== 'evidence_available'
                              ? selectedSkill.name
                              : selectedCluster.suggestedChallenge!.skillName
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
                      >
                        <Target className="w-3.5 h-3.5" />
                        {generating
                          ? 'Generating Challenge...'
                          : `Generate Challenge: ${
                              selectedSkill && selectedSkill.visualStatus !== 'evidence_available'
                                ? selectedSkill.name
                                : selectedCluster.suggestedChallenge.skillName
                            }`}
                      </button>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-400">Select a node on the skill graph to inspect details.</p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
