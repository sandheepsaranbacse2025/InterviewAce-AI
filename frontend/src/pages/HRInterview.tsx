import { useEffect, useRef, useState } from "react";
import { Mic, Send, Sparkles, RotateCcw } from "lucide-react";
import { api, apiErrorMessage } from "../lib/api";
import { PageHeader, ScoreRing, Spinner } from "../components/UI";
import type { InterviewChatMessage, InterviewFeedback } from "../types";

const MODES = [
  { value: "hr", label: "HR Round" },
  { value: "behavioral", label: "Behavioral" },
  { value: "technical", label: "Technical" },
];

export default function HRInterview() {
  const [mode, setMode] = useState("hr");
  const [roleTarget, setRoleTarget] = useState("Software Engineer");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<InterviewChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function startInterview() {
    setStarting(true);
    setError(null);
    setFeedback(null);
    setMessages([]);
    setIsComplete(false);
    try {
      const { data } = await api.post("/interview/start", { mode, role_target: roleTarget });
      setSessionId(data.session_id);
      setMessages([{ role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setStarting(false);
    }
  }

  async function sendMessage() {
    if (!input.trim() || !sessionId) return;
    const userMsg: InterviewChatMessage = { role: "user", content: input.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setSending(true);
    try {
      const { data } = await api.post("/interview/message", { session_id: sessionId, message: userMsg.content });
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      setIsComplete(data.is_complete);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setSending(false);
    }
  }

  async function finishInterview() {
    if (!sessionId) return;
    setSending(true);
    try {
      const { data } = await api.post<InterviewFeedback>(`/interview/${sessionId}/finish`);
      setFeedback(data);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <PageHeader eyebrow="HR Interview AI" title="Practice with an AI interviewer" description="Answer naturally — you'll get scored on communication, confidence and technical depth." />

      {!sessionId ? (
        <div className="card p-6">
          <div className="grid sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Interview type</label>
              <select className="input-field" value={mode} onChange={(e) => setMode(e.target.value)}>
                {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-ink-300 mb-1.5 block">Target role</label>
              <input className="input-field" value={roleTarget} onChange={(e) => setRoleTarget(e.target.value)} placeholder="e.g. SDE-1 at Amazon" />
            </div>
          </div>
          {error && <p className="text-rose-400 text-sm mb-4 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>}
          <button onClick={startInterview} disabled={starting} className="btn-primary">
            <Mic size={16} /> {starting ? "Starting…" : "Start interview"}
          </button>
        </div>
      ) : feedback ? (
        <div className="card p-8">
          <h3 className="font-display text-lg font-medium text-ink-100 mb-6">Your feedback</h3>
          <div className="grid sm:grid-cols-3 gap-6 mb-6">
            <div className="flex flex-col items-center gap-2">
              <ScoreRing value={feedback.communication_score} label="Communication" />
              <span className="text-sm text-ink-300">Communication</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <ScoreRing value={feedback.confidence_score} label="Confidence" />
              <span className="text-sm text-ink-300">Confidence</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <ScoreRing value={feedback.technical_score} label="Technical" />
              <span className="text-sm text-ink-300">Technical</span>
            </div>
          </div>
          <div className="bg-base-900/60 border border-border rounded-xl p-4 text-ink-300 text-sm leading-relaxed">
            {feedback.overall_feedback}
          </div>
          <button onClick={() => { setSessionId(null); setFeedback(null); }} className="btn-secondary mt-6">
            <RotateCcw size={16} /> Start another session
          </button>
        </div>
      ) : (
        <div className="card flex flex-col h-[560px]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.role === "user" ? "bg-mint-500/15 text-ink-100 border border-mint-500/20" : "bg-base-700/50 text-ink-200 border border-border"
                }`}>
                  {m.role === "assistant" && <Sparkles size={12} className="inline mr-1.5 text-signal-400 -mt-0.5" />}
                  {m.content}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start"><div className="bg-base-700/50 border border-border rounded-2xl px-4 py-2.5"><Spinner className="h-4 w-4" /></div></div>
            )}
          </div>
          <div className="border-t border-border p-4">
            {isComplete ? (
              <button onClick={finishInterview} disabled={sending} className="btn-primary w-full">
                {sending ? "Scoring your interview…" : "Finish interview & get feedback"}
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  className="input-field flex-1"
                  placeholder="Type your answer…"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  disabled={sending}
                />
                <button onClick={sendMessage} disabled={sending || !input.trim()} className="btn-primary px-4">
                  <Send size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
