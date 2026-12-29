import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, store, studentsOf } from "@/lib/store";
import { saveGrades } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Saisie des notes" };

export default async function Grades({ params }: { params: Promise<{ cid: string }> }) {
  const { school: sc, role } = await requireRole("enseignant");
  const { cid } = await params;
  if (!sc.teacherClasses.includes(cid)) notFound();
  const c = classOf(cid);
  const list = studentsOf(cid);
  const done = new Set(store().grades.filter((g) => list.some((s) => s.id === g.studentId) && g.subjectId === sc.teacherSubject && g.period === sc.currentPeriod).map((g) => g.label));
  return (
    <AppShell school={sc} role={role}>
      <Link href="/enseignant" className="text-sm text-ink-soft hover:text-forest">Mes classes</Link>
      <h1 className="text-3xl font-bold">Notes · {c.name}</h1>
      <p className="text-ink-soft">{sc.periods[sc.currentPeriod]} · déjà saisi : {[...done].join(", ") || "rien"}. Laissez vide pour un élève absent.</p>
      <form action={saveGrades} className="mt-4">
        <input type="hidden" name="classId" value={cid} />
        <label className="block max-w-sm">
          <span className="label">Évaluation</span>
          <input name="label" className="input" defaultValue={`Devoir ${done.size + 1}`} maxLength={40} required />
        </label>
        <ul className="card mt-4 divide-y divide-line p-0">
          {list.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 px-4 py-2">
              <label htmlFor={`n-${s.id}`} className="min-w-0 flex-1 font-medium">{s.lastName} {s.firstName}</label>
              <input id={`n-${s.id}`} name={`n-${s.id}`} inputMode="decimal" className="input w-24 text-right" placeholder="/20" defaultValue={i < 3 ? ["14,5", "9", "12"][i] : ""} pattern="[0-9]+([.,][0-9]+)?" />
            </li>
          ))}
        </ul>
        <div className="sticky bottom-0 mt-4 bg-sand/95 py-3">
          <button className="btn btn-primary w-full sm:w-auto">Enregistrer les notes</button>
        </div>
      </form>
    </AppShell>
  );
}
