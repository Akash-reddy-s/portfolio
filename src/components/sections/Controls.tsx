"use client";
import { useState } from "react";
import type { System } from "@/data/portfolio";
import { retrieve } from "@/lib/retrieve";
import { model, stage } from "@/lib/stage";

const questions = ["How do you handle async work?", "Which vector database?", "What have you tested?"];

/** A working retrieval demo: the same idea as the project, run over this résumé in the browser. */
function Ask() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<{ key: number; found: ReturnType<typeof retrieve> } | null>(null);
  const ask = (q: string) => {
    if (!q.trim()) return;
    setQuery(q);
    setAnswer({ key: (answer?.key ?? 0) + 1, found: retrieve(q) });
    stage.query++;
    stage.jump = 0.42; // just before the question is typed
  };
  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
        className="flex border-b border-ink"
      >
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Ask my résumé a question" placeholder="Ask my résumé anything" maxLength={120} className="min-h-12 w-full bg-transparent text-lg outline-none placeholder:text-dim" />
        <button type="submit" className="min-h-12 shrink-0 pl-4 font-medium">
          Ask
        </button>
      </form>
      {/* Small screens have room for one or the other: the answer takes the questions' place. */}
      <div className={`mt-3 flex flex-wrap gap-x-4 ${answer ? "max-lg:hidden" : ""}`}>
        {questions.map((q) => (
          <button key={q} type="button" onClick={() => ask(q)} className="meta link min-h-8 text-left hover:text-ink">
            {q}
          </button>
        ))}
      </div>
      <div aria-live="polite" className={`mt-4 min-h-24 short:mt-2 short:min-h-20 ${answer ? "" : "max-lg:hidden"}`}>
        {answer && (
          <div key={answer.key}>
            <p className="answer text-[0.9375rem] leading-relaxed">
              <span className="box-decoration-clone bg-mark px-1.5 py-0.5 text-mark-ink">{answer.found?.text ?? "My résumé does not say, so I won't make it up."}</span>
            </p>
            {answer.found && <p className="meta answer-source mt-2">Source: {answer.found.source}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function Models() {
  const current = model.use();
  return (
    <div role="group" aria-label="Model" className="mb-1 flex w-full flex-wrap gap-x-6">
      {["Random Forest", "SVM", "Neural Network"].map((name, i) => (
        <button
          key={name}
          type="button"
          aria-pressed={current === i}
          data-on={current === i}
          onClick={() => {
            stage.model = i;
            model.set(i);
            stage.jump = 0.62; // skip the training, show this model's surface
          }}
          className="hl min-h-11 text-lg font-medium"
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Trigger({ label, phase }: { label: string; phase: number }) {
  return (
    <button type="button" className="btn btn-mark" onClick={() => void (stage.jump = phase)}>
      {label}
    </button>
  );
}

export const controls: Record<System, React.ReactNode> = {
  rag: <Ask />,
  agent: <Trigger label="Send it a new question" phase={0} />,
  food: <Trigger label="Place an order" phase={0.26} />,
  threat: <Models />,
};
