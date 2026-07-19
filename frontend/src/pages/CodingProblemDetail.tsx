import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, Play, CheckCircle2, XCircle } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { DifficultyBadge, Spinner } from "../components/UI";
import type { CodingProblem, Submission } from "../types";

export default function CodingProblemDetail() {
  const { slug } = useParams();
  const [problem, setProblem] = useState<CodingProblem | null>(null);
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Submission | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    api.get<CodingProblem>(`/coding/problems/${slug}`).then((res) => {
      setProblem(res.data);
      setCode(res.data.starter_code ?? "");
      setSecondsLeft(res.data.time_limit_minutes * 60);
    });
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [slug]);

  useEffect(() => {
    if (secondsLeft === null) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [problem?.id]);

  async function handleSubmit() {
    if (!problem) return;
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await api.post<Submission>("/coding/submit", { problem_id: problem.id, code, language: "python" });
      setResult(data);
    } catch (e) {
      setError(apiErrorMessage(e, "Submission failed."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!problem) return <div className="flex justify-center py-24"><Spinner /></div>;

  const mins = secondsLeft !== null ? Math.floor(secondsLeft / 60) : 0;
  const secs = secondsLeft !== null ? secondsLeft % 60 : 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Link to="/coding" className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-100 mb-5">
        <ArrowLeft size={15} /> Back to problems
      </Link>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-6 h-fit lg:sticky lg:top-6">
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-display text-xl font-semibold text-ink-100">{problem.title}</h1>
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>
          <div className="flex items-center gap-2 text-xs text-ink-500 font-mono mb-5">
            <Clock size={13} /> {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")} remaining
          </div>
          <p className="text-ink-300 whitespace-pre-line leading-relaxed text-sm">{problem.description}</p>
          {problem.sample_input && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-ink-700 font-mono mb-1.5">Sample input</p>
                <pre className="bg-base-900/80 border border-border rounded-lg p-3 text-xs font-mono text-ink-300 overflow-x-auto whitespace-pre-wrap">{problem.sample_input}</pre>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-ink-700 font-mono mb-1.5">Sample output</p>
                <pre className="bg-base-900/80 border border-border rounded-lg p-3 text-xs font-mono text-ink-300 overflow-x-auto whitespace-pre-wrap">{problem.sample_output}</pre>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 mt-5">
            {problem.company_tags.map((c) => (
              <span key={c} className="badge bg-signal-500/10 text-signal-400 border border-signal-500/20 text-[10px]">{c}</span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="card p-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-base-900/50">
              <span className="text-xs font-mono text-ink-500">solution.py</span>
              <span className="text-xs font-mono text-ink-700">Python 3</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-[420px] bg-base-900/60 text-ink-100 font-mono text-sm p-4 outline-none resize-none leading-relaxed"
            />
          </div>

          <button onClick={handleSubmit} disabled={submitting} className="btn-primary self-end">
            <Play size={16} /> {submitting ? "Running…" : "Run & Submit"}
          </button>

          {error && <p className="text-rose-400 text-sm bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>}

          {result && (
            <div className={`card p-5 border ${result.status === "accepted" ? "border-mint-500/30" : "border-rose-500/30"}`}>
              <div className="flex items-center gap-2 mb-2">
                {result.status === "accepted" ? <CheckCircle2 className="text-mint-400" size={18} /> : <XCircle className="text-rose-400" size={18} />}
                <span className={`font-medium capitalize ${result.status === "accepted" ? "text-mint-400" : "text-rose-400"}`}>
                  {result.status.replace("_", " ")}
                </span>
              </div>
              <p className="text-ink-300 text-sm">
                {result.passed_tests}/{result.total_tests} test cases passed
                {result.runtime_ms !== null && ` · ${result.runtime_ms}ms`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
