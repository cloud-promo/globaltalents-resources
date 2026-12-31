import Link from "next/link";
import { AppShell, Notice } from "@/components/AppShell";
import { RecipientPicker } from "@/components/RecipientPicker";
import { requireRole } from "@/lib/session";
import { recipients } from "@/lib/people";
import { createThread } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Nouvelle discussion" };

export default async function NewThread({ searchParams }: { searchParams: Promise<{ erreur?: string; a?: string }> }) {
  const s = await requireRole("direction", "comptable", "enseignant", "parent", "eleve");
  const sp = await searchParams;
  const groups = recipients(s.school, s.role);
  return (
    <AppShell school={s.school} role={s.role}>
      <Link href="/messagerie" className="text-sm text-ink-soft hover:text-forest">Messagerie</Link>
      <h1 className="text-3xl font-bold">Nouvelle discussion</h1>
      {sp.erreur && <div className="mt-3"><Notice tone="warn">Choisissez au moins un destinataire, un objet et un message.</Notice></div>}
      <form action={createThread} className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <RecipientPicker groups={groups} preselect={sp.a ? [sp.a] : []} />
        <div className="card h-fit space-y-3 p-5">
          <label className="block"><span className="label">Objet</span><input name="subject" className="input" required maxLength={120} placeholder="Ex. Rendez-vous pour parler des résultats" /></label>
          <label className="block"><span className="label">Message</span><textarea name="text" className="input min-h-44" required maxLength={3000} /></label>
          <button className="btn btn-primary w-full">Envoyer</button>
          <p className="text-xs text-muted">Les professeurs répondent depuis leur espace ; vous êtes prévenu sur WhatsApp.</p>
        </div>
      </form>
    </AppShell>
  );
}
