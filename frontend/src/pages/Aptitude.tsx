import { useEffect, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { api } from "../lib/api";
import { PageHeader, Spinner } from "../components/UI";
import type { AptitudeQuestion } from "../types";

const CATEGORIES = [
  { value: "quantitative", label: "Quantitative" },
  { value: "logical", label: "Logical" },
  { value: "verbal", label: "Verbal" },
];

export default function Aptitude() {
  const [category, setCategory] = useState("quantitative");
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<{ is_correct: boolean; correct_option: string; explanation: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  useEffect(() => {
    setLoading(true);
    setIndex(0);
    setSelected(null);
    setResult(null);
    setScore({ correct: 0, total: 0 });
    api.get<AptitudeQuestion[]>("/aptitude/questions", { params: { category, limit: 10 } })
      .then((res) => setQuestions(res.data))
      .finally(() => setLoading(false));
  }, [category]);

  const current = questions[index];

  async function handleAnswer(option: string) {
    if (!current || selected) return;
    setSelected(option);
    const { data } = await api.post("/aptitude/answer", { question_id: current.id, selected_option: option });
    setResult(data);
    setScore((s) => ({ correct: s.correct + (data.is_correct ? 1 : 0), total: s.total + 1 }));
  }

  function next() {
    setSelected(null);
    setResult(null);
    setIndex((i) => i + 1);
  }

  const options: [string, string][] = current ? [["a", current.option_a], ["b", current.option_b], ["c", current.option_c], ["d", current.option_d]] : [];

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <PageHeader eyebrow="Aptitude" title="Aptitude practice" description="Quantitative, logical and verbal reasoning — with instant explanations." />

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          {CATEGORIES.map((c) => (
            <button key={c.value} onClick={() => setCategory(c.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${category === c.value ? "bg-mint-500/10 text-mint-400 border-mint-500/25" : "border-border text-ink-500 hover:text-ink-100"}`}>
              {c.label}
            </button>
          ))}
        </div>
        <span className="text-sm font-mono text-ink-500">{score.correct}/{score.total} correct</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : !current ? (
        <div className="card p-10 text-center">
          <p className="font-display text-lg text-ink-100">Set complete!</p>
          <p className="text-ink-500 text-sm mt-1">You scored {score.correct} out of {score.total}.</p>
          <button onClick={() => setCategory(category)} className="btn-primary mt-5">Practice again</button>
        </div>
      ) : (
        <div className="card p-6">
          <p className="text-xs uppercase tracking-widest text-ink-700 font-mono mb-2">Question {index + 1} of {questions.length}</p>
          <p className="text-ink-100 text-lg font-medium mb-5">{current.question}</p>
          <div className="space-y-2.5">
            {options.map(([key, text]) => {
              const isSelected = selected === key;
              const isCorrect = result && key === result.correct_option;
              const isWrongSelected = result && isSelected && !result.is_correct;
              return (
                <button key={key} onClick={() => handleAnswer(key)} disabled={!!selected}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm flex items-center justify-between transition-colors ${
                    isCorrect ? "border-mint-500/40 bg-mint-500/10 text-ink-100" :
                    isWrongSelected ? "border-rose-500/40 bg-rose-500/10 text-ink-100" :
                    "border-border text-ink-300 hover:bg-base-700/40"
                  }`}>
                  <span><span className="text-ink-700 uppercase mr-2">{key}</span>{text}</span>
                  {isCorrect && <CheckCircle2 size={16} className="text-mint-400" />}
                  {isWrongSelected && <XCircle size={16} className="text-rose-400" />}
                </button>
              );
            })}
          </div>
          {result && (
            <div className="mt-5">
              {result.explanation && <p className="text-ink-500 text-sm bg-base-900/60 border border-border rounded-lg p-3">{result.explanation}</p>}
              <button onClick={next} className="btn-primary mt-4">Next question</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
