import Link from "next/link";
import { QuickStrip } from "@/components/QuickStrip";
import { AppShell, Notice } from "@/components/AppShell";
import { WhatsAppFeed } from "@/components/Messages";
import { requireRole } from "@/lib/session";
import { absencesOf, account, bulletinPeriod, classOf, classResults, mention, store, student, today } from "@/lib/store";
import { MONTH_DUE_DATES } from "@/lib/seed";
import { day, fcfa, note, rankLabel } from "@/lib/format";
import { justifyAbsence, payOnline } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon enfant" };

export default async function Parent({ searchParams }: { searchParams: Promise<{ justifie?: string }> }) {
  const { school: sc, role } = await requireRole("parent");
  const sp = await searchParams;
  const pupil = student(sc.people.parent.studentId!)!;
  const c = classOf(pupil.classId);
  const st = store();
  const t = today();
  const period = bulletinPeriod(sc);
  const me = classResults(c.id, period).find((r) => r.student.id === pupil.id)!;
  const acc = account(pupil);
  const mine = st.grades.filter((g) => g.studentId === pupil.id && g.value != null);
  const latest = c.subjects.map((s) => mine.filter((g) => g.subjectId === s.id).at(-1)).filter((g): g is NonNullable<typeof g> => !!g).slice(0, 6);
  const abs = absencesOf(pupil.id).slice(0, 5);
  const homework = st.lessons.filter((l) => l.classId === c.id && l.homework && l.date >= t).sort((a, b) => a.date.localeCompare(b.date));
  const paidTotal = acc.paid - sc.registrationFee;
  const msgs = st.messages.filter((m) => m.schoolId === sc.id && (m.studentId === pupil.id || m.studentId === null));
  const quizzes = st.quizResults.filter((q) => q.studentId === pupil.id).slice(-3).reverse();
  return (
    <AppShell school={sc} role={role}>
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest text-xl font-bold text-white">{pupil.firstName[0]}{pupil.lastName[0]}</span>
        <div>
          <h1 className="text-3xl font-bold">{pupil.firstName} {pupil.lastName}</h1>
          <p className="text-ink-soft">{c.name}{c.exam ? ` · prépare le ${c.exam}` : ""}</p>
        </div>
      </div>
      {sp.justifie && <div className="mt-4"><Notice>Absence justifiée. L'école en est informée.</Notice></div>}
      <QuickStrip school={sc} role={role} classId={c.id} />
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{sc.periods[period]}</p>
          <p className="mt-1 font-display text-4xl font-bold text-forest-strong">{note(me.avg)}<span className="text-lg text-muted"> / 20</span></p>
          <p className="text-sm">Rang : <strong>{rankLabel(me.rank, pupil.sex)}</strong> sur {classResults(c.id, period).length}{mention(me.avg) ? ` · ${mention(me.avg)}` : ""}</p>
          <Link href={`/bulletin/${pupil.id}`} className="btn btn-ghost btn-sm mt-3">Voir le bulletin</Link>
        </div>
        <div className="card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Scolarité</p>
              <p className={`mt-1 font-display text-2xl font-bold ${acc.balance > 0 ? "text-clay" : "text-forest"}`}>{acc.balance > 0 ? `${fcfa(acc.balance)} à régler` : "À jour"}</p>
              <p className="text-sm text-ink-soft">Mensualité {fcfa(c.monthlyFee)}, due le 5 du mois</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {sc.operators.map((op) => (
                <form key={op} action={payOnline}>
                  <input type="hidden" name="studentId" value={pupil.id} />
                  <input type="hidden" name="method" value={op} />
                  <button className={`btn ${op === "Wave" ? "bg-[#1dc8ff] text-[#0b2b4a]" : op === "Orange Money" ? "bg-[#ff7900] text-white" : op === "Moov Money" ? "bg-[#0059a9] text-white" : "btn-primary"}`}>
                    Payer {acc.balance > 0 ? fcfa(acc.balance) : fcfa(c.monthlyFee)} avec {op}
                  </button>
                </form>
              ))}
            </div>
          </div>
          <ol className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-9">
            {sc.months.map((m, i) => {
              const paid = paidTotal >= (i + 1) * c.monthlyFee;
              const due = MONTH_DUE_DATES[i] <= t;
              return (
                <li key={m} className={`rounded-lg px-1.5 py-1 text-center text-xs ${paid ? "bg-forest-soft text-forest" : due ? "bg-clay-soft text-clay" : "bg-sand text-muted"}`}>
                  <span className="block font-semibold">{["Oct.", "Nov.", "Déc.", "Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin"][i]}</span>{paid ? "payé" : due ? "dû" : "à venir"}
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-xs text-muted">Démo : le paiement est simulé, aucun argent ne circule.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="card p-5">
          <h2 className="font-semibold">Dernières notes</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            {latest.map((g, i) => (
              <li key={i} className="flex justify-between py-1.5"><span>{c.subjects.find((s) => s.id === g.subjectId)?.name} · {g.label}</span><strong className={(g.value as number) < 10 ? "text-clay" : ""}>{note(g.value, 1)}</strong></li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Absences et retards</h2>
          <ul className="mt-2 divide-y divide-line text-sm">
            {abs.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2 py-1.5">
                <span>{a.kind === "retard" ? "Retard" : "Absence"} · {day(a.date)} · {a.slot}</span>
                {a.justified ? <span className="chip">justifiée</span> : (
                  <form action={justifyAbsence}><input type="hidden" name="absenceId" value={a.id} /><button className="btn btn-ghost btn-sm">Justifier</button></form>
                )}
              </li>
            ))}
            {!abs.length && <li className="py-1.5 text-ink-soft">Aucune absence ce mois-ci.</li>}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Devoirs à faire</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {homework.map((l) => (
              <li key={l.id}><span className="font-semibold">{c.subjects.find((s) => s.id === l.subjectId)?.name}</span> · donné le {day(l.date)}<br /><span className="text-ink-soft">{l.homework}</span></li>
            ))}
            {!homework.length && <li className="text-ink-soft">Rien pour les prochains jours.</li>}
          </ul>
          {quizzes.length > 0 && (
            <div className="mt-4 border-t border-line pt-3 text-sm">
              <p className="font-semibold">Révisions de {pupil.firstName}</p>
              {quizzes.map((q) => <p key={q.id} className="text-ink-soft">{q.score}/{q.total} · {day(q.at)}</p>)}
            </div>
          )}
        </div>
      </div>
      <div className="mt-5 max-w-2xl">
        <WhatsAppFeed messages={msgs} title={`École · ${pupil.firstName}`} />
      </div>
    </AppShell>
  );
}
