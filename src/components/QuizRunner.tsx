"use client";

import { useState, useTransition } from "react";
import { generateQuiz, saveQuizResult, type QuizPayload } from "@/app/actions";

type LessonItem = { id: string; chapter: string; subject: string; when: string; summary: string };

export function QuizRunner({ lessons, aiOn }: { lessons: LessonItem[]; aiOn: boolean }) {
  const [lessonId, setLessonId] = useState<string>(lessons.find((l) => l.when === "Aujourd'hui")?.id ?? lessons[0]?.id ?? "");
  const [count, setCount] = useState(7);
  const [quiz, setQuiz] = useState<QuizPayload | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seen, setSeen] = useState<Record<string, string[]>>({});
  const [round, setRound] = useState(0);
  const [pending, start] = useTransition();
  const lesson = lessons.find((l) => l.id === lessonId);

  function launch(focus: string[]) {
    setError(null);
    start(async () => {
      const res = await generateQuiz(lessonId, count, seen[lessonId] ?? [], focus);
      if ("error" in res) {
        setError(res.error);
        return;
      }
      setQuiz(res);
      setAnswers(res.questions.map(() => null));
      setStep(0);
      setDone(false);
      setRound((r) => r + 1);
      setSeen((s) => ({ ...s, [lessonId]: [...(s[lessonId] ?? []), ...res.questions.map((q) => q.id)] }));
    });
  }

  function finish() {
    if (!quiz) return;
    const score = quiz.questions.reduce((a, q, i) => a + (answers[i] === q.answer ? 1 : 0), 0);
    const missed = quiz.questions.filter((q, i) => answers[i] !== q.answer).map((q) => q.tag);
    setDone(true);
    void saveQuizResult(lessonId, score, quiz.questions.length, missed);
  }

  if (!quiz) {
    return (
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        <fieldset className="card p-5">
          <legend className="sr-only">Choisis ta leçon</legend>
          <p className="font-semibold">1. Choisis ta leçon</p>
          <ul className="mt-3 space-y-2">
            {lessons.map((l) => (
              <li key={l.id}>
                <label className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition ${lessonId === l.id ? "border-forest bg-forest-soft" : "border-line hover:border-forest/50"}`}>
                  <input type="radio" name="lesson" className="mt-1 accent-[#1d5a45]" checked={lessonId === l.id} onChange={() => setLessonId(l.id)} />
                  <span>
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted">{l.when} · {l.subject}</span>
                    <span className="block font-semibold">{l.chapter}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="card h-fit p-5">
          <p className="font-semibold">2. Combien de questions ?</p>
          <div className="mt-3 flex items-center gap-3">
            <input type="range" min={5} max={10} value={count} onChange={(e) => setCount(Number(e.target.value))} className="flex-1 accent-[#1d5a45]" aria-label="Nombre de questions" />
            <span className="w-8 text-center font-display text-2xl font-bold">{count}</span>
          </div>
          <label className="mt-4 flex items-start gap-2 text-sm">
            <input type="checkbox" defaultChecked className="mt-1 accent-[#1d5a45]" />
            J'ai fait mes devoirs et appris ma leçon
          </label>
          <button onClick={() => launch([])} disabled={!lessonId || pending} className="btn btn-primary mt-4 w-full">
            {pending ? "Création des questions…" : "Créer mon quiz"}
          </button>
          {error && <p className="mt-3 rounded-lg bg-ochre-soft p-3 text-sm">{error}</p>}
          <p className="mt-3 text-xs text-muted">
            {aiOn ? "Les questions sont créées par l'IA à partir du cours de ton professeur." : "Démo : les questions viennent d'une banque préparée pour ces leçons. Avec la clé d'IA, elles sont créées à partir du cours du professeur."}
          </p>
        </div>
      </div>
    );
  }

  const q = quiz.questions[step];
  const total = quiz.questions.length;

  if (!done) {
    return (
      <div className="card mx-auto mt-5 max-w-2xl p-5 sm:p-6" key={`${round}-${step}`}>
        <div className="flex items-center justify-between text-sm text-muted">
          <span>{quiz.chapter}</span>
          <span>Question {step + 1} sur {total}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-sand"><div className="h-2 rounded-full bg-forest transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} /></div>
        {quiz.focusLabels.length > 0 && step === 0 && <p className="mt-3 rounded-lg bg-ochre-soft px-3 py-1.5 text-sm">Nouvelle série : l'accent est mis sur {quiz.focusLabels.join(", ").toLowerCase()}.</p>}
        <p className="mt-4 font-display text-xl font-semibold">{q.q}</p>
        <ul className="mt-4 space-y-2">
          {q.options.map((o, i) => (
            <li key={i}>
              <button
                onClick={() => setAnswers((a) => a.map((x, j) => (j === step ? i : x)))}
                className={`w-full rounded-xl border px-4 py-3 text-left transition ${answers[step] === i ? "border-forest bg-forest-soft font-semibold" : "border-line hover:border-forest/50"}`}
              >
                <span className="mr-2 font-semibold text-muted">{"ABCD"[i]}.</span>{o}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex justify-between gap-2">
          <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn btn-ghost">Précédente</button>
          {step < total - 1 ? (
            <button onClick={() => setStep((s) => s + 1)} disabled={answers[step] == null} className="btn btn-primary">Suivante</button>
          ) : (
            <button onClick={finish} disabled={answers.some((a) => a == null)} className="btn btn-accent">Voir mon résultat</button>
          )}
        </div>
      </div>
    );
  }

  const score = quiz.questions.reduce((a, x, i) => a + (answers[i] === x.answer ? 1 : 0), 0);
  const rate = score / total;
  const verdict = rate >= 0.8 ? { t: "Leçon comprise !", c: "bg-forest-soft text-forest-strong", d: "Bravo, tu maîtrises cette leçon. Tu peux passer à la suivante." } : rate >= 0.5 ? { t: "À consolider", c: "bg-ochre-soft text-ink", d: "Tu as compris l'essentiel. Relis les points ci-dessous et refais une série." } : { t: "À revoir", c: "bg-clay-soft text-clay", d: "Reprends ta leçon et ton cahier, puis refais une série : les nouvelles questions insisteront sur ce qui t'a manqué." };
  const missedTags = [...new Set(quiz.questions.filter((x, i) => answers[i] !== x.answer).map((x) => x.tag))];

  return (
    <div className="mx-auto mt-5 max-w-3xl space-y-4">
      <div className={`rounded-2xl p-6 ${verdict.c}`}>
        <p className="text-sm font-semibold uppercase tracking-wide">{quiz.chapter}</p>
        <p className="mt-1 font-display text-4xl font-bold">{score} / {total}</p>
        <p className="mt-1 font-display text-xl font-semibold">{verdict.t}</p>
        <p className="mt-1">{verdict.d}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => launch(missedTags)} disabled={pending} className="btn btn-primary">{pending ? "Création…" : "Nouvelle série de questions différentes"}</button>
          <button onClick={() => { setQuiz(null); setDone(false); }} className="btn btn-ghost">Changer de leçon</button>
        </div>
        {quiz.recycled && <p className="mt-3 text-xs">Tu as fait le tour de la banque de questions de démo : certaines reviennent. Avec l'IA activée, chaque série est nouvelle.</p>}
      </div>
      <ol className="space-y-3">
        {quiz.questions.map((x, i) => {
          const ok = answers[i] === x.answer;
          return (
            <li key={x.id} className={`card border-l-4 p-4 ${ok ? "border-l-forest" : "border-l-clay"}`}>
              <p className="font-semibold">{i + 1}. {x.q}</p>
              <p className="mt-1 text-sm">{ok ? <span className="text-forest">Juste : {x.options[x.answer]}</span> : <><span className="text-clay">Ta réponse : {answers[i] != null ? x.options[answers[i] as number] : "aucune"}</span><br /><span className="text-forest">Bonne réponse : {x.options[x.answer]}</span></>}</p>
              <p className="mt-1 text-sm text-ink-soft">{x.explain}</p>
            </li>
          );
        })}
      </ol>
      {lesson && <p className="text-xs text-muted">Leçon : {lesson.summary}</p>}
    </div>
  );
}
