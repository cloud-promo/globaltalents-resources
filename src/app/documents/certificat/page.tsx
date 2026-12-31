import Link from "next/link";
import QRCode from "qrcode";
import { AppShell } from "@/components/AppShell";
import { PrintButton } from "@/components/PrintButton";
import { requireRole } from "@/lib/session";
import { classOf, student, today } from "@/lib/store";
import { dayLong } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Document" };

export default async function Certificate({ searchParams }: { searchParams: Promise<{ doc?: string }> }) {
  const s = await requireRole("parent", "eleve");
  const sp = await searchParams;
  const pupil = student(s.school.people[s.role].studentId!)!;
  const c = classOf(pupil.classId);
  const sc = s.school;
  const ref = `CS-${pupil.id.toUpperCase()}-${today().replaceAll("-", "")}`;
  const qr = await QRCode.toDataURL(`KALANSO|${sc.id}|${ref}`, { margin: 1, width: 120, color: { dark: "#143f31", light: "#ffffff" } });
  const born = pupil.sex === "F" ? "née" : "né";
  return (
    <AppShell school={sc} role={s.role}>
      <div className="no-print mb-4 flex justify-between"><Link href="/documents" className="text-sm text-ink-soft hover:text-forest">Documents</Link><PrintButton /></div>
      <article className="card mx-auto max-w-2xl p-8">
        <p className="text-xs uppercase tracking-wide text-muted">{sc.country === "SN" ? "République du Sénégal" : "République du Mali"} · {sc.name} · {sc.city}</p>
        {sp.doc === "reglement" ? (
          <>
            <h1 className="mt-4 text-2xl font-bold">Règlement intérieur (extraits)</h1>
            <ol className="mt-4 list-decimal space-y-2 pl-5">
              <li>Les cours commencent à 8 h. Un élève en retard de plus de 15 minutes passe par la vie scolaire.</li>
              <li>La tenue de l'école est obligatoire tous les jours, y compris le samedi.</li>
              <li>Toute absence est justifiée par les parents dans les 48 heures, dans l'application ou par le carnet.</li>
              <li>Le téléphone portable est éteint pendant les cours.</li>
              <li>La scolarité est payable chaque mois avant le 5, par paiement mobile ou à la caisse.</li>
              <li>Le respect des camarades, du personnel et du matériel est exigé de tous.</li>
            </ol>
          </>
        ) : sp.doc === "fournitures" ? (
          <>
            <h1 className="mt-4 text-2xl font-bold">Liste des fournitures · {c.name}</h1>
            <ul className="mt-4 list-disc space-y-1.5 pl-5">
              <li>6 cahiers de 200 pages grand format, 4 cahiers de 100 pages</li>
              <li>Une calculatrice scientifique (obligatoire en {c.level === "Terminale" ? "terminale" : c.level})</li>
              <li>Règle, équerre, rapporteur, compas</li>
              <li>Une blouse blanche pour les travaux pratiques</li>
              <li>Tenue d'EPS aux couleurs de l'école</li>
              <li>Les manuels de la liste remise à la rentrée</li>
            </ul>
          </>
        ) : (
          <>
            <h1 className="mt-6 text-center text-2xl font-bold">Certificat de scolarité</h1>
            <p className="mt-6 leading-relaxed">
              Je soussigné{sc.people.direction.name.startsWith("Mme") ? "e" : ""}, {sc.people.direction.name}, {sc.people.direction.title.toLowerCase()} du {sc.name}, certifie que l'élève <strong>{pupil.lastName.toUpperCase()} {pupil.firstName}</strong>, {born} en 20{c.level === "Terminale" ? "08" : c.level === "3e" || c.level === "9e" ? "11" : "14"}, matricule {pupil.id.toUpperCase()}, est régulièrement inscrit{pupil.sex === "F" ? "e" : ""} en classe de <strong>{c.name}</strong> pour l'année scolaire 2026-2027.
            </p>
            <p className="mt-4">Ce certificat est délivré pour servir et valoir ce que de droit.</p>
            <div className="mt-8 flex items-end justify-between">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qr} alt="QR code de vérification" width={96} height={96} />
              <p className="text-right text-sm">Fait à {sc.city.split(",")[0]}, le {dayLong(today())} {today().slice(0, 4)}<br /><strong>{sc.people.direction.name}</strong><br /><span className="text-xs text-muted">Référence {ref}</span></p>
            </div>
            <p className="mt-4 text-xs text-muted">Démo : l'année de naissance est fictive.</p>
          </>
        )}
      </article>
    </AppShell>
  );
}
