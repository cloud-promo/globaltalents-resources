import { AppShell, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { absencesOf, store, student } from "@/lib/store";
import { day } from "@/lib/format";
import { justifyAbsence } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vie scolaire" };

const KIND: Record<string, [string, string]> = {
  encouragement: ["Encouragement", "bg-forest-soft text-forest"],
  observation: ["Observation", "bg-ochre-soft text-ochre"],
  oubli: ["Oubli de matériel", "bg-sky-soft text-sky"],
  punition: ["Punition", "bg-clay-soft text-clay"],
};

export default async function SchoolLife({ searchParams }: { searchParams: Promise<{ justifie?: string }> }) {
  const s = await requireRole("parent", "eleve");
  const sp = await searchParams;
  const pupil = student(s.school.people[s.role].studentId!)!;
  const abs = absencesOf(pupil.id);
  const carnet = store().carnet.filter((c) => c.studentId === pupil.id).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Vie scolaire</h1>
      <p className="text-ink-soft">Absences, retards et carnet de correspondance de {pupil.firstName}.</p>
      {sp.justifie && <div className="mt-4"><Notice>Absence justifiée. La vie scolaire en est informée.</Notice></div>}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold">Absences et retards</h2>
          <p className="text-sm text-ink-soft">{abs.filter((a) => a.kind === "absence").length} absences, {abs.filter((a) => a.kind === "retard").length} retards depuis la rentrée</p>
          <ul className="mt-3 divide-y divide-line text-sm">
            {abs.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                <span><strong>{a.kind === "retard" ? "Retard" : "Absence"}</strong> · {day(a.date)} · {a.slot}</span>
                {a.justified ? <span className="chip">justifiée</span> : s.role === "parent" ? (
                  <form action={justifyAbsence}><input type="hidden" name="absenceId" value={a.id} /><input type="hidden" name="back" value="/vie-scolaire" /><button className="btn btn-ghost btn-sm">Justifier</button></form>
                ) : <span className="chip bg-clay-soft text-clay">à justifier</span>}
              </li>
            ))}
            {!abs.length && <li className="py-2 text-ink-soft">Aucune absence.</li>}
          </ul>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold">Carnet de correspondance</h2>
          <ul className="mt-3 space-y-3">
            {carnet.map((c) => (
              <li key={c.id} className="rounded-xl border border-line p-3">
                <div className="flex items-center justify-between gap-2"><span className={`chip ${KIND[c.kind][1]}`}>{KIND[c.kind][0]}</span><span className="text-xs text-muted">{day(c.date)}</span></div>
                <p className="mt-1.5">{c.text}</p>
                <p className="text-xs text-muted">{c.author}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
