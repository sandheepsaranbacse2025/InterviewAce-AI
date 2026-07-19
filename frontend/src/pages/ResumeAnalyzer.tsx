import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileUp, Sparkles, XCircle } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { PageHeader, ScoreRing, Spinner, EmptyState } from "../components/UI";
import type { ResumeAnalysis } from "../types";

const ROLES = ["Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "Data Scientist", "DevOps Engineer"];

export default function ResumeAnalyzer() {
  const [history, setHistory] = useState<ResumeAnalysis[]>([]);
  const [active, setActive] = useState<ResumeAnalysis | null>(null);
  const [role, setRole] = useState(ROLES[0]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get<ResumeAnalysis[]>("/resume").then((res) => {
      setHistory(res.data);
      if (res.data.length) setActive(res.data[0]);
    });
  }, []);

  async function handleUpload(file: File) {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post<ResumeAnalysis>(`/resume/upload?target_role=${encodeURIComponent(role)}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setHistory((h) => [data, ...h]);
      setActive(data);
    } catch (e) {
      setError(apiErrorMessage(e, "Could not analyze this resume. Try a PDF or TXT file under 5MB."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Resume" title="Resume & ATS score" description="Upload a resume to get an instant, ATS-style score with skill gaps and fixes." />

      <div className="grid md:grid-cols-3 gap-5">
        <div className="card p-6">
          <label className="text-sm text-ink-300 mb-1.5 block">Target role</label>
          <select className="input-field mb-4" value={role} onChange={(e) => setRole(e.target.value)}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>

          <div
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleUpload(f); }}
            className="border-2 border-dashed border-border rounded-xl py-10 flex flex-col items-center justify-center text-center cursor-pointer hover:border-mint-500/40 transition-colors"
          >
            {uploading ? <Spinner /> : <FileUp className="text-ink-500 mb-2" size={26} />}
            <p className="text-sm text-ink-300 mt-2">{uploading ? "Analyzing…" : "Click or drag a PDF/TXT resume here"}</p>
            <p className="text-xs text-ink-700 mt-1">Max 5MB</p>
          </div>
          <input ref={fileInput} type="file" accept=".pdf,.txt" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }} />
          {error && <p className="text-rose-400 text-sm mt-3 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>}

          {history.length > 0 && (
            <div className="mt-6">
              <p className="text-xs uppercase tracking-widest text-ink-700 font-mono mb-2">History</p>
              <div className="space-y-1.5">
                {history.map((r) => (
                  <button key={r.id} onClick={() => setActive(r)}
                    className={`w-full text-left text-sm px-3 py-2 rounded-lg border transition-colors ${active?.id === r.id ? "border-mint-500/30 bg-mint-500/5 text-ink-100" : "border-transparent text-ink-500 hover:bg-base-700/40"}`}>
                    {r.file_name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-2">
          {!active ? (
            <EmptyState icon={<Sparkles size={22} />} title="No resume analyzed yet" description="Upload your resume to see your ATS score, detected skills, and improvement suggestions." />
          ) : (
            <div className="space-y-5">
              <div className="card p-6 flex items-center gap-6">
                <ScoreRing value={active.ats_score} size={110} label="ATS score" />
                <div>
                  <p className="font-display text-lg font-medium text-ink-100">{active.file_name}</p>
                  <p className="text-ink-500 text-sm mt-1">Analyzed {new Date(active.created_at).toLocaleString()}</p>
                  <p className="text-sm mt-2">
                    <span className={active.ats_score >= 75 ? "text-mint-400" : active.ats_score >= 45 ? "text-amber-400" : "text-rose-400"}>
                      {active.ats_score >= 75 ? "Strong match" : active.ats_score >= 45 ? "Needs improvement" : "Significant gaps"}
                    </span> for your target role.
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="card p-5">
                  <h4 className="font-medium text-ink-100 mb-3 flex items-center gap-2"><CheckCircle2 size={16} className="text-mint-400" /> Detected skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {active.detected_skills.length ? active.detected_skills.map((s) => (
                      <span key={s} className="badge bg-mint-500/10 text-mint-400 border border-mint-500/20 capitalize">{s}</span>
                    )) : <p className="text-ink-500 text-sm">No known skills detected.</p>}
                  </div>
                </div>
                <div className="card p-5">
                  <h4 className="font-medium text-ink-100 mb-3 flex items-center gap-2"><XCircle size={16} className="text-rose-400" /> Missing for this role</h4>
                  <div className="flex flex-wrap gap-2">
                    {active.missing_skills.length ? active.missing_skills.map((s) => (
                      <span key={s} className="badge bg-rose-500/10 text-rose-400 border border-rose-500/20 capitalize">{s}</span>
                    )) : <p className="text-ink-500 text-sm">No major gaps — nice work.</p>}
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <h4 className="font-medium text-ink-100 mb-3">Suggestions</h4>
                <ul className="space-y-2.5">
                  {active.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-ink-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal-400 mt-1.5 shrink-0" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
