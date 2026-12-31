import Link from "next/link";
import { AppShell, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { meKey, personLabel, threadsFor } from "@/lib/people";
import { day, time } from "@/lib/format";
import { replyThread } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messagerie" };

export default async function Inbox({ searchParams }: { searchParams: Promise<{ t?: string; envoye?: string }> }) {
  const s = await requireRole("direction", "comptable", "enseignant", "parent", "eleve");
  const sp = await searchParams;
  const me = meKey(s.school, s.role);
  const list = threadsFor(s.schoolId, me);
  const open = list.find((t) => t.id === sp.t) ?? list[0];
  if (open && !open.readBy.includes(me)) open.readBy.push(me);
  const others = (ps: string[]) => ps.filter((p) => p !== me).map((p) => personLabel(p).name).join(", ");
  return (
    <AppShell school={s.school} role={s.role} wide>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Messagerie</h1>
          <p className="text-ink-soft">Écrivez aux professeurs et à l'administration. Chaque nouveau message est aussi signalé sur WhatsApp.</p>
        </div>
        <Link href="/messagerie/nouvelle" className="btn btn-primary">Nouvelle discussion</Link>
      </div>
      {sp.envoye && <div className="mt-4"><Notice>Message envoyé. Pour voir la réponse, entrez dans la démo avec le profil du destinataire (par exemple Enseignant), répondez, puis revenez ici.</Notice></div>}
      <div className="mt-5 grid gap-5 lg:grid-cols-[340px_1fr]">
        <ul className="card h-fit divide-y divide-line p-0">
          {list.map((t) => {
            const last = t.messages[t.messages.length - 1];
            const unread = !t.readBy.includes(me);
            return (
              <li key={t.id}>
                <Link href={`/messagerie?t=${t.id}`} className={`block px-4 py-3 ${open?.id === t.id ? "bg-forest-soft" : "hover:bg-sand"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className={`truncate ${unread ? "font-bold" : "font-semibold"}`}>{t.subject}</p>
                    <span className="shrink-0 text-xs text-muted">{day(last.at)}</span>
                  </div>
                  <p className="truncate text-sm text-ink-soft">{others(t.participants)}</p>
                  {unread && <span className="chip mt-1 bg-ochre-soft text-ochre">Non lu</span>}
                </Link>
              </li>
            );
          })}
          {!list.length && <li className="px-4 py-6 text-sm text-ink-soft">Aucune discussion.</li>}
        </ul>
        {open ? (
          <section className="card flex flex-col p-0">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-xl font-semibold">{open.subject}</h2>
              <p className="text-sm text-ink-soft">Avec {open.participants.filter((p) => p !== me).map((p) => { const l = personLabel(p); return `${l.name} (${l.detail})`; }).join(", ")}</p>
            </div>
            <ol className="flex-1 space-y-3 px-5 py-4">
              {open.messages.map((m, i) => {
                const mine = m.from === me;
                return (
                  <li key={i} className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${mine ? "ml-auto bg-forest text-white" : "bg-sand"}`}>
                    <p className={`text-xs ${mine ? "text-white/75" : "text-muted"}`}>{mine ? "Vous" : personLabel(m.from).name} · {day(m.at)} à {time(m.at)}</p>
                    <p className="mt-0.5 whitespace-pre-line">{m.text}</p>
                  </li>
                );
              })}
            </ol>
            <form action={replyThread} className="border-t border-line p-4">
              <input type="hidden" name="threadId" value={open.id} />
              <label className="block"><span className="sr-only">Votre réponse</span>
                <textarea name="text" required maxLength={3000} className="input min-h-20" placeholder="Votre réponse" />
              </label>
              <button className="btn btn-primary mt-2">Répondre</button>
            </form>
          </section>
        ) : (
          <div className="card p-8 text-center text-ink-soft">Aucun message sélectionné.</div>
        )}
      </div>
    </AppShell>
  );
}
