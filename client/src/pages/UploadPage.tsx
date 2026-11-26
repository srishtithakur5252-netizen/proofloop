import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api, ApiClientError } from '../services/api';
import { SupportedLanguage } from '../types/api';
import { useToast } from '../components/ToastContext';

const LANGUAGE_OPTIONS: Array<{
  language: SupportedLanguage;
  ext: string;
  sampleFile: string;
  sampleCode: string;
}> = [
  {
    language: 'Java',
    ext: '.java',
    sampleFile: 'LibraryManager.java',
    sampleCode: `class Book {
    protected String title;

    public Book(String title) {
        this.title = title;
    }

    public String describe() {
        return "Print Book: " + title;
    }
}

public class LibraryManager extends Book {
    private int fileSizeMb;

    public LibraryManager(String title, int fileSizeMb) {
        super(title);
        this.fileSizeMb = fileSizeMb;
    }

    @Override
    public String describe() {
        return "Digital Book: " + title + " (" + fileSizeMb + "MB)";
    }

    public static void main(String[] args) {
        Book item = new LibraryManager("Clean Architecture", 12);
        System.out.println(item.describe());
    }
}`,
  },
  {
    language: 'Python',
    ext: '.py',
    sampleFile: 'grade_tracker.py',
    sampleCode: `def summarize_scores(records: list[dict]) -> dict:
    totals = {}
    for entry in records:
        subject = entry["subject"]
        totals[subject] = totals.get(subject, 0) + entry["score"]
    return totals

if __name__ == "__main__":
    sample = [{"subject": "DSA", "score": 88}, {"subject": "OOP", "score": 92}]
    print(summarize_scores(sample))`,
  },
  {
    language: 'JavaScript',
    ext: '.js',
    sampleFile: 'skillFilter.js',
    sampleCode: `const filterVerifiedSkills = (skills) => {
  if (!Array.isArray(skills) || skills.length === 0) return [];
  return skills.filter((item) => item.status === 'demonstrated');
};

const renderButton = document.querySelector('#filter-btn');
if (renderButton) {
  renderButton.addEventListener('click', () => {
    console.log(filterVerifiedSkills([]));
  });
}`,
  },
  {
    language: 'TypeScript',
    ext: '.ts',
    sampleFile: 'evidenceParser.ts',
    sampleCode: `interface SkillClaim {
  name: string;
  verified: boolean;
}

export const getVerifiedClaims = (claims: SkillClaim[]): string[] => {
  return claims.filter((c) => c.verified).map((c) => c.name);
};`,
  },
  {
    language: 'HTML',
    ext: '.html',
    sampleFile: 'showcase.html',
    sampleCode: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Project Showcase</title>
</head>
<body>
  <header><nav><a href="#work">Work</a></nav></header>
  <main id="work"><article><h1>ProofLoop Demo</h1></article></main>
  <footer>Built for technical proof</footer>
</body>
</html>`,
  },
  {
    language: 'CSS',
    ext: '.css',
    sampleFile: 'gridLayout.css',
    sampleCode: `.skill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}

@media (max-width: 640px) {
  .skill-grid {
    grid-template-columns: 1fr;
  }
}`,
  },
];

const EXT_TO_LANG: Record<string, SupportedLanguage> = {
  '.java': 'Java',
  '.py': 'Python',
  '.js': 'JavaScript',
  '.ts': 'TypeScript',
  '.html': 'HTML',
  '.htm': 'HTML',
  '.css': 'CSS',
};

const MAX_BYTES = 102400;

const PIPELINE_STAGES = [
  { key: 'received', label: 'Submission received' },
  { key: 'extracting_concepts', label: 'Extracting concepts' },
  { key: 'mapping_evidence', label: 'Mapping evidence to skills' },
  { key: 'generating_feedback', label: 'Generating feedback' },
];

export const UploadPage: React.FC = () => {
  const [projectName, setProjectName] = useState('');
  const [language, setLanguage] = useState<SupportedLanguage>('Java');
  const [filename, setFilename] = useState('Main.java');
  const [description, setDescription] = useState('');
  const [codeContent, setCodeContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [currentStage, setCurrentStage] = useState<string | null>(null);
  const [savedSubmissionId, setSavedSubmissionId] = useState<number | null>(null);
  const [analysisFailure, setAnalysisFailure] = useState<string | null>(null);

  const navigate = useNavigate();
  const { notify } = useToast();

  const handleLanguageChange = (nextLang: SupportedLanguage) => {
    setLanguage(nextLang);
    const meta = LANGUAGE_OPTIONS.find((l) => l.language === nextLang);
    if (meta && (!filename || filename.startsWith('Main.') || Object.values(EXT_TO_LANG).length > 0)) {
      const base = filename.includes('.') ? filename.slice(0, filename.lastIndexOf('.')) : 'Main';
      setFilename(`${base || 'Main'}${meta.ext}`);
    }
  };

  const handleFileSelect = async (file: File | null) => {
    setValidationError(null);
    if (!file) return;

    const dotIdx = file.name.lastIndexOf('.');
    const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
    const inferredLang = EXT_TO_LANG[ext];

    if (!inferredLang) {
      setValidationError(
        `Unsupported file extension "${ext || 'none'}". Supported types: .java, .py, .js, .ts, .html, .css.`
      );
      return;
    }

    if (file.size > MAX_BYTES) {
      setValidationError(`File "${file.name}" exceeds the 100 KB limit.`);
      return;
    }

    const text = await file.text();
    if (text.includes('\u0000')) {
      setValidationError('Binary content is not allowed.');
      return;
    }

    setSelectedFile(file);
    setLanguage(inferredLang);
    setFilename(file.name);
    if (!projectName.trim()) {
      setProjectName(file.name.slice(0, dotIdx));
    }
    setCodeContent(text);
  };

  const loadSampleSnippet = () => {
    const meta = LANGUAGE_OPTIONS.find((l) => l.language === language) ?? LANGUAGE_OPTIONS[0];
    setProjectName(`${meta.language} Practice Submission`);
    setFilename(meta.sampleFile);
    setDescription(`Sample ${meta.language} submission loaded for ProofLoop evidence inspection.`);
    setCodeContent(meta.sampleCode);
    setSelectedFile(null);
    setValidationError(null);
  };

  // Poll real backend stage while analysis is running
  useEffect(() => {
    if (!submitting || !savedSubmissionId) return;
    const timer = setInterval(async () => {
      try {
        const res = await api.getSubmission(savedSubmissionId);
        if (res.submission.analysisStage) {
          setCurrentStage(res.submission.analysisStage);
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 300);
    return () => clearInterval(timer);
  }, [submitting, savedSubmissionId]);

  const validateBeforeSubmit = (): string | null => {
    if (projectName.trim().length < 2) {
      return 'Project name must be at least 2 characters.';
    }
    if (!filename.trim()) {
      return 'Filename is required.';
    }
    const dotIdx = filename.lastIndexOf('.');
    const ext = dotIdx >= 0 ? filename.slice(dotIdx).toLowerCase() : '';
    const expectedExt = LANGUAGE_OPTIONS.find((l) => l.language === language)?.ext;
    if (ext !== expectedExt && !(language === 'HTML' && ext === '.htm')) {
      return `Filename "${filename}" must end with ${expectedExt} for ${language}.`;
    }
    if (codeContent.trim().length < 10) {
      return 'Please paste or upload at least 10 characters of code.';
    }
    if (new Blob([codeContent]).size > MAX_BYTES) {
      return 'Code content exceeds the 100 KB limit.';
    }
    return null;
  };

  const runAnalysisForId = async (id: number, forceMode?: 'demo') => {
    setSubmitting(true);
    setAnalysisFailure(null);
    setCurrentStage('received');
    try {
      const analyzed = await api.analyzeSubmission(id, forceMode);
      setCurrentStage('generating_feedback');
      notify('success', `Analysis completed (${analyzed.submission.analysisMode === 'live' ? 'Live Gemini AI' : 'Demo Analyzer'}).`);
      navigate(`/analysis/${id}`);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Analysis failed. Your submission was saved and can be retried.';
      setAnalysisFailure(message);
      setCurrentStage('failed');
      notify('error', message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setAnalysisFailure(null);

    const errMsg = validateBeforeSubmit();
    if (errMsg) {
      setValidationError(errMsg);
      return;
    }

    setSubmitting(true);
    setCurrentStage('received');

    try {
      let submissionId = savedSubmissionId;
      if (!submissionId) {
        if (selectedFile && codeContent === (await selectedFile.text())) {
          const formData = new FormData();
          formData.append('file', selectedFile);
          formData.append('projectName', projectName.trim());
          formData.append('language', language);
          formData.append('description', description.trim());
          const created = await api.uploadSubmissionFile(formData);
          submissionId = created.submission.id;
        } else {
          const created = await api.createSubmission({
            projectName: projectName.trim(),
            language,
            filename: filename.trim(),
            description: description.trim(),
            codeContent,
          });
          submissionId = created.submission.id;
        }
        setSavedSubmissionId(submissionId);
      }

      await runAnalysisForId(submissionId);
    } catch (err) {
      setSubmitting(false);
      const msg = err instanceof Error ? err.message : 'Unable to save submission.';
      setValidationError(msg);
      notify('error', msg);
    }
  };

  const stageIndex = PIPELINE_STAGES.findIndex((s) => s.key === currentStage);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Submit Code for Evidence Analysis</h1>
          <p className="mt-1 text-sm text-slate-400">
            Upload a file or paste code directly. ProofLoop never executes submitted code.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSampleSnippet}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-blue-500/50 text-xs font-medium text-slate-200 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          Load Sample {language} Code
        </button>
      </div>

      {/* Security & Responsible AI notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-xs text-slate-300">
        <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <p>
          <strong>Static Evidence Inspection Only:</strong> Uploaded files are validated for extension and size (max 100 KB), stored safely in SQLite, and analyzed statically without execution.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6">
        {/* Left Metadata + File Drop */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <div>
              <label htmlFor="project-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Project Name <span className="text-red-400">*</span>
              </label>
              <input
                id="project-name"
                type="text"
                value={projectName}
                onChange={(e) => {
                  setProjectName(e.target.value);
                  setSavedSubmissionId(null);
                }}
                placeholder="e.g., Library OOP Hierarchy"
                className="w-full px-3.5 py-2 rounded-xl bg-[#070B14] border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-slate-100"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="language-select" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Language
                </label>
                <select
                  id="language-select"
                  value={language}
                  onChange={(e) => {
                    handleLanguageChange(e.target.value as SupportedLanguage);
                    setSavedSubmissionId(null);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-slate-100"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.language} value={opt.language}>
                      {opt.language} ({opt.ext})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filename-input" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Filename
                </label>
                <input
                  id="filename-input"
                  type="text"
                  value={filename}
                  onChange={(e) => {
                    setFilename(e.target.value);
                    setSavedSubmissionId(null);
                  }}
                  placeholder="Main.java"
                  className="w-full px-3 py-2 rounded-xl bg-[#070B14] border border-slate-800 focus:border-blue-500 focus:outline-none text-sm font-mono text-slate-100"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="project-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
                Short Description
              </label>
              <textarea
                id="project-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What problem does this code solve?"
                className="w-full px-3.5 py-2 rounded-xl bg-[#070B14] border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-slate-100 resize-none"
              />
            </div>

            {/* File Input */}
            <div>
              <label
                htmlFor="code-file-input"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Upload Code File (optional)
              </label>
              <label
                htmlFor="code-file-input"
                className="flex flex-col items-center justify-center p-5 rounded-xl border border-dashed border-slate-700 hover:border-blue-500/60 bg-[#070B14]/70 cursor-pointer transition-colors text-center"
              >
                <FileUp className="w-6 h-6 text-blue-400 mb-2" />
                <span className="text-xs font-medium text-slate-200">
                  {selectedFile ? selectedFile.name : 'Choose a .java, .py, .js, .ts, .html, or .css file'}
                </span>
                <span className="text-[11px] text-slate-500 mt-1">Maximum size 100 KB</span>
                <input
                  id="code-file-input"
                  type="file"
                  accept=".java,.py,.js,.ts,.html,.htm,.css"
                  className="sr-only"
                  onChange={(e) => handleFileSelect(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>

          {/* Live Progress State */}
          {(submitting || currentStage) && (
            <div className="card-surface rounded-2xl p-5 space-y-3" aria-live="polite">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Analysis Pipeline Status
              </h2>
              <div className="space-y-2.5">
                {PIPELINE_STAGES.map((stage, idx) => {
                  const isDone = stageIndex > idx || currentStage === 'completed';
                  const isActive = submitting && stageIndex === idx;
                  return (
                    <div key={stage.key} className="flex items-center gap-2.5 text-sm">
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                      )}
                      <span
                        className={
                          isDone
                            ? 'text-emerald-300'
                            : isActive
                              ? 'text-blue-300 font-medium'
                              : 'text-slate-500'
                        }
                      >
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Code Editor */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="card-surface rounded-2xl p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="code-editor" className="text-xs font-medium text-slate-300">
                Code Editor <span className="text-red-400">*</span>
              </label>
              <span className="text-xs text-slate-500 font-mono">
                {codeContent.split('\n').length} lines · {new Blob([codeContent]).size} bytes
              </span>
            </div>
            <textarea
              id="code-editor"
              value={codeContent}
              onChange={(e) => {
                setCodeContent(e.target.value);
                setSavedSubmissionId(null);
              }}
              placeholder={`Paste your ${language} source code here...`}
              spellCheck={false}
              rows={18}
              className="flex-1 w-full p-4 rounded-xl bg-[#070B14] border border-slate-800 focus:border-blue-500 focus:outline-none font-mono text-xs sm:text-sm text-slate-100 leading-relaxed resize-y"
              required
            />

            {validationError && (
              <div
                role="alert"
                className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {analysisFailure && savedSubmissionId && (
              <div
                role="alert"
                className="mt-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30 space-y-3"
              >
                <div className="flex items-start gap-2 text-xs text-red-200">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">AI Analysis Interrupted (Submission #{savedSubmissionId} Saved)</p>
                    <p className="mt-0.5 text-red-300/90">{analysisFailure}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => runAnalysisForId(savedSubmissionId)}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Retry Analysis
                  </button>
                  <button
                    type="button"
                    onClick={() => runAnalysisForId(savedSubmissionId, 'demo')}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-medium"
                  >
                    Run Offline Demo Analyzer
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing Evidence...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze Submission
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
