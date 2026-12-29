import Link from "next/link";
import { AppShell, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, store, studentsOf, today } from "@/lib/store";
import { dayLong, pct } from "@/lib/format";
import { tagLabel } from "@/lib/quiz";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mes classes" };

export default async function Teacher({ searchParams }: { searchParams: Promise<{ appel?: string; alertes?: string; notes?: string; saisies?: string }> }) {
  const { school: sc, role } = await requireRole("enseignant");
  const sp = await searchParams;
  const st = store();
  const t = today();
  return (
    <AppShell school={sc} role={role}>
      <h1 className="text-3xl font-bold">Bonjour {sc.people.enseignant.name.replace(/^M(me)?\.? /, "")}</h1>
      <p className="capitalize text-ink-soft">{dayLong(t)}</p>
      <div className="mt-4 space-y-2">
        {sp.appel && <Notice>Appel enregistré en {classOf(sp.appel).name}. {Number(sp.alertes) ? `${sp.alertes} famille${Number(sp.alertes) > 1 ? "s" : ""} prévenue${Number(sp.alertes) > 1 ? "s" : ""} tout de suite.` : "Tous les élèves sont présents."}</Notice>}
        {sp.notes && <Notice>{sp.saisies} notes enregistrées en {classOf(sp.notes).name}. Elles sont déjà visibles par les élèves et les parents, et comptent dans les moyennes.</Notice>}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {sc.teacherClasses.map((cid) => {
          const c = classOf(cid);
          const done = st.appeals.filter((a) => a.classId === cid && a.date === t);
          const next = st.lessons.filter((l) => l.classId === cid && l.subjectId === sc.teacherSubject && l.date > t).sort((a, b) => a.date.localeCompare(b.date))[0];
          return (
            <div key={cid} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl font-bold">{c.name}</p>
                  <p className="text-sm text-ink-soft">Mathématiques · {studentsOf(cid).length} élèves{c.exam ? ` · ${c.exam}` : ""}</p>
                </div>
                {done.length ? <span className="chip bg-forest-soft text-forest">Appel fait</span> : <span className="chip bg-ochre-soft text-ochre">Appel à faire</span>}
              </div>
              {next && <p className="mt-3 text-sm"><span className="text-muted">Prochaine séance :</span> {next.chapter}</p>}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Link href={`/enseignant/appel/${cid}`} className="btn btn-primary">Appel</Link>
                <Link href={`/enseignant/notes/${cid}`} className="btn btn-ghost">Notes</Link>
                <Link href={`/enseignant/cahier/${cid}`} className="btn btn-ghost">Cahier</Link>
              </div>
            </div>
          );
        })}
      </div>
      <RevisionInsights schoolId={sc.id} classId={sc.teacherClasses[0]} />
    </AppShell>
  );
}

function RevisionInsights({ schoolId, classId }: { schoolId: string; classId: string }) {
  const st = store();
  const ids = new Set(studentsOf(classId).map((s) => s.id));
  const res = st.quizResults.filter((q) => ids.has(q.studentId));
  const lessons = st.lessons.filter((l) => l.classId === classId && l.chapterKey);
  return (
    <section className="card mt-5 p-5">
      <h2 className="text-lg font-semibold">Révision du jour en {classOf(classId).name}</h2>
      <p className="text-sm text-ink-soft">Ce que les quiz des élèves disent de votre classe, avant le prochain cours. Les quiz ne comptent pas dans la moyenne.</p>
      {res.length === 0 ? (
        <p className="mt-3 rounded-xl bg-sand p-3 text-sm text-ink-soft">Aucun quiz pour l'instant. Entrez dans la démo comme élève et faites une « Révision du jour » : le résultat apparaîtra ici.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {lessons.map((l) => {
            const rs = res.filter((r) => r.chapterKey === l.chapterKey);
            if (!rs.length) return null;
            const rate = rs.reduce((a, r) => a + r.score / r.total, 0) / rs.length;
            const tags = new Map<string, number>();
            rs.forEach((r) => r.missedTags.forEach((t) => tags.set(t, (tags.get(t) ?? 0) + 1)));
            const weak = [...tags.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
            return (
              <li key={l.id} className="py-3">
                <p className="font-semibold">{l.chapter}</p>
                <p className="text-sm text-ink-soft">{rs.length} quiz · réussite moyenne {pct(rate)}{weak.length ? ` · à revoir : ${weak.map(([t]) => tagLabel(t)).join(", ")}` : ""}</p>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">École {schoolId === "sn" ? "de Dakar" : "de Bamako"} · données de la démo</p>
    </section>
  );
}
