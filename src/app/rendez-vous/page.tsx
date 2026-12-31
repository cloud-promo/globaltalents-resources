import { AppShell, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { meKey, personLabel, recipients } from "@/lib/people";
import { classOf, fullName, store, student, today } from "@/lib/store";
import { addDays } from "@/lib/seed";
import { dayLong } from "@/lib/format";
import { answerAppointment, requestAppointment, saveMeetingWishes } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rendez-vous" };

const STATUS: Record<string, [string, string]> = {
  en_attente: ["En attente", "bg-ochre-soft text-ochre"],
  accepte: ["Confirmé", "bg-forest-soft text-forest"],
  refuse: ["Refusé", "bg-clay-soft text-clay"],
};

// Créneaux proposés : les prochains jours de classe, hors vacances et fêtes
function nextSlots(schoolId: string) {
  const offs = store().events.filter((e) => e.schoolId === schoolId && (e.kind === "vacances" || e.kind === "fete"));
  const out: string[] = [];
  let d = today();
  while (out.length < 6) {
    d = addDays(d, 1);
    const wd = new Date(d + "T12:00:00Z").getUTCDay();
    if (wd === 0 || offs.some((e) => e.start <= d && d <= e.end)) continue;
    out.push(`le ${dayLong(d)} à ${wd === 6 ? "11 h" : wd === 3 ? "12 h 30" : "17 h 15"}`);
  }
  return out;
}

// Planning de la rencontre parents-professeurs : créneaux de 10 minutes dès 9 h, sans double réservation
function planning(teacherIds: string[], studentId: string) {
  const taken = (tid: string, k: number) => (tid.length * 7 + k * 3 + studentId.length) % 4 === 0;
  const used = new Set<number>();
  return teacherIds.map((tid) => {
    let k = 0;
    while (used.has(k) || taken(tid, k)) k++;
    used.add(k);
    const min = 9 * 60 + k * 10;
    return { tid, time: `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")}`, k };
  }).sort((a, b) => a.k - b.k);
}

export default async function Appointments({ searchParams }: { searchParams: Promise<{ demande?: string; erreur?: string; planning?: string }> }) {
  const s = await requireRole("parent", "enseignant", "direction");
  const sp = await searchParams;
  const st = store();
  const me = meKey(s.school, s.role);
  const meeting = st.events.find((e) => e.schoolId === s.schoolId && /parents-professeurs/i.test(e.title));

  if (s.role !== "parent") {
    const mine = st.appointments.filter((a) => a.withKey === me).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return (
      <AppShell school={s.school} role={s.role}>
        <h1 className="text-3xl font-bold">Demandes de rendez-vous</h1>
        <p className="text-ink-soft">Les parents choisissent un créneau ; vous acceptez ou refusez, et ils sont prévenus sur WhatsApp.</p>
        <ul className="mt-5 space-y-3">
          {mine.map((a) => {
            const pupil = student(a.studentId)!;
            return (
              <li key={a.id} className="card flex flex-wrap items-start justify-between gap-3 p-5">
                <div>
                  <p className="font-semibold">{pupil.parentName} <span className="font-normal text-muted">· parent de {fullName(pupil)}, {classOf(pupil.classId).name}</span></p>
                  <p className="text-sm">Créneau demandé : <strong>{a.slot}</strong></p>
                  <p className="mt-1 text-ink-soft">{a.reason}</p>
                </div>
                {a.status === "en_attente" ? (
                  <div className="flex gap-2">
                    {([["accepte", "Accepter", "btn-primary"], ["refuse", "Refuser", "btn-ghost"]] as const).map(([v, l, cls]) => (
                      <form key={v} action={answerAppointment}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="answer" value={v} />
                        <button className={`btn btn-sm ${cls}`}>{l}</button>
                      </form>
                    ))}
                  </div>
                ) : <span className={`chip ${STATUS[a.status][1]}`}>{STATUS[a.status][0]}</span>}
              </li>
            );
          })}
          {!mine.length && <li className="card p-6 text-ink-soft">Aucune demande pour l'instant. Entrez comme Parent et demandez un rendez-vous à {s.school.people[s.role].name} : la demande arrivera ici.</li>}
        </ul>
      </AppShell>
    );
  }

  const sid = s.school.people.parent.studentId!;
  const pupil = student(sid)!;
  const teachers = st.teachers.filter((t) => t.classes.includes(pupil.classId));
  const wishes = st.meetingWishes[sid] ?? [];
  const plan = planning(wishes, sid);
  const mine = st.appointments.filter((a) => a.studentId === sid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const slots = nextSlots(s.schoolId);
  const groups = recipients(s.school, "parent");
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Rendez-vous</h1>
      <p className="text-ink-soft">Rencontrer les professeurs de {pupil.firstName} lors de la réunion de l'école, ou demander un rendez-vous individuel.</p>
      <div className="mt-4 space-y-2">
        {sp.demande && <Notice>Demande envoyée. Le professeur l'accepte depuis son espace ; vous serez prévenu sur WhatsApp.</Notice>}
        {sp.planning && <Notice>Vos souhaits sont enregistrés et votre planning est prêt.</Notice>}
        {sp.erreur && <Notice tone="warn">Choisissez une personne, un créneau et indiquez le motif.</Notice>}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-lg font-semibold">{meeting ? `${meeting.title}, ${dayLong(meeting.start)}` : "Rencontre parents-professeurs"}</h2>
          <p className="text-sm text-ink-soft">1. Cochez les professeurs que vous souhaitez voir. 2. Kalanso vous donne un horaire de 10 minutes avec chacun, sans attente.</p>
          <form action={saveMeetingWishes} className="mt-3">
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {teachers.map((t) => (
                <li key={t.id}>
                  <label className="flex items-start gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                    <input type="checkbox" name="teacher" value={t.id} defaultChecked={wishes.includes(t.id)} className="mt-1 accent-[#1d5a45]" />
                    <span><strong>{t.name}</strong><span className="block text-ink-soft">{personLabel(`t:${t.id}`).detail}</span></span>
                  </label>
                </li>
              ))}
            </ul>
            <button className="btn btn-primary mt-3">Enregistrer et voir mon planning</button>
          </form>
          {plan.length > 0 && (
            <div className="mt-4 rounded-xl bg-forest-soft p-4">
              <p className="font-semibold">Votre planning</p>
              <ul className="mt-1 space-y-1 text-sm">
                {plan.map((p) => <li key={p.tid}><strong>{p.time}</strong> · {personLabel(`t:${p.tid}`).name} ({personLabel(`t:${p.tid}`).detail})</li>)}
              </ul>
            </div>
          )}
        </section>
        <section className="card p-5">
          <h2 className="text-lg font-semibold">Demander un rendez-vous individuel</h2>
          <form action={requestAppointment} className="mt-3 space-y-3">
            <label className="block"><span className="label">Avec</span>
              <select name="with" className="input" required>
                {groups.map((g) => (
                  <optgroup key={g.title} label={g.title}>
                    {g.people.map((p) => <option key={p.key} value={p.key}>{p.name} · {p.detail}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className="label">Créneau</legend>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {slots.map((x, i) => (
                  <label key={x} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm">
                    <input type="radio" name="slot" value={x} defaultChecked={i === 0} className="accent-[#1d5a45]" /> {x}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block"><span className="label">Motif</span><textarea name="reason" className="input min-h-20" required maxLength={500} defaultValue={`Faire le point sur les résultats de ${pupil.firstName}.`} /></label>
            <button className="btn btn-primary">Envoyer la demande</button>
          </form>
          {mine.length > 0 && (
            <ul className="mt-5 divide-y divide-line border-t border-line text-sm">
              {mine.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                  <span>{personLabel(a.withKey).name}, {a.slot}</span>
                  <span className={`chip ${STATUS[a.status][1]}`}>{STATUS[a.status][0]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
