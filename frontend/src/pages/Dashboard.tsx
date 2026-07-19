import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Code2, Flame, Mic, Trophy, ArrowUpRight } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { PageHeader, StatCard, Spinner } from "../components/UI";
import type { DashboardStats } from "../types";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<DashboardStats>("/dashboard/stats").then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><Spinner /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${user?.full_name?.split(" ")[0]}`}
        description="Here's where your interview readiness stands right now."
        actions={
          <Link to="/hr-interview" className="btn-primary">
            Start mock interview <ArrowUpRight size={16} />
          </Link>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Points" value={stats?.total_points ?? 0} icon={<Trophy size={16} />} accent="amber" />
        <StatCard label="Problems Solved" value={stats?.problems_solved ?? 0} icon={<Code2 size={16} />} accent="mint" />
        <StatCard label="Interviews Done" value={stats?.interviews_completed ?? 0} icon={<Mic size={16} />} accent="signal" />
        <StatCard label="Day Streak" value={stats?.current_streak ?? 0} icon={<Flame size={16} />} accent="amber" />
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="card p-6 md:col-span-2">
          <h3 className="font-display font-medium text-ink-100 mb-1">Skill breakdown</h3>
          <p className="text-ink-500 text-sm mb-5">Estimated readiness across core interview competencies.</p>
          <div className="space-y-4">
            {stats && Object.entries(stats.skill_breakdown).map(([skill, value]) => (
              <div key={skill}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-ink-300">{skill}</span>
                  <span className="text-ink-500 font-mono">{value.toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-base-700/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-signal-500 to-mint-400"
                    style={{ width: `${Math.min(value, 100)}%`, transition: "width 0.8s ease" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 flex flex-col">
          <h3 className="font-display font-medium text-ink-100 mb-1">Global rank</h3>
          <p className="text-ink-500 text-sm mb-6">Among everyone practicing on InterviewAce AI.</p>
          <div className="flex-1 flex flex-col items-center justify-center">
            <p className="font-display text-5xl font-semibold text-mint-400 font-tabular">
              #{stats?.global_rank ?? "—"}
            </p>
            <p className="text-ink-500 text-sm mt-2">{stats?.total_points ?? 0} points earned</p>
          </div>
          <Link to="/leaderboard" className="btn-secondary w-full mt-4">View leaderboard</Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mt-5">
        <QuickAction to="/coding" title="Practice DSA" desc="Sharpen algorithmic thinking with timed problems." icon={<Code2 size={18} />} />
        <QuickAction to="/resume" title="Score your resume" desc="Upload and get an instant ATS breakdown." icon={<ArrowUpRight size={18} />} />
        <QuickAction to="/aptitude" title="Aptitude drills" desc="Quantitative, logical & verbal reasoning sets." icon={<Trophy size={18} />} />
      </div>
    </div>
  );
}

function QuickAction({ to, title, desc, icon }: { to: string; title: string; desc: string; icon: React.ReactNode }) {
  return (
    <Link to={to} className="card p-5 hover:border-mint-500/30 transition-colors group">
      <div className="h-9 w-9 rounded-lg bg-base-700/60 border border-border flex items-center justify-center text-ink-300 group-hover:text-mint-400 group-hover:border-mint-500/30 transition-colors mb-3">
        {icon}
      </div>
      <p className="font-medium text-ink-100">{title}</p>
      <p className="text-ink-500 text-sm mt-1">{desc}</p>
    </Link>
  );
}
