import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { DeclaredSkillDTO, EvidenceGapDTO, SkillSummaryDTO } from '../types/api';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/ToastContext';

export const GapsPage: React.FC = () => {
  const [declaredSkills, setDeclaredSkills] = useState<DeclaredSkillDTO[]>([]);
  const [allSkills, setAllSkills] = useState<SkillSummaryDTO[]>([]);
  const [gaps, setGaps] = useState<EvidenceGapDTO[]>([]);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [partialCount, setPartialCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [newSkillSlug, setNewSkillSlug] = useState('');
  const [newLevel, setNewLevel] = useState<'beginner' | 'intermediate' | 'familiar'>('familiar');
  const [savingSkill, setSavingSkill] = useState(false);
  const [generatingGapId, setGeneratingGapId] = useState<number | null>(null);

  const { notify } = useToast();
  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    try {
      const [gapRes, skillsRes] = await Promise.all([
        api.getGaps(),
        api.getSkillsAndGraph(),
      ]);
      setDeclaredSkills(gapRes.declaredSkills);
      setGaps(gapRes.gaps);
      setVerifiedCount(gapRes.verifiedSkillCount);
      setPartialCount(gapRes.partialSkillCount);
      setAllSkills(skillsRes.skills);
      if (!newSkillSlug && skillsRes.skills.length > 0) {
        const undeclared = skillsRes.skills.find(
          (s) => !gapRes.declaredSkills.some((d) => d.skillId === s.id)
        );
        setNewSkillSlug((undeclared ?? skillsRes.skills[0]).slug);
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load gap analysis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeclareSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillSlug) return;
    setSavingSkill(true);
    try {
      await api.declareSkill({ skillSlug: newSkillSlug, declaredLevel: newLevel });
      notify('success', 'Declared skill updated.');
      await loadData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to declare skill.');
    } finally {
      setSavingSkill(false);
    }
  };

  const handleRemoveDeclared = async (skillId: number, skillName: string) => {
    try {
      await api.removeDeclaredSkill(skillId);
      notify('info', `Removed "${skillName}" from declared skills.`);
      await loadData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to remove declared skill.');
    }
  };

  const handleGenerateChallenge = async (gap: EvidenceGapDTO) => {
    setGeneratingGapId(gap.id);
    try {
      await api.generateChallenge({ gapId: gap.id, skillSlug: gap.skillSlug });
      notify('success', `Generated proof challenge for ${gap.skillName}.`);
      navigate('/challenges');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to generate challenge.');
    } finally {
      setGeneratingGapId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-amber-400" />
          Evidence Gap Detector
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Compares your declared skills against verified code evidence to highlight claims needing concrete proof.
        </p>
      </div>

      {/* Comparison Strip: A. Declared vs B. Verified vs C. Missing */}
      <section className="grid sm:grid-cols-3 gap-4">
        <div className="card-surface rounded-2xl p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            A. Declared Skills
          </span>
          <p className="mt-2 text-3xl font-bold text-white">{declaredSkills.length}</p>
          <p className="mt-1 text-xs text-slate-500">Skills claimed on Alex&apos;s student profile</p>
        </div>
        <div className="card-surface rounded-2xl p-5 border-emerald-500/25">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
            B. Verified in Code
          </span>
          <p className="mt-2 text-3xl font-bold text-white">{verifiedCount}</p>
          <p className="mt-1 text-xs text-slate-400">
            Plus {partialCount} partial skill{partialCount === 1 ? '' : 's'} with initial code excerpts
          </p>
        </div>
        <div className="card-surface rounded-2xl p-5 border-amber-500/25">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            C. Open Evidence Gaps
          </span>
          <p className="mt-2 text-3xl font-bold text-white">{gaps.length}</p>
          <p className="mt-1 text-xs text-slate-400">
            Areas where evidence is missing or needs deeper verification
          </p>
        </div>
      </section>

      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-900/70 border border-slate-800 animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Declared Skills Manager */}
          <section className="lg:col-span-4 card-surface rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-white">Your Declared Skills</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Add or remove skills you list on your resume to test evidence coverage.
              </p>
            </div>

            <form onSubmit={handleDeclareSkill} className="space-y-2.5">
              <div>
                <label htmlFor="declare-skill-select" className="sr-only">
                  Choose skill to declare
                </label>
                <select
                  id="declare-skill-select"
                  value={newSkillSlug}
                  onChange={(e) => setNewSkillSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 text-xs sm:text-sm text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {allSkills.map((sk) => (
                    <option key={sk.slug} value={sk.slug}>
                      {sk.category}: {sk.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <select
                  aria-label="Declared familiarity level"
                  value={newLevel}
                  onChange={(e) =>
                    setNewLevel(e.target.value as DeclaredSkillDTO['declaredLevel'])
                  }
                  className="flex-1 px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                >
                  <option value="beginner">Beginner</option>
                  <option value="familiar">Familiar</option>
                  <option value="intermediate">Intermediate</option>
                </select>
                <button
                  type="submit"
                  disabled={savingSkill}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </form>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {declaredSkills.map((decl) => {
                const matchingSkill = allSkills.find((s) => s.id === decl.skillId);
                return (
                  <div
                    key={decl.id}
                    className="p-3 rounded-xl bg-[#090E1A] border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-100 truncate">{decl.skillName}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 capitalize">{decl.declaredLevel}</span>
                        {matchingSkill && <StatusBadge status={matchingSkill.visualStatus} />}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDeclared(decl.skillId, decl.skillName)}
                      aria-label={`Remove declared skill ${decl.skillName}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Gap Analysis Cards */}
          <section className="lg:col-span-8 space-y-4">
            <h2 className="text-base font-semibold text-white">
              Identified Evidence Gaps ({gaps.length})
            </h2>

            {gaps.length === 0 ? (
              <div className="card-surface rounded-2xl p-8 text-center border-emerald-500/30">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="mt-2 text-base font-semibold text-white">
                  All declared skills are backed by submission evidence!
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Declare additional skills on the left or upload new code to continue building proof.
                </p>
              </div>
            ) : (
              gaps.map((gap) => (
                <div
                  key={gap.id}
                  className="card-surface rounded-2xl p-5 sm:p-6 border-amber-500/25 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-semibold text-white">{gap.skillName}</h3>
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {gap.category}
                        </span>
                        {gap.isDeclared && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            Declared ({gap.declaredLevel})
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleGenerateChallenge(gap)}
                      disabled={generatingGapId === gap.id}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors"
                    >
                      <Target className="w-3.5 h-3.5" />
                      {generatingGapId === gap.id ? 'Generating...' : 'Generate Proof Challenge'}
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#090E1A] border border-slate-800">
                      <p className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
                        Existing Evidence
                      </p>
                      <p className="mt-1.5 text-slate-300 leading-relaxed">{gap.existingEvidence}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#090E1A] border border-amber-500/20">
                      <p className="font-semibold text-amber-300 uppercase tracking-wider text-[11px] flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Missing Evidence
                      </p>
                      <p className="mt-1.5 text-slate-200 leading-relaxed">{gap.missingEvidence}</p>
                    </div>
                  </div>

                  <div className="text-sm text-slate-300 space-y-1.5">
                    <p>
                      <strong className="text-slate-200">AI Insight:</strong> {gap.explanation}
                    </p>
                    <p className="text-xs text-blue-300">
                      <strong>Recommended action:</strong> {gap.recommendedAction}
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
};
