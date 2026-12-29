import { AppShell } from "@/components/AppShell";
import { QuizRunner } from "@/components/QuizRunner";
import { requireRole } from "@/lib/session";
import { classOf, store, student, today } from "@/lib/store";
import { addDays } from "@/lib/seed";
import { day } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Révision du jour" };

export default async function Revision() {
  const { school: sc, role } = await requireRole("eleve");
  const pupil = student(sc.people.eleve.studentId!)!;
  const c = classOf(pupil.classId);
  const t = today();
  const tomorrow = addDays(t, 1);
  const lessons = store().lessons
    .filter((l) => l.classId === c.id && l.date <= tomorrow && l.date >= addDays(t, -21))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((l) => ({
      id: l.id,
      chapter: l.chapter,
      subject: c.subjects.find((s) => s.id === l.subjectId)?.name ?? "",
      when: l.date === t ? "Aujourd'hui" : l.date === tomorrow ? "Demain" : day(l.date),
      summary: l.summary,
    }));
  return (
    <AppShell school={sc} role={role}>
      <h1 className="text-3xl font-bold">Révision du jour</h1>
      <p className="text-ink-soft">Choisis la leçon du jour ou celle de demain, puis réponds aux questions. Ce quiz ne compte pas dans ta moyenne.</p>
      <QuizRunner lessons={lessons} aiOn={!!process.env.ANTHROPIC_API_KEY} />
    </AppShell>
  );
}
