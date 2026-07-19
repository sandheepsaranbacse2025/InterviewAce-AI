import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { PageHeader, Spinner } from "../components/UI";
import type { LeaderboardEntry } from "../types";

export default function Leaderboard() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<LeaderboardEntry[]>("/leaderboard/global").then((res) => setEntries(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Leaderboard" title="Global rankings" description="Everyone practicing on InterviewAce AI, ranked by total points earned." />

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : (
        <div className="card divide-y divide-border overflow-hidden">
          {entries.map((e) => (
            <div key={e.user_id} className={`flex items-center justify-between px-5 py-4 ${e.user_id === user?.id ? "bg-mint-500/5" : ""}`}>
              <div className="flex items-center gap-4">
                <span className={`font-display font-semibold w-8 text-center font-tabular ${e.rank <= 3 ? "text-amber-400" : "text-ink-500"}`}>
                  {e.rank <= 3 ? <Trophy size={18} className="inline" /> : e.rank}
                </span>
                <div className="h-9 w-9 rounded-full bg-signal-500/15 border border-signal-500/30 flex items-center justify-center font-display text-sm text-signal-400">
                  {e.full_name[0]?.toUpperCase()}
                </div>
                <span className="text-ink-100 font-medium">{e.full_name}{e.user_id === user?.id && <span className="text-mint-400 text-xs ml-2">(you)</span>}</span>
              </div>
              <span className="font-mono text-ink-300 font-tabular">{e.total_points} pts</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
