import { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function AuthShell({ title, subtitle, children }: {
  title: string; subtitle: string; children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="h-8 w-8 rounded-lg bg-mint-500/15 border border-mint-500/30 flex items-center justify-center">
            <span className="signal-dot" />
          </div>
          <span className="font-display font-semibold tracking-tight">InterviewAce AI</span>
        </Link>
        <div className="card p-8">
          <h1 className="font-display text-xl font-semibold text-ink-100">{title}</h1>
          <p className="text-ink-500 text-sm mt-1.5 mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
