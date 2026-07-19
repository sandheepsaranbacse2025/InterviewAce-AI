import { ReactNode } from "react";
import clsx from "clsx";

export function PageHeader({ eyebrow, title, description, actions }: {
  eyebrow?: string; title: string; description?: string; actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
      <div>
        {eyebrow && <p className="font-mono text-xs uppercase tracking-widest text-mint-500 mb-2">{eyebrow}</p>}
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-ink-100 tracking-tight">{title}</h1>
        {description && <p className="text-ink-500 mt-1.5 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, suffix, icon, accent = "mint" }: {
  label: string; value: string | number; suffix?: string; icon?: ReactNode; accent?: "mint" | "signal" | "amber";
}) {
  const accentMap = {
    mint: "text-mint-400 bg-mint-500/10 border-mint-500/20",
    signal: "text-signal-400 bg-signal-500/10 border-signal-500/20",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  };
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <p className="text-ink-500 text-sm">{label}</p>
        {icon && <div className={clsx("h-8 w-8 rounded-lg flex items-center justify-center border", accentMap[accent])}>{icon}</div>}
      </div>
      <p className="font-display text-3xl font-semibold text-ink-100 mt-3 font-tabular">
        {value}
        {suffix && <span className="text-ink-500 text-lg font-body ml-1">{suffix}</span>}
      </p>
    </div>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const map: Record<string, string> = {
    easy: "bg-mint-500/10 text-mint-400 border-mint-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    hard: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  };
  return <span className={clsx("badge border capitalize", map[difficulty] ?? map.easy)}>{difficulty}</span>;
}

export function ScoreRing({ value, size = 88, label }: { value: number; size?: number; label?: string }) {
  const radius = (size - 10) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, 100) / 100) * circumference;
  const color = value >= 75 ? "#3ED598" : value >= 45 ? "#F5A623" : "#FB7185";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#1A1E27" strokeWidth={8} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={8} fill="none"
          strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display font-semibold text-ink-100 text-lg font-tabular">{Math.round(value)}</span>
        {label && <span className="text-[10px] text-ink-500">{label}</span>}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: {
  icon?: ReactNode; title: string; description?: string; action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center text-center py-14 px-6">
      {icon && <div className="h-12 w-12 rounded-xl bg-base-700/60 border border-border flex items-center justify-center text-ink-500 mb-4">{icon}</div>}
      <h3 className="font-display text-lg font-medium text-ink-100">{title}</h3>
      {description && <p className="text-ink-500 text-sm mt-1.5 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={clsx("h-5 w-5 rounded-full border-2 border-ink-700 border-t-mint-400 animate-spin", className)} />
  );
}
