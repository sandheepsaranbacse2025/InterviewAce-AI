import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { api } from "../lib/api";
import { PageHeader, DifficultyBadge, Spinner, EmptyState } from "../components/UI";
import type { CodingProblemListItem } from "../types";

const DIFFICULTIES = ["all", "easy", "medium", "hard"];

export default function CodingPractice() {
  const [problems, setProblems] = useState<CodingProblemListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [difficulty, setDifficulty] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    api.get<CodingProblemListItem[]>("/coding/problems", {
      params: difficulty === "all" ? {} : { difficulty },
    }).then((res) => setProblems(res.data)).finally(() => setLoading(false));
  }, [difficulty]);

  const filtered = problems.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Coding Practice" title="DSA problems" description="Solve, run against test cases, and build your submission history." />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-700" size={16} />
          <input className="input-field pl-9" placeholder="Search problems…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          {DIFFICULTIES.map((d) => (
            <button key={d} onClick={() => setDifficulty(d)}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium border capitalize transition-colors ${difficulty === d ? "bg-mint-500/10 text-mint-400 border-mint-500/25" : "border-border text-ink-500 hover:text-ink-100"}`}>
              {d}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No problems match" description="Try a different difficulty or search term." />
      ) : (
        <div className="card divide-y divide-border overflow-hidden">
          {filtered.map((p) => (
            <Link key={p.id} to={`/coding/${p.slug}`} className="flex items-center justify-between px-5 py-4 hover:bg-base-700/30 transition-colors">
              <div>
                <p className="font-medium text-ink-100">{p.title}</p>
                <p className="text-ink-500 text-xs mt-1 capitalize">{p.topic.replace("-", " ")}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex gap-1.5">
                  {p.company_tags.slice(0, 3).map((c) => (
                    <span key={c} className="badge bg-signal-500/10 text-signal-400 border border-signal-500/20 text-[10px]">{c}</span>
                  ))}
                </div>
                <DifficultyBadge difficulty={p.difficulty} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
