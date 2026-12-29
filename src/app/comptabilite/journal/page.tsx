import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, fullName, store, student } from "@/lib/store";
import { day, fcfa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journal des paiements" };

export default async function Journal() {
  const { school: sc, role } = await requireRole("comptable", "direction");
  const ids = new Set(store().students.filter((s) => s.schoolId === sc.id).map((s) => s.id));
  const list = store().payments.filter((p) => ids.has(p.studentId)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 150);
  return (
    <AppShell school={sc} role={role} wide>
      <h1 className="text-3xl font-bold">Journal des paiements</h1>
      <p className="text-ink-soft">Chaque paiement mobile est confirmé auprès de l'opérateur avant d'être crédité. Les 150 derniers mouvements.</p>
      <div className="card mt-4 overflow-x-auto p-0">
        <table className="table-k min-w-[760px]">
          <thead><tr><th>Date</th><th>Élève</th><th>Classe</th><th>Objet</th><th>Moyen</th><th>Montant</th><th /></tr></thead>
          <tbody>
            {list.map((p) => {
              const s = student(p.studentId)!;
              return (
                <tr key={p.id}>
                  <td>{day(p.date)}</td>
                  <td>{fullName(s)}</td>
                  <td>{classOf(s.classId).name}</td>
                  <td>{p.label}</td>
                  <td><span className="chip">{p.method}</span></td>
                  <td className="font-semibold">{fcfa(p.amount)}</td>
                  <td><Link href={`/recu/${p.id}`} className="text-sm text-forest underline">Reçu</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
