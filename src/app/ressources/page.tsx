import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, store, student, today } from "@/lib/store";
import { dayLong } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cahier de textes et ressources" };

export default async function Resources({ searchParams }: { searchParams: Promise<{ matiere?: string }> }) {
  const s = await requireRole("parent", "eleve");
  const sp = await searchParams;
  const pupil = student(s.school.people[s.role].studentId!)!;
  const c = classOf(pupil.classId);
  const t = today();
  const all = store().lessons.filter((l) => l.classId === c.id).sort((a, b) => b.date.localeCompare(a.date));
  const list = all.filter((l) => !sp.matiere || l.subjectId === sp.matiere);
  const teacherOf = (sid: string) => store().teachers.find((x) => x.classes.includes(c.id) && x.subjects.includes(sid))?.name ?? "";
  return (
    <AppShell school={s.school} role={s.role} wide>
      <h1 className="text-3xl font-bold">Cahier de textes et ressources</h1>
      <p className="text-ink-soft">{c.name} · ce qui a été fait en classe, le travail à faire et les fiches de cours.</p>
      <div className="mt-5 grid gap-5 lg:grid-cols-[240px_1fr]">
        <nav className="card h-fit p-2" aria-label="Matières">
          <Link href="/ressources" className={`flex justify-between rounded-lg px-3 py-2 text-sm ${!sp.matiere ? "bg-forest-soft font-semibold text-forest" : "hover:bg-sand"}`}>Toutes les matières <span>{all.length}</span></Link>
          {c.subjects.map((sub) => {
            const n = all.filter((l) => l.subjectId === sub.id).length;
            return (
              <Link key={sub.id} href={`?matiere=${sub.id}`} className={`flex justify-between rounded-lg px-3 py-2 text-sm ${sp.matiere === sub.id ? "bg-forest-soft font-semibold text-forest" : "hover:bg-sand"} ${n ? "" : "text-muted"}`}>
                {sub.name} <span>{n}</span>
              </Link>
            );
          })}
        </nav>
        <ul className="space-y-3">
          {list.map((l) => (
            <li key={l.id} className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{l.date === t ? "Aujourd'hui" : dayLong(l.date)} · {c.subjects.find((x) => x.id === l.subjectId)?.name} · {teacherOf(l.subjectId)}</p>
              <p className="mt-1 font-display text-lg font-semibold">{l.chapter}</p>
              <p className="text-ink-soft">{l.summary}</p>
              {l.homework && <p className="mt-2 rounded-lg bg-ochre-soft px-3 py-1.5 text-sm"><strong>Travail à faire :</strong> {l.homework}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <Link href={`/ressources/${l.id}`} className="btn btn-ghost btn-sm">Fiche de cours</Link>
                {s.role === "eleve" && l.date <= t && <Link href="/eleve/revision" className="btn btn-primary btn-sm">Réviser avec un quiz</Link>}
              </div>
            </li>
          ))}
          {!list.length && <li className="card p-6 text-ink-soft">Rien pour cette matière pour l'instant.</li>}
        </ul>
      </div>
    </AppShell>
  );
}
