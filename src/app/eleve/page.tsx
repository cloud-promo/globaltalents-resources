import Link from "next/link";
import { QuickStrip } from "@/components/QuickStrip";
import { Memo } from "@/components/Memo";
import { toggleHomework } from "@/app/actions";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { bulletinPeriod, classOf, classResults, store, student, today } from "@/lib/store";
import { day, note } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon espace" };

export default async function Pupil() {
  const { school: sc, role } = await requireRole("eleve");
  const pupil = student(sc.people.eleve.studentId!)!;
  const c = classOf(pupil.classId);
  const st = store();
  const t = today();
  const period = bulletinPeriod(sc);
  const me = classResults(c.id, period).find((r) => r.student.id === pupil.id)!;
  const lessons = st.lessons.filter((l) => l.classId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const homework = lessons.filter((l) => l.homework && l.date >= t).reverse();
  const quizzes = st.quizResults.filter((q) => q.studentId === pupil.id).slice(-5).reverse();
  return (
    <AppShell school={sc} role={role}>
      <h1 className="text-3xl font-bold">Salut {pupil.firstName} !</h1>
      <p className="text-ink-soft">{c.name} · {sc.periods[sc.currentPeriod]}</p>
      <QuickStrip school={sc} role={role} classId={c.id} />
      <Link href="/eleve/revision" className="mt-5 block overflow-hidden rounded-2xl bg-forest-strong p-6 text-white transition hover:bg-forest">
        <p className="text-sm font-semibold uppercase tracking-wide text-ochre">Révision du jour</p>
        <p className="mt-1 font-display text-2xl font-bold">Tu as fini tes devoirs ? Vérifie que tu as compris ta leçon.</p>
        <p className="mt-1 text-white/80">5 à 10 questions créées pour toi, corrigées tout de suite. Recommence autant que tu veux.</p>
        <span className="btn btn-accent mt-4">Commencer</span>
      </Link>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-semibold">Devoirs à faire</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {homework.map((l) => {
              const done = st.homeworkDone.includes(`${pupil.id}|${l.id}`);
              return (
                <li key={l.id} className={done ? "opacity-60" : ""}>
                  <strong>{c.subjects.find((s) => s.id === l.subjectId)?.name}</strong> · donné le {day(l.date)}<br />
                  <span className={`text-ink-soft ${done ? "line-through" : ""}`}>{l.homework}</span>
                  <form action={toggleHomework}><input type="hidden" name="lessonId" value={l.id} /><button className={`mt-1 chip ${done ? "bg-forest-soft text-forest" : "border border-line bg-paper"}`}>{done ? "Terminé ✓" : "J'ai terminé"}</button></form>
                </li>
              );
            })}
            {!homework.length && <li className="text-ink-soft">Rien à rendre ces prochains jours.</li>}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Mes moyennes · {sc.periods[period]}</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            {me.rows.map((r) => <li key={r.subjectId} className="flex justify-between py-1.5"><span>{r.name}</span><strong className={r.avg != null && r.avg < 10 ? "text-clay" : ""}>{note(r.avg)}</strong></li>)}
          </ul>
          <p className="mt-2 font-semibold">Moyenne générale : {note(me.avg)}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Mes dernières révisions</h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {quizzes.map((q) => {
              const l = st.lessons.find((x) => x.chapterKey === q.chapterKey);
              return <li key={q.id} className="flex justify-between"><span>{l?.chapter ?? q.chapterKey}</span><strong className={q.score / q.total >= 0.8 ? "text-forest" : "text-ochre"}>{q.score}/{q.total}</strong></li>;
            })}
            {!quizzes.length && <li className="text-ink-soft">Pas encore de révision.</li>}
          </ul>
        </div>
      </div>
      <div className="mt-5"><Memo /></div>
      <div className="card mt-5 p-5">
        <h2 className="font-semibold">Cahier de textes</h2>
        <ul className="mt-2 divide-y divide-line">
          {lessons.slice(0, 6).map((l) => (
            <li key={l.id} className="py-2 text-sm"><span className="text-muted">{l.date === t ? "Aujourd'hui" : day(l.date)} · {c.subjects.find((s) => s.id === l.subjectId)?.name}</span><br /><strong>{l.chapter}</strong> <span className="text-ink-soft">{l.summary}</span></li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
}
