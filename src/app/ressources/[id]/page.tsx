import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PrintButton } from "@/components/PrintButton";
import { requireRole } from "@/lib/session";
import { classOf, store, student } from "@/lib/store";
import { dayLong } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Fiche de cours" };

export default async function Sheet({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireRole("parent", "eleve");
  const { id } = await params;
  const pupil = student(s.school.people[s.role].studentId!)!;
  const l = store().lessons.find((x) => x.id === id && x.classId === pupil.classId);
  if (!l) notFound();
  const c = classOf(l.classId);
  return (
    <AppShell school={s.school} role={s.role}>
      <div className="no-print mb-4 flex justify-between"><Link href="/ressources" className="text-sm text-ink-soft hover:text-forest">Cahier de textes</Link><PrintButton /></div>
      <article className="card mx-auto max-w-3xl p-8">
        <p className="text-xs uppercase tracking-wide text-muted">{c.name} · {c.subjects.find((x) => x.id === l.subjectId)?.name} · {dayLong(l.date)}</p>
        <h1 className="mt-1 text-3xl font-bold">{l.chapter}</h1>
        <p className="text-sm text-ink-soft">{l.teacher}</p>
        <h2 className="mt-6 text-lg font-semibold">Ce qu'il faut retenir</h2>
        <p className="mt-1 leading-relaxed">{l.summary}</p>
        {l.homework && (<><h2 className="mt-6 text-lg font-semibold">Travail à faire</h2><p className="mt-1">{l.homework}</p></>)}
        <p className="mt-8 rounded-xl bg-sand p-4 text-sm text-ink-soft">Dans la version complète, le professeur joint ici ses documents : fiche PDF, exercices, photos du tableau, liens vidéo.</p>
      </article>
    </AppShell>
  );
}
