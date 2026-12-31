import { AppShell, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { bulletinPeriod, classOf, classResults, store, student } from "@/lib/store";
import { note } from "@/lib/format";
import { saveOrientation } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orientation" };

const CHOICES: Record<string, string[]> = {
  "SN-3e": ["Seconde S (scientifique)", "Seconde L (littéraire)", "Seconde technique (STEG)", "Formation professionnelle (CFP)"],
  "SN-Terminale": ["Université, sciences et techniques", "Classes préparatoires", "École supérieure polytechnique", "Médecine et pharmacie", "BTS"],
  "ML-9e": ["10e commune, puis série scientifique", "10e commune, puis série littéraire", "Enseignement technique (BT)", "Formation professionnelle (CAP)"],
  "ML-Terminale": ["Université, sciences et techniques", "Faculté de médecine", "École nationale d'ingénieurs", "Grandes écoles à l'étranger", "BTS"],
};

export default async function Orientation({ searchParams }: { searchParams: Promise<{ enregistre?: string }> }) {
  const s = await requireRole("parent");
  const sp = await searchParams;
  const pupil = student(s.school.people.parent.studentId!)!;
  const c = classOf(pupil.classId);
  const options = CHOICES[`${s.school.country}-${c.level}`];
  if (!options) {
    return (
      <AppShell school={s.school} role={s.role}>
        <h1 className="text-3xl font-bold">Orientation</h1>
        <p className="card mt-5 p-6 text-ink-soft">L'orientation concerne les classes de {s.school.country === "SN" ? "3e" : "9e"} et de terminale. {pupil.firstName} est en {c.name} : rien à faire cette année.</p>
      </AppShell>
    );
  }
  const me = classResults(c.id, bulletinPeriod(s.school)).find((r) => r.student.id === pupil.id)!;
  const avg = (ids: string[]) => {
    const rows = me.rows.filter((r) => ids.includes(r.subjectId) && r.avg != null);
    return rows.reduce((a, r) => a + (r.avg as number) * r.coef, 0) / (rows.reduce((a, r) => a + r.coef, 0) || 1);
  };
  const sci = avg(["maths", "pc", "svt", "chim"]);
  const lit = avg(["fr", "hg", "ang", "philo"]);
  const advice = me.avg == null ? null : me.avg < 9 ? options[options.length - 1 - (c.level === "Terminale" ? 0 : 1)] : sci >= lit ? options[0] : options[1];
  const saved = store().orientation[pupil.id];
  const wishes = saved?.wishes ?? [];
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Orientation · fiche de dialogue</h1>
      <p className="text-ink-soft">{pupil.firstName} prépare le {c.exam}. Indiquez vos vœux par ordre de préférence ; le conseil de classe donnera son avis au prochain trimestre.</p>
      {sp.enregistre && <div className="mt-4"><Notice>Vœux enregistrés. Le professeur principal et la direction les voient avant le conseil de classe.</Notice></div>}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <form action={saveOrientation} className="card space-y-3 p-5">
          {[1, 2, 3].map((i) => (
            <label key={i} className="block"><span className="label">Vœu n° {i}</span>
              <select name={`v${i}`} className="input" defaultValue={wishes[i - 1] ?? ""}>
                <option value="">Aucun</option>
                {options.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
          ))}
          <button className="btn btn-primary">Enregistrer mes vœux</button>
        </form>
        <div className="card p-5">
          <h2 className="font-semibold">Avis provisoire, calculé sur les résultats</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted">Moyenne générale</dt><dd className="font-display text-2xl font-bold">{note(me.avg)}</dd></div>
            <div><dt className="text-muted">Matières scientifiques</dt><dd className="font-display text-2xl font-bold">{note(sci)}</dd></div>
            <div><dt className="text-muted">Matières littéraires</dt><dd className="font-display text-2xl font-bold">{note(lit)}</dd></div>
          </dl>
          {advice && <p className="mt-4 rounded-xl bg-forest-soft p-3 text-sm">Les résultats actuels vont dans le sens de : <strong>{advice}</strong>.</p>}
          <p className="mt-3 text-xs text-muted">Indication automatique, qui ne remplace pas l'avis du conseil de classe.</p>
        </div>
      </div>
    </AppShell>
  );
}
