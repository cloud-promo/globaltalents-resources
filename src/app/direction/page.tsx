import Link from "next/link";
import { AppShell, Bar, Stat } from "@/components/AppShell";
import { WhatsAppFeed } from "@/components/Messages";
import { requireRole } from "@/lib/session";
import { account, absencesOf, bulletinPeriod, classesOf, classResults, examForecast, fullName, risks, store, studentsOf, today } from "@/lib/store";
import { fcfa, note, num, pct } from "@/lib/format";
import { addDays } from "@/lib/seed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tableau de bord" };

export default async function Direction() {
  const { school: sc } = await requireRole("direction");
  const st = store();
  const pupils = st.students.filter((s) => s.schoolId === sc.id);
  const accounts = pupils.map((p) => ({ p, a: account(p) }));
  const due = accounts.reduce((x, y) => x + y.a.due, 0);
  const paid = accounts.reduce((x, y) => x + Math.min(y.a.paid, y.a.due), 0);
  const unpaid = accounts.filter((x) => x.a.balance > 0);
  const weekAgo = addDays(today(), -7);
  const absWeek = pupils.flatMap((p) => absencesOf(p.id)).filter((a) => a.date > weekAgo && a.kind === "absence");
  const period = bulletinPeriod(sc);
  const cls = classesOf(sc.id).map((c) => {
    const res = classResults(c.id, period).filter((r) => r.avg != null);
    const avg = res.reduce((a, r) => a + (r.avg as number), 0) / (res.length || 1);
    const ids = new Set(studentsOf(c.id).map((s) => s.id));
    return { c, avg, success: res.filter((r) => (r.avg as number) >= 10).length / (res.length || 1), late: accounts.filter((x) => ids.has(x.p.id) && x.a.balance > 0).length, forecast: c.exam ? examForecast(c, sc) : null };
  });
  const schoolAvg = cls.reduce((a, x) => a + x.avg, 0) / (cls.length || 1);
  const byMonth = ["10", "11", "12", "01", "02", "03", "04", "05", "06"].map((m, i) => ({
    label: sc.months[i],
    v: st.payments.filter((p) => pupils.some((x) => x.id === p.studentId) && p.date.slice(5, 7) === m).reduce((a, p) => a + p.amount, 0),
  })).filter((x) => x.v > 0);
  const maxMonth = Math.max(...byMonth.map((x) => x.v), 1);
  const byMethod = [...sc.operators, "Espèces"].map((m) => ({ m, v: st.payments.filter((p) => pupils.some((x) => x.id === p.studentId) && p.method === m).reduce((a, p) => a + p.amount, 0) }));
  const totalMethod = byMethod.reduce((a, x) => a + x.v, 0) || 1;
  const watch = risks(sc.id).slice(0, 8);
  const msgs = st.messages.filter((m) => m.schoolId === sc.id);

  return (
    <AppShell school={sc} role="direction" wide>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Tableau de bord</h1>
          <p className="text-ink-soft">Année 2026-2027 · résultats du {sc.periods[period]}</p>
        </div>
        <Link href="/direction/classes" className="btn btn-primary">Classes et bulletins</Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Élèves inscrits" value={num(pupils.length)} hint={`${cls.length} classes`} />
        <Stat label="Scolarité encaissée" value={pct(paid / due)} hint={`${fcfa(paid)} sur ${fcfa(due)}`} tone={paid / due >= 0.9 ? "good" : "warn"} />
        <Stat label="Impayés" value={fcfa(due - paid)} hint={`${unpaid.length} familles en retard`} tone="bad" />
        <Stat label="Absences sur 7 jours" value={num(absWeek.length)} hint={`${absWeek.filter((a) => !a.justified).length} non justifiées`} tone={absWeek.length > 15 ? "warn" : "plain"} />
        <Stat label="Moyenne de l'école" value={note(schoolAvg)} hint="sur 20, toutes classes" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Élèves à suivre</h2>
            <span className="chip">Analyse automatique : notes, absences, scolarité</span>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {watch.map((w) => (
              <li key={w.student.id} className="flex flex-wrap items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <Link href={`/bulletin/${w.student.id}`} className="font-semibold hover:text-forest">{fullName(w.student)}</Link>
                  <span className="text-sm text-muted"> · {st.classes.find((c) => c.id === w.student.classId)?.name}</span>
                  <p className="text-sm text-ink-soft">{w.reasons.join(" · ")}</p>
                </div>
                <p className="max-w-xs rounded-lg bg-ochre-soft px-3 py-1.5 text-sm">{w.action}</p>
              </li>
            ))}
            {!watch.length && <li className="py-3 text-sm text-ink-soft">Aucun élève en difficulté repéré.</li>}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="text-lg font-semibold">Encaissements par mois</h2>
          <ul className="mt-3 space-y-3">
            {byMonth.map((m) => (
              <li key={m.label}>
                <div className="flex justify-between text-sm"><span>{m.label}</span><span className="font-semibold">{fcfa(m.v)}</span></div>
                <Bar value={m.v} max={maxMonth} />
              </li>
            ))}
          </ul>
          <h3 className="mt-5 text-sm font-semibold">Par moyen de paiement</h3>
          <ul className="mt-2 space-y-1.5 text-sm">
            {byMethod.map((x) => (
              <li key={x.m} className="flex justify-between"><span>{x.m}</span><span className="text-ink-soft">{pct(x.v / totalMethod)}</span></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card mt-5 overflow-x-auto p-0">
        <table className="table-k min-w-[720px]">
          <thead>
            <tr><th>Classe</th><th>Élèves</th><th>Moyenne</th><th>Élèves à 10 ou plus</th><th>Examen</th><th>Familles en retard</th><th /></tr>
          </thead>
          <tbody>
            {cls.map((x) => (
              <tr key={x.c.id}>
                <td className="font-semibold">{x.c.name}</td>
                <td>{studentsOf(x.c.id).length}</td>
                <td>{note(x.avg)}</td>
                <td><div className="flex items-center gap-2"><div className="w-24"><Bar value={x.success} max={1} tone={x.success >= 0.7 ? "forest" : "ochre"} /></div>{pct(x.success)}</div></td>
                <td>{x.forecast ? <span>{x.c.exam} : {pct(x.forecast.rate)} admissibles aujourd'hui{x.forecast.near ? `, ${x.forecast.near} à 9 ou plus` : ""}</span> : <span className="text-muted">–</span>}</td>
                <td>{x.late}</td>
                <td><Link className="btn btn-ghost btn-sm" href={`/direction/classes/${x.c.id}`}>Ouvrir</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <WhatsAppFeed messages={msgs} title={`${sc.name} · derniers messages`} />
        <div className="card p-5">
          <h2 className="text-lg font-semibold">Règles de notation de l'école</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            <li>Découpage : {sc.periods.join(", ")}</li>
            <li>{sc.country === "SN" ? "Moyenne de la matière = (moyenne des devoirs + composition) ÷ 2" : "Moyenne de la matière = (moyenne de classe + 2 × composition) ÷ 3"}</li>
            <li>Notes sur 20, coefficients par matière et par niveau</li>
            <li>Mentions : tableau d'honneur à 12, encouragements à 14, félicitations à 16, avertissement sous 8</li>
            <li>Examens préparés : {sc.examNames.join(" et ")}</li>
          </ul>
          <p className="mt-3 text-xs text-muted">Toutes ces règles se règlent par école, sans programmation.</p>
        </div>
      </div>
    </AppShell>
  );
}
