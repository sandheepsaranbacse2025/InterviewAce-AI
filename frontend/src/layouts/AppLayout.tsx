import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard, FileText, Code2, Mic, Building2, Brain,
  Trophy, User, ShieldCheck, LogOut, Flame,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/resume", label: "Resume & ATS", icon: FileText },
  { to: "/coding", label: "Coding Practice", icon: Code2 },
  { to: "/hr-interview", label: "HR Interview AI", icon: Mic },
  { to: "/companies", label: "Company Questions", icon: Building2 },
  { to: "/aptitude", label: "Aptitude", icon: Brain },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/profile", label: "Profile", icon: User },
];

export default function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-border bg-base-900/60 backdrop-blur-xl px-4 py-6">
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-mint-500/15 border border-mint-500/30 flex items-center justify-center">
            <span className="signal-dot" />
          </div>
          <span className="font-display font-semibold text-ink-100 tracking-tight">InterviewAce AI</span>
        </div>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-mint-500/10 text-mint-400 border border-mint-500/20"
                    : "text-ink-500 hover:text-ink-100 hover:bg-base-700/50 border border-transparent"
                }`
              }
            >
              <Icon size={18} strokeWidth={2} />
              {label}
            </NavLink>
          ))}
          {user?.is_admin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-signal-500/10 text-signal-400 border border-signal-500/20"
                    : "text-ink-500 hover:text-ink-100 hover:bg-base-700/50 border border-transparent"
                }`
              }
            >
              <ShieldCheck size={18} strokeWidth={2} />
              Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="mt-6 pt-4 border-t border-border">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="h-9 w-9 rounded-full bg-signal-500/15 border border-signal-500/30 flex items-center justify-center font-display text-sm text-signal-400">
              {user?.full_name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink-100 truncate">{user?.full_name}</p>
              <div className="flex items-center gap-1 text-xs text-amber-400">
                <Flame size={12} /> {user?.current_streak ?? 0} day streak
              </div>
            </div>
          </div>
          <button onClick={logout} className="btn-ghost w-full justify-start text-sm">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}
