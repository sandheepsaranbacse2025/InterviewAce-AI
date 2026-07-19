import { Award, Flame, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PageHeader } from "../components/UI";

export default function Profile() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Profile" title="Your profile" description="Account details, streaks, and achievements." />

      <div className="card p-6 flex items-center gap-5 mb-5">
        <div className="h-16 w-16 rounded-full bg-signal-500/15 border border-signal-500/30 flex items-center justify-center font-display text-2xl text-signal-400">
          {user.full_name[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-display text-xl font-medium text-ink-100 flex items-center gap-2">
            {user.full_name}
            {user.is_admin && <span className="badge bg-signal-500/10 text-signal-400 border border-signal-500/20"><ShieldCheck size={12} /> Admin</span>}
          </p>
          <p className="text-ink-500 text-sm flex items-center gap-1.5 mt-1"><Mail size={13} /> {user.email}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <div className="card p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400"><Flame size={20} /></div>
          <div>
            <p className="text-ink-500 text-sm">Current streak</p>
            <p className="font-display text-2xl font-semibold text-ink-100 font-tabular">{user.current_streak} days</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-mint-500/10 border border-mint-500/20 flex items-center justify-center text-mint-400"><Award size={20} /></div>
          <div>
            <p className="text-ink-500 text-sm">Longest streak</p>
            <p className="font-display text-2xl font-semibold text-ink-100 font-tabular">{user.longest_streak} days</p>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <p className="text-ink-500 text-sm">Member since</p>
        <p className="text-ink-100 mt-1">{new Date(user.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p>
      </div>
    </div>
  );
}
