import type { Message } from "@/lib/types";
import { day, time } from "@/lib/format";

// Aperçu de ce que reçoit le parent sur WhatsApp (envoi réel non branché dans la démo).
export function WhatsAppFeed({ messages, title, empty = "Aucun message." }: { messages: Message[]; title: string; empty?: string }) {
  const list = [...messages].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 12);
  return (
    <div className="overflow-hidden rounded-2xl border border-line">
      <div className="flex items-center gap-2 bg-wa px-4 py-2.5 text-white">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/20 text-xs font-bold">K</span>
        <div className="leading-tight">
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-[11px] text-white/75">WhatsApp · aperçu de la démo</p>
        </div>
      </div>
      <div className="space-y-2 bg-[#ece5dd] p-3">
        {list.length === 0 && <p className="text-center text-xs text-ink-soft">{empty}</p>}
        {list.map((m) => (
          <div key={m.id} className="max-w-[92%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm shadow-sm">
            {m.channel === "Vocal" ? (
              <div>
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-wa text-white" aria-hidden="true">▶</span>
                  <span className="h-1.5 flex-1 rounded-full bg-wa/30" />
                  <span className="text-xs text-muted">0:0{3 + (m.text.length % 6)}</span>
                </div>
                <p className="mt-1 text-xs text-ink-soft">{m.text}</p>
              </div>
            ) : (
              <p>{m.text}</p>
            )}
            <p className="mt-1 text-right text-[11px] text-muted">
              {m.to !== "Tous les parents" ? `à ${m.to} · ` : "à tous les parents · "}
              {day(m.at)} {time(m.at)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
