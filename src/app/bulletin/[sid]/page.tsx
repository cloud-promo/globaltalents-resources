import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { AppShell } from "@/components/AppShell";
import { PrintButton } from "@/components/PrintButton";
import { requireRole } from "@/lib/session";
import { absencesOf, appreciation, bulletinPeriod, classOf, classResults, mention, periodsWithGrades, student } from "@/lib/store";
import { note, rankLabel } from "@/lib/format";
import { bulletinCode } from "@/lib/verify";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bulletin" };

export default async function Bulletin({ params, searchParams }: { params: Promise<{ sid: string }>; searchParams: Promise<{ p?: string }> }) {
  const s = await requireRole("direction", "parent", "eleve");
  const { sid } = await params;
  const pupil = student(sid);
  if (!pupil || pupil.schoolId !== s.schoolId) notFound();
  if (s.role !== "direction" && s.school.people[s.role].studentId !== pupil.id) notFound();
  const sc = s.school;
  const sp = await searchParams;
  const periods = periodsWithGrades(sc);
  const period = sp.p != null && periods.some((x) => x.i === Number(sp.p)) ? Number(sp.p) : bulletinPeriod(sc);
  const c = classOf(pupil.classId);
  const all = classResults(c.id, period);
  const me = all.find((r) => r.student.id === pupil.id)!;
  const avgs = all.map((r) => r.avg).filter((x): x is number => x != null);
  const classAvg = avgs.reduce((a, b) => a + b, 0) / (avgs.length || 1);
  const abs = absencesOf(pupil.id);
  const code = bulletinCode(pupil.id, period, me.avg);
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const qr = await QRCode.toDataURL(`${origin}/verifier/${code}`, { margin: 1, width: 180, color: { dark: "#143f31", light: "#ffffff" } });
  const totalCoef = me.rows.filter((r) => r.avg != null).reduce((a, r) => a + r.coef, 0);
  const totalPts = me.rows.reduce((a, r) => a + (r.avg ?? 0) * (r.avg != null ? r.coef : 0), 0);
  const m = mention(me.avg);
  const council = me.avg == null ? "" : me.avg >= 14 ? "Excellent semestre, continuez ainsi." : me.avg >= 12 ? "Bon ensemble. Des efforts réguliers donneront encore de meilleurs résultats." : me.avg >= 10 ? "Résultats justes. Il faut travailler plus régulièrement, surtout dans les matières à fort coefficient." : "Résultats insuffisants. Un travail sérieux et un suivi à la maison sont indispensables.";

  return (
    <AppShell school={sc} role={s.role}>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1">
          {periods.map((p) => (
            <Link key={p.i} href={`?p=${p.i}`} className={`btn btn-sm ${p.i === period ? "btn-primary" : "btn-ghost"}`}>{p.label}</Link>
          ))}
        </div>
        <PrintButton />
      </div>
      <article className="card mx-auto max-w-4xl p-6 sm:p-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-forest pb-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">{sc.country === "SN" ? "République du Sénégal · Ministère de l'Éducation nationale" : "République du Mali · Ministère de l'Éducation nationale"}</p>
            <p className="mt-1 font-display text-xl font-bold">{sc.name}</p>
            <p className="text-sm text-ink-soft">{sc.city} · « {sc.motto} »</p>
          </div>
          <div className="text-right">
            <p className="font-display text-lg font-bold">Bulletin de notes</p>
            <p className="text-sm">{sc.periods[period]} · 2026-2027</p>
          </div>
        </header>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          <p><span className="text-muted">Élève :</span> <strong>{pupil.lastName.toUpperCase()} {pupil.firstName}</strong></p>
          <p><span className="text-muted">Classe :</span> <strong>{c.name}</strong> ({all.length} élèves)</p>
          <p><span className="text-muted">Matricule :</span> {pupil.id.toUpperCase()}</p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="table-k min-w-[680px] text-[13px]">
            <thead>
              <tr><th>Matière</th><th>Coef.</th><th>{sc.country === "SN" ? "Moy. devoirs" : "Notes de classe"}</th><th>Compo.</th><th>Moyenne</th><th>Moy. × coef.</th><th>Rang</th><th>Moy. de la classe</th><th>Appréciation</th></tr>
            </thead>
            <tbody>
              {me.rows.map((r) => (
                <tr key={r.subjectId}>
                  <td className="font-semibold">{r.name}</td>
                  <td>{r.coef}</td>
                  <td>{note(r.devoirs)}</td>
                  <td>{note(r.composition)}</td>
                  <td className={`font-semibold ${r.avg != null && r.avg < 10 ? "text-clay" : ""}`}>{note(r.avg)}</td>
                  <td>{r.avg == null ? "–" : note(r.avg * r.coef)}</td>
                  <td>{rankLabel(r.rank ?? 0, pupil.sex)}</td>
                  <td>{note(r.classAvg)}</td>
                  <td>{appreciation(r.avg)}</td>
                </tr>
              ))}
              <tr className="bg-sand font-semibold">
                <td>Total</td><td>{totalCoef}</td><td /><td /><td /><td>{note(totalPts)}</td><td /><td /><td />
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-forest-soft p-4">
              <p className="text-xs uppercase tracking-wide text-forest">Moyenne générale</p>
              <p className="font-display text-3xl font-bold text-forest-strong">{note(me.avg)} / 20</p>
              <p className="text-sm">Rang : <strong>{rankLabel(me.rank, pupil.sex)}</strong> sur {all.length}</p>
            </div>
            <div className="rounded-xl border border-line p-4 text-sm">
              <p>Moyenne de la classe : <strong>{note(classAvg)}</strong></p>
              <p>Plus forte moyenne : <strong>{note(Math.max(...avgs))}</strong></p>
              <p>Plus faible moyenne : <strong>{note(Math.min(...avgs))}</strong></p>
              <p>Absences : <strong>{abs.filter((a) => a.kind === "absence").length}</strong> (dont {abs.filter((a) => a.kind === "absence" && a.justified).length} justifiées) · retards : <strong>{abs.filter((a) => a.kind === "retard").length}</strong></p>
            </div>
            <div className="rounded-xl border border-line p-4 text-sm sm:col-span-2">
              <p><span className="text-muted">Décision du conseil :</span> <strong>{m || "Aucune mention"}</strong></p>
              <p className="mt-1"><span className="text-muted">Appréciation :</span> {council}</p>
              <p className="mt-3 text-xs text-muted">Le chef d'établissement : {sc.people.direction.name}</p>
            </div>
          </div>
          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="QR code de vérification du bulletin" width={140} height={140} className="mx-auto" />
            <p className="mt-1 text-xs text-muted">Bulletin vérifiable<br />code {code}</p>
          </div>
        </div>
      </article>
    </AppShell>
  );
}
