import { AppShell, Notice } from "@/components/AppShell";
import { WhatsAppFeed } from "@/components/Messages";
import { requireRole } from "@/lib/session";
import { store } from "@/lib/store";
import { sendAnnouncement } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages aux parents" };

export default async function Messages({ searchParams }: { searchParams: Promise<{ envoye?: string }> }) {
  const { school: sc, role } = await requireRole("direction");
  const sp = await searchParams;
  return (
    <AppShell school={sc} role={role}>
      <h1 className="text-3xl font-bold">Messages aux parents</h1>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <form action={sendAnnouncement} className="card space-y-3 p-5">
          {sp.envoye && <Notice>Annonce envoyée à tous les parents sur WhatsApp. Ceux qui n'ont pas WhatsApp la reçoivent par SMS.</Notice>}
          <label className="block">
            <span className="label">Annonce à tous les parents</span>
            <textarea name="text" className="input min-h-32" maxLength={500} required defaultValue="Réunion des parents d'élèves samedi à 10 h dans la cour de l'école. Ordre du jour : résultats du trimestre et sorties pédagogiques." />
          </label>
          <p className="text-xs text-muted">Dans la version complète, l'annonce part aussi en message vocal dans la langue de chaque famille.</p>
          <button className="btn btn-primary">Envoyer</button>
        </form>
        <WhatsAppFeed messages={store().messages.filter((m) => m.schoolId === sc.id)} title="Messages envoyés" />
      </div>
    </AppShell>
  );
}
