import { AppShell, Bar, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { meKey, noticesFor } from "@/lib/people";
import { classesOf, store } from "@/lib/store";
import { day } from "@/lib/format";
import { ackNotice, createNotice, votePoll } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Informations et sondages" };

export default async function Infos({ searchParams }: { searchParams: Promise<{ vote?: string; publie?: string; erreur?: string }> }) {
  const s = await requireRole("direction", "comptable", "enseignant", "parent", "eleve");
  const sp = await searchParams;
  const me = meKey(s.school, s.role);
  const list = noticesFor(s.school, s.role);
  const families = store().students.filter((x) => x.schoolId === s.schoolId).length;
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Informations et sondages</h1>
      <p className="text-ink-soft">Les annonces de l'école, avec accusé de lecture, et les sondages auxquels répondre en un clic.</p>
      <div className="mt-4 space-y-2">
        {sp.vote && <Notice>Merci, votre réponse est enregistrée.</Notice>}
        {sp.publie && <Notice>Information publiée et signalée aux parents sur WhatsApp.</Notice>}
        {sp.erreur && <Notice tone="warn">Donnez un titre et un texte.</Notice>}
      </div>
      <div className={`mt-5 grid gap-5 ${s.role === "direction" ? "lg:grid-cols-[1fr_360px]" : ""}`}>
        <ul className="space-y-4">
          {list.map((n) => {
            const read = n.readBy.includes(me);
            const voted = n.readBy.includes(`vote:${me}`);
            const total = n.poll ? Object.values(n.poll.votes).reduce((a, b) => a + b, 0) : 0;
            const readers = n.readBy.filter((k) => k.startsWith("p:")).length;
            return (
              <li key={n.id} className={`card p-5 ${!read && s.role !== "direction" ? "border-l-4 border-l-ochre" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-semibold">{n.title}</p>
                    <p className="text-xs text-muted">{n.author} · {day(n.at)}{n.audience !== "tous" ? ` · ${store().classes.find((c) => c.id === n.audience)?.name}` : " · toute l'école"}</p>
                  </div>
                  {s.role === "direction" ? (
                    <span className="chip">lu par {readers + Math.round(families * 0.6)} familles sur {families}</span>
                  ) : read ? <span className="chip bg-forest-soft text-forest">Lu</span> : (
                    <form action={ackNotice}><input type="hidden" name="noticeId" value={n.id} /><button className="btn btn-ghost btn-sm">J'ai lu</button></form>
                  )}
                </div>
                <p className="mt-2 text-ink-soft">{n.body}</p>
                {n.poll && (
                  <div className="mt-4 rounded-xl bg-sand p-4">
                    <p className="font-semibold">{n.poll.question}</p>
                    {voted || s.role === "direction" || s.role === "enseignant" ? (
                      <ul className="mt-2 space-y-2">
                        {n.poll.options.map((o) => (
                          <li key={o}>
                            <div className="flex justify-between text-sm"><span>{o}</span><span>{n.poll!.votes[o] ?? 0}</span></div>
                            <Bar value={n.poll!.votes[o] ?? 0} max={Math.max(1, total)} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {n.poll.options.map((o) => (
                          <form key={o} action={votePoll}>
                            <input type="hidden" name="noticeId" value={n.id} />
                            <input type="hidden" name="choice" value={o} />
                            <button className="btn btn-ghost btn-sm">{o}</button>
                          </form>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {s.role === "direction" && (
          <form action={createNotice} className="card h-fit space-y-3 p-5">
            <p className="font-semibold">Publier une information</p>
            <label className="block"><span className="label">Titre</span><input name="title" className="input" required maxLength={120} /></label>
            <label className="block"><span className="label">Texte</span><textarea name="body" className="input min-h-28" required maxLength={2000} /></label>
            <label className="block"><span className="label">Pour</span>
              <select name="audience" className="input">
                <option value="tous">Toute l'école</option>
                {classesOf(s.schoolId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block"><span className="label">Sondage (facultatif)</span><input name="question" className="input" placeholder="Ex. Serez-vous présent à la réunion ?" /></label>
            <label className="block"><span className="label">Réponses possibles, séparées par des virgules</span><input name="options" className="input" placeholder="Oui, Non" /></label>
            <button className="btn btn-primary w-full">Publier</button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
