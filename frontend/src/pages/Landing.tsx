import { Link } from "react-router-dom";
import { ArrowRight, Code2, FileText, Mic, Trophy, Brain, Building2 } from "lucide-react";

const FEATURES = [
  { icon: Code2, title: "Coding Practice", desc: "DSA problems with a real code runner, timers, and submission history." },
  { icon: FileText, title: "Resume & ATS Score", desc: "Upload your resume and get an instant ATS score with missing-skill gaps." },
  { icon: Mic, title: "HR Interview AI", desc: "Practice with an AI interviewer and get communication, confidence & technical scores." },
  { icon: Building2, title: "Company Questions", desc: "Curated question banks for Amazon, Google, Microsoft, Meta and more." },
  { icon: Brain, title: "Aptitude Drills", desc: "Quantitative, logical and verbal practice sets with instant explanations." },
  { icon: Trophy, title: "Leaderboard", desc: "Track your rank against everyone preparing alongside you." },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="max-w-7xl mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-mint-500/15 border border-mint-500/30 flex items-center justify-center">
            <span className="signal-dot" />
          </div>
          <span className="font-display font-semibold tracking-tight">InterviewAce AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost">Sign in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-6 pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-base-800/60 px-3 py-1 text-xs font-mono text-mint-400 mb-6">
          <span className="signal-dot" /> readiness score updates in real time
        </div>
        <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight leading-[1.1]">
          Train for the interview<br /> like it's <span className="text-mint-400">production</span>.
        </h1>
        <p className="text-ink-500 text-lg mt-6 max-w-2xl mx-auto">
          DSA drills, AI-run HR interviews, ATS-scored resumes, and company-specific question
          banks — all in one dashboard that tracks exactly where you stand.
        </p>
        <div className="flex items-center justify-center gap-3 mt-9">
          <Link to="/register" className="btn-primary text-base px-6 py-3">
            Start practicing free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-6 py-3">I have an account</Link>
        </div>

        <div className="mt-16 card p-6 md:p-8 text-left max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <span className="h-3 w-3 rounded-full bg-rose-500/70" />
            <span className="h-3 w-3 rounded-full bg-amber-500/70" />
            <span className="h-3 w-3 rounded-full bg-mint-500/70" />
            <span className="font-mono text-xs text-ink-700 ml-2">readiness_report.json</span>
          </div>
          <pre className="font-mono text-sm text-ink-300 leading-relaxed overflow-x-auto">
{`{
  "candidate": "you",
  "dsa_solved": 128,
  "ats_score": 87,
  "mock_interviews": 14,
  "communication_score": 82,
  "status": "interview_ready"
}`}
          </pre>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="h-10 w-10 rounded-lg bg-signal-500/10 border border-signal-500/20 flex items-center justify-center text-signal-400 mb-4">
                <Icon size={20} />
              </div>
              <h3 className="font-display font-medium text-ink-100">{title}</h3>
              <p className="text-ink-500 text-sm mt-1.5">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-ink-700">
          <span>© {new Date().getFullYear()} InterviewAce AI. Built for practice, not surveillance.</span>
          <span className="font-mono">v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}
