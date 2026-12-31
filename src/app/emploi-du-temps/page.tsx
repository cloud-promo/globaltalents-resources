import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, classesOf, store, student, today } from "@/lib/store";
import { meKey } from "@/lib/people";
import { addDays } from "@/lib/seed";
import { day } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Emploi du temps" };

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const ROWS = [["08:00", "10:00"], ["10:00", "12:00"], ["15:00", "17:00"]];
const COLORS: Record<string, string> = {
  maths: "border-l-[#1d5a45] bg-[#e4efe9]", fr: "border-l-[#b4482f] bg-[#f8e3dc]", ang: "border-l-[#2f6f9f] bg-[#e2eef7]", hg: "border-l-[#c98a1b] bg-[#fbefd6]",
  svt: "border-l-[#4f8a3a] bg-[#e7f2df]", pc: "border-l-[#6b4fa0] bg-[#ece6f6]", chim: "border-l-[#6b4fa0] bg-[#ece6f6]", ec: "border-l-[#8a6d3b] bg-[#f3ecdf]",
  eps: "border-l-[#d0663a] bg-[#fbe6da]", philo: "border-l-[#3c4b8a] bg-[#e4e7f5]",
};

function monday(iso: string) {
  const wd = new Date(iso + "T12:00:00Z").getUTCDay();
  return addDays(iso, wd === 0 ? 1 : 1 - wd);
}

export default async function Timetable({ searchParams }: { searchParams: Promise<{ s?: string; classe?: string }> }) {
  const sess = await requireRole("direction", "comptable", "enseignant", "parent", "eleve");
  const sc = sess.school;
  const sp = await searchParams;
  const st = store();
  const events = st.events.filter((e) => e.schoolId === sc.id && (e.kind === "vacances" || e.kind === "fete"));
  const off = (d: string) => events.find((e) => e.start <= d && d <= e.end);
  // Par défaut : la semaine en cours, ou la semaine de la reprise si l'école est en vacances
  let start = sp.s && /^\d{4}-\d{2}-\d{2}$/.test(sp.s) ? monday(sp.s) : monday(today());
  if (!sp.s) for (let k = 0; k < 6 && [0, 1, 2, 3, 4].every((i) => off(addDays(start, i))); k++) start = addDays(start, 7);

  let classId: string | null = null;
  let teacherId: string | null = null;
  if (sess.role === "parent" || sess.role === "eleve") classId = student(sc.people[sess.role].studentId!)!.classId;
  else if (sess.role === "enseignant") teacherId = meKey(sc, "enseignant").slice(2);
  else classId = sp.classe && classesOf(sc.id).some((c) => c.id === sp.classe) ? sp.classe : classesOf(sc.id)[1].id;
  const slots = st.timetable.filter((x) => (classId ? x.classId === classId : x.teacherId === teacherId));
  const subjectName = (cid: string, sid: string) => classOf(cid).subjects.find((s) => s.id === sid)?.name ?? sid;
  const teacherName = (tid: string) => st.teachers.find((t) => t.id === tid)?.name ?? "";
  const t = today();

  return (
    <AppShell school={sc} role={sess.role} wide>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Emploi du temps</h1>
          <p className="text-ink-soft">{classId ? classOf(classId).name : "Mes cours"} · semaine du {day(start)} au {day(addDays(start, 5))}</p>
        </div>
        <div className="flex gap-1">
          <Link href={`?s=${addDays(start, -7)}${sp.classe ? `&classe=${sp.classe}` : ""}`} className="btn btn-ghost btn-sm">Semaine précédente</Link>
          <Link href={`?s=${addDays(start, 7)}${sp.classe ? `&classe=${sp.classe}` : ""}`} className="btn btn-ghost btn-sm">Semaine suivante</Link>
        </div>
      </div>
      {(sess.role === "direction" || sess.role === "comptable") && (
        <div className="mt-3 flex flex-wrap gap-1">
          {classesOf(sc.id).map((c) => <Link key={c.id} href={`?s=${start}&classe=${c.id}`} className={`btn btn-sm ${c.id === classId ? "btn-primary" : "btn-ghost"}`}>{c.name}</Link>)}
        </div>
      )}
      <div className="card mt-4 overflow-x-auto p-0">
        <div className="grid min-w-[900px] grid-cols-[72px_repeat(6,1fr)]">
          <div className="border-b border-line" />
          {DAYS.map((d, i) => {
            const date = addDays(start, i);
            return (
              <div key={d} className={`border-b border-l border-line px-3 py-2 text-center text-sm ${date === t ? "bg-forest-soft font-semibold text-forest" : ""}`}>
                {d}<span className="block text-xs text-muted">{day(date)}</span>
              </div>
            );
          })}
          {ROWS.map(([a, b]) => (
            <div key={a} className="contents">
              <div className="border-b border-line px-2 py-3 text-xs text-muted">{a.replace(":", " h ")}<br />{b.replace(":", " h ")}</div>
              {DAYS.map((_, i) => {
                const date = addDays(start, i);
                const holiday = off(date);
                const slot = slots.find((x) => x.day === i + 1 && x.start === a);
                return (
                  <div key={i} className="min-h-24 border-b border-l border-line p-1.5">
                    {holiday ? (
                      <div className="grid h-full place-items-center rounded-lg bg-[repeating-linear-gradient(135deg,#f7f3ea_0_8px,#efe8d8_8px_16px)] text-xs font-semibold text-muted">{holiday.kind === "vacances" ? "Vacances" : holiday.title.split(" (")[0]}</div>
                    ) : slot ? (
                      <div className={`h-full rounded-lg border-l-4 px-2 py-1.5 text-sm ${COLORS[slot.subjectId] ?? "bg-sand"}`}>
                        <p className="font-semibold">{subjectName(slot.classId, slot.subjectId)}</p>
                        <p className="text-xs text-ink-soft">{teacherId ? classOf(slot.classId).name : teacherName(slot.teacherId)}</p>
                        <p className="text-xs text-muted">{slot.room}</p>
                      </div>
                    ) : (a === "15:00" && (i === 2 || i === 5)) ? <div className="grid h-full place-items-center text-xs text-muted">Libre</div> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">Emploi du temps généré automatiquement : les professeurs ne sont jamais dans deux classes à la fois et les heures de chaque matière suivent les coefficients.</p>
    </AppShell>
  );
}
