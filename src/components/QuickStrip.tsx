import Link from "next/link";
import { classOf, store, today } from "@/lib/store";
import { meKey, noticesFor, unreadCount } from "@/lib/people";
import { addDays } from "@/lib/seed";
import { dayLong } from "@/lib/format";
import type { Role, School } from "@/lib/types";

// Raccourcis de l'accueil parent et élève : prochain jour de cours, informations et messages non lus.
export function QuickStrip({ school, role, classId }: { school: School; role: Role; classId: string }) {
  const st = store();
  const me = meKey(school, role);
  const offs = st.events.filter((e) => e.schoolId === school.id && (e.kind === "vacances" || e.kind === "fete"));
  let d = today();
  for (let k = 0; k < 40; k++) {
    const wd = new Date(d + "T12:00:00Z").getUTCDay();
    if (wd !== 0 && !offs.some((e) => e.start <= d && d <= e.end) && (d > today() || new Date().getUTCHours() < 12)) break;
    d = addDays(d, 1);
  }
  const wd = new Date(d + "T12:00:00Z").getUTCDay();
  const slots = st.timetable.filter((x) => x.classId === classId && x.day === wd).sort((a, b) => a.start.localeCompare(b.start));
  const c = classOf(classId);
  const unreadInfo = noticesFor(school, role).filter((n) => !n.readBy.includes(me));
  const unreadMsg = unreadCount(school.id, me);
  return (
    <div className="mt-5 grid gap-3 md:grid-cols-3">
      <Link href="/emploi-du-temps" className="card p-4 transition hover:border-forest">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Prochains cours · <span className="normal-case">{dayLong(d)}</span></p>
        <ul className="mt-1.5 space-y-0.5 text-sm">
          {slots.map((x) => <li key={x.start}><span className="text-muted">{x.start.replace(":", " h ")}</span> {c.subjects.find((s) => s.id === x.subjectId)?.name}</li>)}
        </ul>
      </Link>
      <Link href="/informations" className="card p-4 transition hover:border-forest">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Informations de l'école</p>
        <p className={`mt-1 font-display text-2xl font-bold ${unreadInfo.length ? "text-clay" : ""}`}>{unreadInfo.length} non lue{unreadInfo.length > 1 ? "s" : ""}</p>
        {unreadInfo[0] && <p className="truncate text-sm text-ink-soft">{unreadInfo[0].title}</p>}
      </Link>
      <Link href="/messagerie" className="card p-4 transition hover:border-forest">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Messagerie</p>
        <p className={`mt-1 font-display text-2xl font-bold ${unreadMsg ? "text-clay" : ""}`}>{unreadMsg} message{unreadMsg > 1 ? "s" : ""} non lu{unreadMsg > 1 ? "s" : ""}</p>
        <p className="text-sm text-ink-soft">Écrire à un professeur ou à l'administration</p>
      </Link>
    </div>
  );
}
