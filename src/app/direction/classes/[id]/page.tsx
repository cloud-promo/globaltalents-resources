import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { absencesOf, account, bulletinPeriod, classResults, mention, periodsWithGrades, store } from "@/lib/store";
import { fcfa, note, rankLabel } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Classe" };

export default async function ClassPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ p?: string }> }) {
  const { school: sc, role } = await requireRole("direction");
  const { id } = await params;
  const c = store().classes.find((x) => x.id === id && x.schoolId === sc.id);
  if (!c) notFound();
  const sp = await searchParams;
  const periods = periodsWithGrades(sc);
  const period = sp.p != null && periods.some((x) => x.i === Number(sp.p)) ? Number(sp.p) : bulletinPeriod(sc);
  const res = classResults(c.id, period).sort((a, b) => (a.rank || 99) - (b.rank || 99));
  const first = res[0];
  return (
    <AppShell school={sc} role={role} wide>
      <Link href="/direction/classes" className="text-sm text-ink-soft hover:text-forest">Classes</Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">{c.name}</h1>
          <p className="text-ink-soft">{res.length} élèves{c.exam ? ` · prépare le ${c.exam}` : ""}</p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Période">
          {periods.map((p) => (
            <Link key={p.i} href={`?p=${p.i}`} className={`btn btn-sm ${p.i === period ? "btn-primary" : "btn-ghost"}`}>{p.label}</Link>
          ))}
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">Conseil de classe : le classement, les mentions et les bulletins se calculent seuls à partir des notes saisies par les professeurs.</p>

      <div className="card mt-4 overflow-x-auto p-0">
        <table className="table-k min-w-[820px]">
          <thead>
            <tr><th>Rang</th><th>Élève</th><th>Moyenne</th><th>Mention</th>{first?.rows.slice(0, 4).map((r) => <th key={r.subjectId}>{r.name}</th>)}<th>Absences</th><th>Scolarité</th><th /></tr>
          </thead>
          <tbody>
            {res.map((r) => {
              const acc = account(r.student);
              const abs = absencesOf(r.student.id).filter((a) => a.kind === "absence").length;
              const m = mention(r.avg);
              return (
                <tr key={r.student.id}>
                  <td className="font-semibold">{rankLabel(r.rank, r.student.sex)}</td>
                  <td>{r.student.lastName} {r.student.firstName}</td>
                  <td className={`font-semibold ${r.avg != null && r.avg < 10 ? "text-clay" : ""}`}>{note(r.avg)}</td>
                  <td>{m ? <span className={`chip ${m.startsWith("Avert") ? "bg-clay-soft text-clay" : "bg-forest-soft text-forest"}`}>{m}</span> : ""}</td>
                  {r.rows.slice(0, 4).map((x) => <td key={x.subjectId}>{note(x.avg)}</td>)}
                  <td>{abs}</td>
                  <td>{acc.balance > 0 ? <span className="text-clay">{fcfa(acc.balance)} dû</span> : <span className="text-forest">à jour</span>}</td>
                  <td><Link className="btn btn-ghost btn-sm" href={`/bulletin/${r.student.id}?p=${period}`}>Bulletin</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
