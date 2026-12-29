import Link from "next/link";
import { AppShell, Notice, Stat } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { account, classesOf, classOf, fullName, store } from "@/lib/store";
import { fcfa, pct } from "@/lib/format";
import { recordCash, sendReminders } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Scolarité" };

export default async function Compta({ searchParams }: { searchParams: Promise<{ classe?: string; relances?: string; erreur?: string }> }) {
  const { school: sc, role } = await requireRole("comptable", "direction");
  const sp = await searchParams;
  const pupils = store().students.filter((s) => s.schoolId === sc.id && (!sp.classe || s.classId === sp.classe));
  const rows = pupils.map((p) => ({ p, a: account(p) }));
  const due = rows.reduce((x, r) => x + r.a.due, 0);
  const paid = rows.reduce((x, r) => x + Math.min(r.a.paid, r.a.due), 0);
  const late = rows.filter((r) => r.a.balance > 0).sort((a, b) => b.a.balance - a.a.balance);
  return (
    <AppShell school={sc} role={role} wide>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Scolarité et impayés</h1>
          <p className="text-ink-soft">Inscription {fcfa(sc.registrationFee)}, puis mensualités d'octobre à juin, dues le 5 du mois.</p>
        </div>
        <form action={sendReminders}>
          <button className="btn btn-accent">Relancer les {late.length} familles en retard</button>
        </form>
      </div>
      {sp.relances && <div className="mt-4"><Notice>{sp.relances} relances envoyées : WhatsApp pour les familles qui lisent le français, message vocal dans leur langue pour les autres.</Notice></div>}
      {sp.erreur && <div className="mt-4"><Notice tone="warn">Montant invalide.</Notice></div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        <Stat label="Attendu à ce jour" value={fcfa(due)} />
        <Stat label="Encaissé" value={fcfa(paid)} tone="good" />
        <Stat label="Reste à encaisser" value={fcfa(due - paid)} tone="bad" />
        <Stat label="Taux de recouvrement" value={pct(paid / (due || 1))} tone={paid / due >= 0.9 ? "good" : "warn"} />
      </div>
      <div className="mt-5 flex flex-wrap gap-1">
        <Link href="/comptabilite" className={`btn btn-sm ${!sp.classe ? "btn-primary" : "btn-ghost"}`}>Toutes les classes</Link>
        {classesOf(sc.id).map((c) => (
          <Link key={c.id} href={`?classe=${c.id}`} className={`btn btn-sm ${sp.classe === c.id ? "btn-primary" : "btn-ghost"}`}>{c.name}</Link>
        ))}
      </div>
      <div className="card mt-3 overflow-x-auto p-0">
        <table className="table-k min-w-[900px]">
          <thead><tr><th>Élève</th><th>Classe</th><th>Parent</th><th>Retard</th><th>Solde dû</th><th>Relance</th><th>Encaisser en espèces</th></tr></thead>
          <tbody>
            {late.map(({ p, a }) => (
              <tr key={p.id}>
                <td className="font-semibold">{fullName(p)}</td>
                <td>{classOf(p.classId).name}</td>
                <td><span>{p.parentName}</span><span className="block text-xs text-muted">{p.parentPhone} · {p.parentLang}</span></td>
                <td><span className={`chip ${a.monthsLate >= 2 ? "bg-clay-soft text-clay" : "bg-ochre-soft text-ochre"}`}>{a.monthsLate} mois</span></td>
                <td className="font-semibold">{fcfa(a.balance)}</td>
                <td>
                  <form action={sendReminders}><input type="hidden" name="studentId" value={p.id} /><button className="btn btn-ghost btn-sm">Relancer</button></form>
                </td>
                <td>
                  <form action={recordCash} className="flex items-center gap-1.5">
                    <input type="hidden" name="studentId" value={p.id} />
                    <input name="amount" type="number" min={500} step={500} defaultValue={a.balance} className="input w-28 py-1" aria-label={`Montant versé pour ${fullName(p)}`} />
                    <button className="btn btn-primary btn-sm">Encaisser</button>
                  </form>
                </td>
              </tr>
            ))}
            {!late.length && <tr><td colSpan={7} className="py-6 text-center text-ink-soft">Toutes les familles sont à jour.</td></tr>}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
