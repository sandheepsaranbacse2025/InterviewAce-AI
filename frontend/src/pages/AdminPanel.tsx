import { useEffect, useState } from "react";
import { Users, Code2, Mic, FileText, Activity } from "lucide-react";
import { api } from "../lib/api";
import { PageHeader, StatCard, Spinner } from "../components/UI";
import type { AdminStats, User } from "../types";

export default function AdminPanel() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get<AdminStats>("/admin/stats"), api.get<User[]>("/admin/users")])
      .then(([s, u]) => { setStats(s.data); setUsers(u.data); })
      .finally(() => setLoading(false));
  }, []);

  async function toggleActive(userId: string) {
    const { data } = await api.patch<User>(`/admin/users/${userId}/toggle-active`);
    setUsers((prev) => prev.map((u) => (u.id === userId ? data : u)));
  }

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Admin" title="Admin panel" description="User management and platform-wide analytics." />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Users" value={stats?.total_users ?? 0} icon={<Users size={16} />} accent="mint" />
        <StatCard label="Submissions" value={stats?.total_submissions ?? 0} icon={<Code2 size={16} />} accent="signal" />
        <StatCard label="Interviews" value={stats?.total_interviews ?? 0} icon={<Mic size={16} />} accent="signal" />
        <StatCard label="Resumes" value={stats?.total_resumes ?? 0} icon={<FileText size={16} />} accent="amber" />
        <StatCard label="Active Today" value={stats?.active_today ?? 0} icon={<Activity size={16} />} accent="mint" />
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-display font-medium text-ink-100">User management</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-500 border-b border-border">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Streak</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 text-ink-100">{u.full_name}</td>
                  <td className="px-5 py-3 text-ink-500">{u.email}</td>
                  <td className="px-5 py-3 text-ink-300 font-mono">{u.current_streak}d</td>
                  <td className="px-5 py-3">
                    <span className="badge border bg-mint-500/10 text-mint-400 border-mint-500/20">active</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => toggleActive(u.id)} className="btn-ghost text-xs px-3 py-1.5">
                      Toggle access
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
