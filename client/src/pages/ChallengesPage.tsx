import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Play,
  Sparkles,
  Target,
  XCircle,
  GitBranch,
} from 'lucide-react';
import { api } from '../services/api';
import { ChallengeDTO, SkillSummaryDTO, SupportedLanguage } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/ToastContext';

const STARTER_FILENAMES: Record<SupportedLanguage, string> = {
  Java: 'Solution.java',
  Python: 'solution.py',
  JavaScript: 'solution.js',
  TypeScript: 'solution.ts',
  HTML: 'solution.html',
  CSS: 'solution.css',
};

const STARTER_TEMPLATES: Record<SupportedLanguage, string> = {
  Java: `class Book {
    protected String title;
    protected String author;

    public Book(String title, String author) {
        this.title = title;
        this.author = author;
    }

    public String getSummary() {
        return title + " by " + author;
    }
}

public class DigitalBook extends Book {
    private String format;

    public DigitalBook(String title, String author, String format) {
        super(title, author);
        this.format = format;
    }

    @Override
    public String getSummary() {
        return title + " by " + author + " [" + format + "]";
    }
}`,
  Python: `def solve(items: list) -> dict:
    if not items:
        return {}
    counts = {}
    for item in items:
        counts[item] = counts.get(item, 0) + 1
    return counts`,
  JavaScript: `export function filterByLanguage(projects, language) {
  if (!Array.isArray(projects) || projects.length === 0) {
    return [];
  }
  return projects.filter((p) => p.language === language);
}`,
  TypeScript: `export function filterItems<T extends { active: boolean }>(items: T[]): T[] {
  if (items.length === 0) return [];
  return items.filter((item) => item.active);
}`,
  HTML: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Challenge</title></head>
<body><main><section><h1>Proof</h1></section></main></body>
</html>`,
  CSS: `.layout-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}`,
};

export const ChallengesPage: React.FC = () => {
  const [challenges, setChallenges] = useState<ChallengeDTO[]>([]);
  const [skills, setSkills] = useState<SkillSummaryDTO[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [genSkillSlug, setGenSkillSlug] = useState('');
  const [genDifficulty, setGenDifficulty] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [generating, setGenerating] = useState(false);

  const [language, setLanguage] = useState<SupportedLanguage>('Java');
  const [filename, setFilename] = useState('DigitalBook.java');
  const [codeContent, setCodeContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const { notify } = useToast();

  const loadData = async (focusChallengeId?: number) => {
    setLoading(true);
    try {
      const [chRes, skRes] = await Promise.all([
        api.listChallenges(),
        api.getSkillsAndGraph(),
      ]);
      setChallenges(chRes.challenges);
      setSkills(skRes.skills);

      const missingFirst = skRes.skills.find((s) => s.visualStatus !== 'evidence_available');
      if (!genSkillSlug && (missingFirst || skRes.skills[0])) {
        setGenSkillSlug((missingFirst ?? skRes.skills[0]).slug);
      }

      const target =
        (focusChallengeId && chRes.challenges.find((c) => c.id === focusChallengeId)) ||
        chRes.challenges[0] ||
        null;

      if (target) {
        selectChallenge(target);
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load challenges.');
    } finally {
      setLoading(false);
    }
  };

  const selectChallenge = (ch: ChallengeDTO) => {
    setSelectedId(ch.id);
    const lang = ch.starterLanguage || 'Java';
    setLanguage(lang);
    setFilename(lang === 'Java' && ch.skillSlug.includes('inheritance') ? 'DigitalBook.java' : STARTER_FILENAMES[lang]);
    setCodeContent(STARTER_TEMPLATES[lang]);
    setShowHints(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedChallenge = challenges.find((c) => c.id === selectedId) ?? challenges[0] ?? null;

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.generateChallenge({
        skillSlug: genSkillSlug || undefined,
        difficulty: genDifficulty,
      });
      notify('success', `Created challenge: "${res.challenge.title}"`);
      await loadData(res.challenge.id);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to generate challenge.');
    } finally {
      setGenerating(false);
    }
  };

  const handleStart = async (ch: ChallengeDTO) => {
    try {
      const res = await api.updateChallengeStatus(ch.id, 'in_progress');
      setChallenges((prev) => prev.map((c) => (c.id === ch.id ? res.challenge : c)));
      notify('info', 'Challenge marked as In Progress.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSubmitSolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge) return;

    setSubmitting(true);
    try {
      const res = await api.submitChallenge(selectedChallenge.id, {
        language,
        filename: filename.trim(),
        codeContent,
      });
      setChallenges((prev) => prev.map((c) => (c.id === selectedChallenge.id ? res.challenge : c)));
      if (res.passed) {
        notify(
          'success',
          `Challenge passed! Created ${res.newEvidenceCount} new skill evidence record(s) linked to your Skill Graph.`
        );
      } else {
        notify('info', 'Submission evaluated — review unmet acceptance criteria below.');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Challenge submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Target className="w-6 h-6 text-violet-400" />
            Next Proof Challenges
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Targeted practical challenges generated from your evidence gaps. Passing a challenge creates verified skill evidence.
          </p>
        </div>

        {/* Challenge Generator Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Target skill for new challenge"
            value={genSkillSlug}
            onChange={(e) => setGenSkillSlug(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0D1322] border border-slate-800 text-xs sm:text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            {skills.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name} ({s.visualStatus === 'evidence_available' ? 'Proven' : 'Gap'})
              </option>
            ))}
          </select>
          <select
            aria-label="Challenge difficulty"
            value={genDifficulty}
            onChange={(e) =>
              setGenDifficulty(e.target.value as ChallengeDTO['difficulty'])
            }
            className="px-3 py-2 rounded-xl bg-[#0D1322] border border-slate-800 text-xs sm:text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs sm:text-sm font-medium"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Generate Challenge
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-96 rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Challenge List */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your Challenges ({challenges.length})
            </h2>
            {challenges.map((ch) => {
              const active = selectedChallenge?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChallenge(ch)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    active
                      ? 'bg-[#121A2F] border-blue-500/60 shadow-lg'
                      : 'bg-[#0D1322] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-white leading-snug">{ch.title}</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <StatusBadge status={ch.status} />
                    <span className="text-[11px] text-slate-400 capitalize">{ch.difficulty}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Target skill: {ch.skillTested}</p>
                </button>
              );
            })}
          </div>

          {/* Challenge Detail + Submission Workspace */}
          {selectedChallenge ? (
            <div className="lg:col-span-8 space-y-5">
              <div className="card-surface rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-white">{selectedChallenge.title}</h2>
                      <StatusBadge status={selectedChallenge.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Skill Tested: <strong className="text-blue-300">{selectedChallenge.skillTested}</strong> · Difficulty:{' '}
                      <span className="capitalize">{selectedChallenge.difficulty}</span> ·{' '}
                      {selectedChallenge.generatedMode === 'live' ? 'Live Gemini AI' : 'Demo Generator'}
                    </p>
                  </div>
                  {selectedChallenge.status === 'not_started' && (
                    <button
                      type="button"
                      onClick={() => handleStart(selectedChallenge)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start Challenge
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-200 leading-relaxed">{selectedChallenge.problemStatement}</p>

                <div className="grid sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-[#090E1A] border border-slate-800">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Requirements
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {selectedChallenge.requirements.map((req, i) => (
                        <li key={i}>• {req}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-[#090E1A] border border-slate-800">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Acceptance Criteria
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {selectedChallenge.acceptanceCriteria.map((ac, i) => (
                        <li key={i}>✓ {ac}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="text-xs text-slate-400">
                  <strong className="text-slate-300">Expected Learning Outcome:</strong>{' '}
                  {selectedChallenge.expectedLearningOutcome}
                </p>

                {selectedChallenge.hints.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowHints((s) => !s)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                      {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {showHints ? 'Hide Hints' : `Show Hints (${selectedChallenge.hints.length})`}
                    </button>
                    {showHints && (
                      <ul className="mt-2 p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 space-y-1 text-xs text-slate-300">
                        {selectedChallenge.hints.map((h, i) => (
                          <li key={i}>💡 {h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Challenge Code Submission Form */}
              <form onSubmit={handleSubmitSolution} className="card-surface rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-white">Submit Solution for Verification</h3>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Solution language"
                      value={language}
                      onChange={(e) => {
                        const l = e.target.value as SupportedLanguage;
                        setLanguage(l);
                        setFilename(STARTER_FILENAMES[l]);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#070B14] border border-slate-800 text-xs text-slate-200"
                    >
                      {(['Java', 'Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS'] as SupportedLanguage[]).map(
                        (l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        )
                      )}
                    </select>
                    <input
                      type="text"
                      aria-label="Solution filename"
                      value={filename}
                      onChange={(e) => setFilename(e.target.value)}
                      className="w-36 px-2.5 py-1.5 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-mono text-slate-200"
                    />
                  </div>
                </div>

                <textarea
                  aria-label="Challenge code editor"
                  rows={12}
                  value={codeContent}
                  onChange={(e) => setCodeContent(e.target.value)}
                  spellCheck={false}
                  className="w-full p-4 rounded-xl bg-[#070B14] border border-slate-800 focus:border-blue-500 focus:outline-none font-mono text-xs sm:text-sm text-slate-100 leading-relaxed"
                  required
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Challenge completes only after passing every acceptance check.
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-medium"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      'Analyze & Submit Solution'
                    )}
                  </button>
                </div>
              </form>

              {/* Latest Evaluation Result */}
              {selectedChallenge.latestSubmission && (
                <div
                  className={`card-surface rounded-2xl p-6 space-y-4 ${
                    selectedChallenge.latestSubmission.passed
                      ? 'border-emerald-500/40'
                      : 'border-amber-500/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {selectedChallenge.latestSubmission.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-amber-400" />
                      )}
                      <h3 className="text-base font-semibold text-white">
                        {selectedChallenge.latestSubmission.passed
                          ? 'Verification Passed — Skill Evidence Recorded'
                          : 'Additional Evidence Needed'}
                      </h3>
                    </div>
                    {selectedChallenge.latestSubmission.passed && (
                      <Link
                        to="/skill-graph"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 hover:text-emerald-200"
                      >
                        <GitBranch className="w-3.5 h-3.5" />
                        View Updated Skill Graph
                      </Link>
                    )}
                  </div>
                  <p className="text-sm text-slate-300">
                    {selectedChallenge.latestSubmission.feedback}
                  </p>
                  <div className="space-y-2">
                    {selectedChallenge.latestSubmission.criteriaResults.map((cr, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#090E1A] border border-slate-800 flex items-start gap-2.5 text-xs"
                      >
                        {cr.met ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-medium text-slate-200">{cr.criterion}</p>
                          <p className="text-slate-400 mt-0.5">{cr.observation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="lg:col-span-8 card-surface rounded-2xl p-8 text-center">
              <p className="text-slate-300">No challenges yet. Generate one above!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
