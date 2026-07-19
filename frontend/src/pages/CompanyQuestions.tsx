import { useEffect, useState } from "react";
import { Building2, Lightbulb } from "lucide-react";
import { api } from "../lib/api";
import { PageHeader, Spinner, EmptyState } from "../components/UI";
import type { CompanyQuestion } from "../types";

export default function CompanyQuestions() {
  const [companies, setCompanies] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [questions, setQuestions] = useState<CompanyQuestion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get<string[]>("/companies").then((res) => {
      setCompanies(res.data);
      setActive(res.data[0]);
    });
  }, []);

  useEffect(() => {
    if (!active) return;
    setLoading(true);
    api.get<CompanyQuestion[]>(`/companies/${active}/questions`).then((res) => setQuestions(res.data)).finally(() => setLoading(false));
  }, [active]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Company Questions" title="Company-specific interview prep" description="Curated questions asked at top tech companies, with prep tips." />

      <div className="flex flex-wrap gap-2 mb-6">
        {companies.map((c) => (
          <button key={c} onClick={() => setActive(c)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors flex items-center gap-1.5 ${active === c ? "bg-mint-500/10 text-mint-400 border-mint-500/25" : "border-border text-ink-500 hover:text-ink-100"}`}>
            <Building2 size={14} /> {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : questions.length === 0 ? (
        <EmptyState title={`No questions yet for ${active}`} description="Check back soon, or ask an admin to add some via the admin panel." />
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <div key={q.id} className="card p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="badge bg-signal-500/10 text-signal-400 border border-signal-500/20 capitalize">{q.category.replace("_", " ")}</span>
                <span className="badge bg-amber-500/10 text-amber-400 border border-amber-500/20 capitalize">{q.difficulty}</span>
              </div>
              <p className="text-ink-100">{q.question}</p>
              {q.tips && (
                <div className="flex items-start gap-2 mt-3 text-sm text-ink-500">
                  <Lightbulb size={14} className="mt-0.5 text-amber-400 shrink-0" /> {q.tips}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
