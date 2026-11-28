import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  FileSearch,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  AlertTriangle,
} from 'lucide-react';
import { ProofLoopLogo } from '../components/ProofLoopLogo';
import { api } from '../services/api';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [loadingDemo, setLoadingDemo] = useState(false);

  const handleExploreDemo = async () => {
    setLoadingDemo(true);
    try {
      await api.getDashboard();
    } catch {
      // Navigate to dashboard which handles API feedback gracefully
    } finally {
      setLoadingDemo(false);
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 animate-page-enter">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-blue-600 focus:text-white focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-xl supports-[backdrop-filter]:bg-[#070B14]/75">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            aria-label="ProofLoop home"
            className="transition-transform duration-200 hover:scale-[1.01]"
          >
            <ProofLoopLogo />
          </Link>

          <nav
            aria-label="Landing page sections"
            className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#0D1322]/90 border border-slate-800/90"
          >
            <a
              href="#how-it-works"
              className="px-3 py-1.5 rounded-lg text-xs sm:text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all duration-200"
            >
              How it works
            </a>
            <a
              href="#example-map"
              className="px-3 py-1.5 rounded-lg text-xs sm:text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all duration-200"
            >
              Skill Map
            </a>
            <Link
              to="/skill-graph"
              className="px-3 py-1.5 rounded-lg text-xs sm:text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all duration-200"
            >
              Interactive Graph
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleExploreDemo}
              disabled={loadingDemo}
              className="px-3.5 py-1.5 rounded-xl border border-slate-700 bg-[#0D1322]/80 hover:border-slate-500 hover:bg-slate-800/70 text-xs sm:text-sm font-medium text-slate-200 transition-all duration-200"
            >
              {loadingDemo ? 'Loading...' : 'Explore Demo'}
            </button>
            <Link
              to="/upload"
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-medium shadow-md shadow-blue-600/20 transition-all duration-200"
            >
              Build Profile
            </Link>
          </div>
        </div>
      </header>

      <main id="landing-main" tabIndex={-1} className="focus:outline-none">

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-grid-subtle border-b border-slate-800/70">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(59,130,246,0.16), rgba(139,92,246,0.06) 40%, transparent 72%)',
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Don't just claim your skills. Prove them.
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.08]">
              Your skills deserve proof.
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-slate-300 leading-relaxed">
              Turn your projects, assignments and code into an intelligent, evidence-backed technical skill profile.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/upload"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-lg shadow-blue-600/20 transition-all"
              >
                Build My Skill Profile
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleExploreDemo}
                disabled={loadingDemo}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0D1322] hover:bg-[#121A2F] border border-slate-700 text-slate-100 font-medium transition-all"
              >
                {loadingDemo ? 'Opening Demo...' : 'Explore Demo'}
              </button>
            </div>
          </div>

          {/* Product Preview Card */}
          <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-slate-800 bg-[#0D1322]/95 shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-[#090E1A]">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span>ArrayStats.java → ProofLoop Evidence Pipeline</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                Line-Verified Evidence
              </span>
            </div>
            <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800">
              <div className="p-5 font-mono text-xs sm:text-sm text-slate-300 space-y-1.5 overflow-x-auto">
                <p className="text-slate-500">// Submitted student work (Lines 12–21)</p>
                <p>
                  <span className="text-blue-400">public static double</span> computeAverage(
                  <span className="text-violet-300">int[]</span> values) {'{'}
                </p>
                <p className="pl-4 text-emerald-300 bg-emerald-500/10 rounded px-1">
                  if (values.length == 0) return 0.0;
                </p>
                <p className="pl-4">int total = 0;</p>
                <p className="pl-4 text-blue-200 bg-blue-500/10 rounded px-1">
                  for (int i = 0; i &lt; values.length; i++) total += values[i];
                </p>
                <p className="pl-4">return (double) total / values.length;</p>
                <p>{'}'}</p>
              </div>
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                    Extracted Skill Evidence
                  </span>
                  <span className="text-xs text-slate-400">Confidence: High</span>
                </div>
                <div className="p-3 rounded-lg bg-[#121A2F] border border-emerald-500/30">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-slate-100">Java Arrays & Methods</span>
                    <span className="text-xs text-emerald-300">Demonstrated</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Indexed traversal with empty-array guard in <code className="text-slate-200">ArrayStats.java:12-21</code>.
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#121A2F] border border-amber-500/30">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-slate-100">OOP Inheritance Gap Detected</span>
                    <span className="text-xs text-amber-300">Incomplete Evidence</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Class declared, but no inheritance or method overriding yet. Next challenge ready.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How ProofLoop Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">How ProofLoop Works</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
            From raw coursework to verifiable technical proof.
          </h2>
        </div>
        <div className="mt-10 grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: Code2,
              title: 'Submit real code',
              desc: 'Upload Java, Python, JavaScript, TypeScript, HTML, or CSS files—or paste directly. ProofLoop inspects code statically without executing it.',
            },
            {
              step: '02',
              icon: FileSearch,
              title: 'Extract line-level evidence',
              desc: 'AI maps exact code excerpts and line numbers to a structured engineering skill taxonomy, distinguishing demonstrated concepts from partial attempts.',
            },
            {
              step: '03',
              icon: Target,
              title: 'Close evidence gaps',
              desc: 'Spot where claimed resume skills lack proof, then complete targeted micro-challenges that generate new verified skill evidence.',
            },
          ].map((item) => (
            <div key={item.step} className="card-surface rounded-2xl p-6 card-surface-hover">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs text-slate-500">{item.step}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Key Features */}
      <section className="border-y border-slate-800/70 bg-[#090E1A]/70 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">Capabilities</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
              Built for honest, inspectable skill intelligence.
            </h2>
          </div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Layers,
                title: 'Structured Skill Taxonomy',
                desc: 'Maps code across Java, Python, Frontend, Data Structures, OOP, and Problem Solving.',
              },
              {
                icon: GitBranch,
                title: 'Interactive Skill Graph',
                desc: 'Explore every skill cluster, inspect supporting files, and jump directly to missing evidence.',
              },
              {
                icon: AlertTriangle,
                title: 'Evidence Gap Detector',
                desc: 'Compares declared resume skills against submitted code to surface unsubstantiated claims.',
              },
              {
                icon: Target,
                title: 'Targeted Proof Challenges',
                desc: 'Generates practical coding challenges scoped precisely to the missing concept you need to prove.',
              },
              {
                icon: ShieldCheck,
                title: 'No Arbitrary Scores',
                desc: 'ProofLoop never claims mastery from one snippet—it labels evidence honestly with uncertainty notes.',
              },
              {
                icon: CheckCircle2,
                title: 'Gemini AI + Offline Demo',
                desc: 'Powered by Google GenAI structured JSON outputs with a deterministic offline demo analyzer built in.',
              },
            ].map((feat) => (
              <div key={feat.title} className="card-surface rounded-xl p-5">
                <feat.icon className="w-5 h-5 text-blue-400" />
                <h3 className="mt-3 text-base font-semibold text-slate-100">{feat.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Example Skill Evidence Map */}
      <section id="example-map" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Example Evidence Map
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
              Every skill links back to exact lines of your work.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
              Instead of listing &ldquo;Java&rdquo; or &ldquo;OOP&rdquo; as an unverified bullet point, ProofLoop tracks which sub-skills are verified, which are partial, and what needs one more project to prove.
            </p>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Inspect Alex Sharma&apos;s live demo graph
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-7 card-surface rounded-2xl p-6 space-y-4">
            {[
              {
                skill: 'Java Arrays',
                project: 'ArrayStats.java (Lines 17–20)',
                status: 'Evidence available',
                tone: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300',
                excerpt: 'for (int i = 0; i < values.length; i++) { total += values[i]; }',
              },
              {
                skill: 'Python Recursion',
                project: 'recursion_toolkit.py (Lines 1–6)',
                status: 'Evidence available',
                tone: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300',
                excerpt: 'if n <= 1: return 1; return n * factorial(n - 1)',
              },
              {
                skill: 'OOP Inheritance & Polymorphism',
                project: 'Declared on profile — awaiting extends/@Override',
                status: 'Incomplete evidence',
                tone: 'border-amber-500/30 bg-amber-500/5 text-amber-300',
                excerpt: 'Recommended challenge: Book & DigitalBook inheritance hierarchy',
              },
            ].map((row) => (
              <div key={row.skill} className={`rounded-xl border p-4 ${row.tone}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-slate-100">{row.skill}</span>
                  <span className="text-xs font-medium">{row.status}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{row.project}</p>
                <pre className="mt-2 p-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto">
                  {row.excerpt}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Evidence Matters */}
      <section className="border-t border-slate-800/70 bg-[#090E1A]/50 py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Why evidence matters</h2>
            <p className="mt-3 text-slate-400 text-sm sm:text-base">
              Students complete dozens of labs and projects, yet resumes compress months of engineering effort into unverified keywords.
            </p>
          </div>
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            <div className="card-surface rounded-2xl p-6 border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Traditional Resume Claims
              </span>
              <ul className="mt-4 space-y-3 text-sm text-slate-400">
                <li>• Lists &ldquo;Java, Python, OOP, Data Structures&rdquo; with zero backing context</li>
                <li>• Cannot distinguish a single tutorial snippet from sustained practice</li>
                <li>• Leaves students unaware of missing foundational concepts until interviews</li>
              </ul>
            </div>
            <div className="card-surface rounded-2xl p-6 border-blue-500/30">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                ProofLoop Evidence Profile
              </span>
              <ul className="mt-4 space-y-3 text-sm text-slate-200">
                <li>• Anchors each technical concept to exact files, line ranges, and explanations</li>
                <li>• Clearly flags partial evidence and areas needing deeper verification</li>
                <li>• Turns every completed challenge into durable, inspectable proof</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-b from-[#0D1322] to-[#090E1A] p-8 sm:p-12 shadow-2xl">
          <h2 className="text-2xl sm:text-4xl font-bold text-white">
            Ready to turn coursework into proof?
          </h2>
          <p className="mt-3 text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Explore Alex Sharma&apos;s interactive demo profile or upload your own code to see line-level skill analysis in action.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/upload"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
            >
              Build My Skill Profile
            </Link>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate-700 hover:border-slate-500 text-slate-200 font-medium transition-colors"
            >
              Explore Demo
            </button>
          </div>
        </div>
      </section>
      </main>

      {/* 7. Footer */}
      <footer className="border-t border-slate-800/70 py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <ProofLoopLogo size={22} />
            <span>Don&apos;t just claim your skills. Prove them.</span>
          </div>
          <p>
            Educational skill evidence insights only — not official academic grading or certification.
          </p>
        </div>
      </footer>
    </div>
  );
};
