import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, periodsWithGrades, store, student } from "@/lib/store";
import { day, fcfa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Documents" };

export default async function Docs() {
  const s = await requireRole("parent", "eleve");
  const pupil = student(s.school.people[s.role].studentId!)!;
  const c = classOf(pupil.classId);
  const receipts = s.role === "parent" ? store().payments.filter((p) => p.studentId === pupil.id).slice(-4).reverse() : [];
  const Row = ({ href, title, detail }: { href: string; title: string; detail: string }) => (
    <li><Link href={href} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-sand"><span><span className="font-semibold">{title}</span><span className="block text-sm text-ink-soft">{detail}</span></span><span className="btn btn-ghost btn-sm">Ouvrir</span></Link></li>
  );
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Documents</h1>
      <p className="text-ink-soft">Les documents de {pupil.firstName}, à consulter, imprimer ou enregistrer en PDF.</p>
      <ul className="card mt-5 divide-y divide-line p-0">
        <Row href="/documents/certificat" title="Certificat de scolarité 2026-2027" detail="Généré à la demande, avec un code QR de vérification" />
        {periodsWithGrades(s.school).map((p) => <Row key={p.i} href={`/bulletin/${pupil.id}?p=${p.i}`} title={`Bulletin du ${p.label}`} detail={`${c.name} · vérifiable par code QR`} />)}
        <Row href="/documents/certificat?doc=reglement" title="Règlement intérieur" detail="Horaires, tenue, absences, sanctions" />
        <Row href="/documents/certificat?doc=fournitures" title={`Liste des fournitures de ${c.name}`} detail="Cahiers, calculatrice, blouse, tenue d'EPS" />
        {receipts.map((r) => <Row key={r.id} href={`/recu/${r.id}`} title={`Reçu · ${r.label}`} detail={`${fcfa(r.amount)} · ${r.method} · ${day(r.date)}`} />)}
      </ul>
    </AppShell>
  );
}
