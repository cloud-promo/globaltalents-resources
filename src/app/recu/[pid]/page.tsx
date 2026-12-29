import { notFound } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { AppShell, Notice } from "@/components/AppShell";
import { PrintButton } from "@/components/PrintButton";
import { requireRole } from "@/lib/session";
import { account, classOf, fullName, store, student } from "@/lib/store";
import { dayLong, fcfa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reçu" };

export default async function Receipt({ params, searchParams }: { params: Promise<{ pid: string }>; searchParams: Promise<{ nouveau?: string }> }) {
  const s = await requireRole("comptable", "direction", "parent");
  const { pid } = await params;
  const p = store().payments.find((x) => x.id === pid);
  const pupil = p && student(p.studentId);
  if (!p || !pupil || pupil.schoolId !== s.schoolId) notFound();
  if (s.role === "parent" && s.school.people.parent.studentId !== pupil.id) notFound();
  const sp = await searchParams;
  const acc = account(pupil);
  const qr = await QRCode.toDataURL(`KALANSO|${s.school.id}|${p.reference}|${p.amount}`, { margin: 1, width: 140, color: { dark: "#143f31", light: "#ffffff" } });
  return (
    <AppShell school={s.school} role={s.role}>
      <div className="no-print mb-4 flex items-center justify-between">
        <Link href={s.role === "parent" ? "/parent" : "/comptabilite"} className="text-sm text-ink-soft hover:text-forest">Retour</Link>
        <PrintButton />
      </div>
      {sp.nouveau && <div className="no-print mb-4"><Notice>Paiement confirmé par {p.method}. Le reçu est aussi arrivé sur WhatsApp.</Notice></div>}
      <article className="card mx-auto max-w-xl p-6">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="font-display text-lg font-bold">{s.school.name}</p>
            <p className="text-sm text-ink-soft">{s.school.city}</p>
          </div>
          <div className="text-right">
            <p className="font-display font-bold">Reçu de paiement</p>
            <p className="text-sm text-muted">n° {p.id.slice(-6).toUpperCase()}</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-muted">Élève</dt><dd className="font-semibold">{fullName(pupil)}</dd></div>
          <div><dt className="text-muted">Classe</dt><dd className="font-semibold">{classOf(pupil.classId).name}</dd></div>
          <div><dt className="text-muted">Objet</dt><dd>{p.label}</dd></div>
          <div><dt className="text-muted">Date</dt><dd>{dayLong(p.date)}</dd></div>
          <div><dt className="text-muted">Moyen de paiement</dt><dd>{p.method}</dd></div>
          <div><dt className="text-muted">Référence</dt><dd className="font-mono">{p.reference}</dd></div>
        </dl>
        <div className="mt-5 flex items-end justify-between gap-4 rounded-xl bg-forest-soft p-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-forest">Montant reçu</p>
            <p className="font-display text-3xl font-bold text-forest-strong">{fcfa(p.amount)}</p>
            <p className="text-sm">{acc.balance > 0 ? `Reste dû à ce jour : ${fcfa(acc.balance)}` : "Scolarité à jour"}</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code du reçu" width={96} height={96} />
        </div>
      </article>
    </AppShell>
  );
}
