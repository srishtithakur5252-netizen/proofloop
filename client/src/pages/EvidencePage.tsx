import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileCode2, Search, Upload, ArrowRight, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { EvidenceRecordDTO, SubmissionDTO } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/ToastContext';

export const EvidencePage: React.FC = () => {
  const [submissions, setSubmissions] = useState<SubmissionDTO[]>([]);
  const [records, setRecords] = useState<EvidenceRecordDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState<string>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { notify } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [subRes, skillRes] = await Promise.all([
        api.listSubmissions(),
        api.getSkillsAndGraph(),
      ]);
      setSubmissions(subRes.submissions);
      setRecords(skillRes.evidenceRecords);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load evidence.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteSubmission(deleteTarget.id);
      notify('success', `Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to delete submission.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      const matchesLang = langFilter === 'ALL' || sub.language === langFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        sub.projectName.toLowerCase().includes(q) ||
        sub.filename.toLowerCase().includes(q) ||
        sub.skillsDetected.some((sk) => sk.skillName.toLowerCase().includes(q));
      return matchesLang && matchesQuery;
    });
  }, [submissions, langFilter, search]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (!q) return true;
      return (
        rec.skillName.toLowerCase().includes(q) ||
        rec.conceptName.toLowerCase().includes(q) ||
        rec.projectName.toLowerCase().includes(q) ||
        rec.sourceFilename.toLowerCase().includes(q)
      );
    });
  }, [records, search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">My Evidence</h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect every code submission and line-referenced skill proof record.
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
        >
          <Upload className="w-4 h-4" />
          Submit New Code
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, files, concepts, or skills..."
            aria-label="Search evidence"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D1322] border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-slate-100"
          />
        </div>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          aria-label="Filter by programming language"
          className="px-3.5 py-2.5 rounded-xl bg-[#0D1322] border border-slate-800 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
        >
          <option value="ALL">All Languages</option>
          <option value="Java">Java</option>
          <option value="Python">Python</option>
          <option value="JavaScript">JavaScript</option>
          <option value="TypeScript">TypeScript</option>
          <option value="HTML">HTML</option>
          <option value="CSS">CSS</option>
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 bg-slate-900 rounded-2xl border border-slate-800" />
          ))}
        </div>
      ) : (
        <>
          {/* Submissions Grid */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-white">
              Submissions ({filteredSubmissions.length})
            </h2>
            {filteredSubmissions.length === 0 ? (
              <div className="card-surface rounded-2xl p-8 text-center">
                <FileCode2 className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="mt-2 text-sm text-slate-300">No matching submissions found.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredSubmissions.map((sub) => (
                  <div key={sub.id} className="card-surface rounded-2xl p-5 card-surface-hover flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/analysis/${sub.id}`}
                            className="text-base font-semibold text-white hover:text-blue-300 transition-colors"
                          >
                            {sub.projectName}
                          </Link>
                          <p className="text-xs text-slate-400 font-mono mt-0.5">
                            {sub.filename} · {sub.language}
                          </p>
                        </div>
                        <StatusBadge status={sub.analysisStatus} />
                      </div>
                      {sub.description && (
                        <p className="mt-2.5 text-xs text-slate-400 line-clamp-2">{sub.description}</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {sub.skillsDetected.map((sk) => (
                          <span
                            key={sk.skillId}
                            className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700"
                          >
                            {sk.skillName}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        {sub.isDemoSample ? 'Demo Sample' : 'Student Upload'} ·{' '}
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: sub.id, name: sub.projectName })}
                          aria-label={`Delete ${sub.projectName}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <Link
                          to={`/analysis/${sub.id}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                        >
                          Open Analysis <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Line-Level Evidence Ledger */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-white">
              Extracted Skill Evidence Records ({filteredRecords.length})
            </h2>
            <div className="grid gap-3">
              {filteredRecords.map((rec) => (
                <div key={rec.id} className="card-surface rounded-xl p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-white">{rec.skillName}</span>
                      <StatusBadge status={rec.status} />
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {rec.sourceFilename}:{rec.startLine}–{rec.endLine}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{rec.explanation}</p>
                  <pre className="p-3 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-mono text-blue-100 overflow-x-auto">
                    <code>{rec.excerpt}</code>
                  </pre>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Submission?"
        description={`Deleting "${deleteTarget?.name ?? ''}" removes the code and all evidence records extracted from it.`}
        confirmLabel="Delete"
        destructive
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
