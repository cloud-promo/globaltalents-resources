import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { store, today } from "@/lib/store";
import { day } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Calendrier scolaire" };

const KIND: Record<string, [string, string]> = {
  vacances: ["Vacances", "bg-sky-soft text-sky"],
  fete: ["Fête", "bg-ochre-soft text-ochre"],
  examen: ["Examens", "bg-clay-soft text-clay"],
  ecole: ["Vie de l'école", "bg-forest-soft text-forest"],
};
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export default async function Agenda() {
  const s = await requireRole("direction", "comptable", "enseignant", "parent", "eleve");
  const t = today();
  const events = store().events.filter((e) => e.schoolId === s.schoolId).sort((a, b) => a.start.localeCompare(b.start));
  const byMonth = new Map<string, typeof events>();
  for (const e of events) {
    const k = e.start.slice(0, 7);
    byMonth.set(k, [...(byMonth.get(k) ?? []), e]);
  }
  const next = events.find((e) => e.end >= t);
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Calendrier scolaire 2026-2027</h1>
      <p className="text-ink-soft">Vacances, fêtes, compositions et examens. Les dates des fêtes religieuses dépendent de la lune et sont confirmées par l'école.</p>
      {next && (
        <div className="mt-5 rounded-2xl bg-forest-strong p-5 text-white">
          <p className="text-sm uppercase tracking-wide text-ochre">{next.start <= t ? "En ce moment" : "Prochainement"}</p>
          <p className="font-display text-2xl font-bold">{next.title}</p>
          <p className="text-white/80">{next.start === next.end ? day(next.start) : `Du ${day(next.start)} au ${day(next.end)}`}</p>
        </div>
      )}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[...byMonth.entries()].map(([k, list]) => (
          <section key={k} className="card p-5">
            <h2 className="font-display text-lg font-semibold capitalize">{MONTHS[Number(k.slice(5, 7)) - 1]} {k.slice(0, 4)}</h2>
            <ul className="mt-2 space-y-2">
              {list.map((e) => (
                <li key={e.id} className={`flex items-start gap-3 ${e.end < t ? "opacity-55" : ""}`}>
                  <span className="w-20 shrink-0 text-sm font-semibold">{e.start === e.end ? day(e.start) : `${day(e.start)} →`}</span>
                  <span className="flex-1">{e.title}{e.start !== e.end && <span className="block text-xs text-muted">jusqu'au {day(e.end)}</span>}</span>
                  <span className={`chip ${KIND[e.kind][1]}`}>{KIND[e.kind][0]}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
