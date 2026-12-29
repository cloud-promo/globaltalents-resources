import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell, Notice } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, store, today } from "@/lib/store";
import { dayLong } from "@/lib/format";
import { addLesson } from "@/app/actions";
import { addDays } from "@/lib/seed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cahier de textes" };

export default async function Diary({ params, searchParams }: { params: Promise<{ cid: string }>; searchParams: Promise<{ ajoute?: string; erreur?: string }> }) {
  const { school: sc, role } = await requireRole("enseignant");
  const { cid } = await params;
  if (!sc.teacherClasses.includes(cid)) notFound();
  const sp = await searchParams;
  const c = classOf(cid);
  const t = today();
  const list = store().lessons.filter((l) => l.classId === cid && l.subjectId === sc.teacherSubject).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <AppShell school={sc} role={role}>
      <Link href="/enseignant" className="text-sm text-ink-soft hover:text-forest">Mes classes</Link>
      <h1 className="text-3xl font-bold">Cahier de textes · {c.name}</h1>
      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3">
          {list.map((l) => (
            <li key={l.id} className="card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">{l.date === t ? "Aujourd'hui" : l.date > t ? "À venir · " + dayLong(l.date) : dayLong(l.date)}</p>
              <p className="mt-1 font-display text-lg font-semibold">{l.chapter}</p>
              <p className="text-sm text-ink-soft">{l.summary}</p>
              {l.homework && <p className="mt-2 rounded-lg bg-ochre-soft px-3 py-1.5 text-sm"><strong>À faire :</strong> {l.homework}</p>}
            </li>
          ))}
        </ul>
        <form action={addLesson} className="card h-fit space-y-3 p-5">
          {sp.ajoute && <Notice>Séance ajoutée. Les élèves la voient et peuvent déjà réviser dessus avec un quiz.</Notice>}
          {sp.erreur && <Notice tone="warn">Donnez un titre et un résumé.</Notice>}
          <input type="hidden" name="classId" value={cid} />
          <p className="font-semibold">Nouvelle séance</p>
          <label className="block"><span className="label">Date</span><input type="date" name="date" className="input" defaultValue={addDays(t, 2)} /></label>
          <label className="block"><span className="label">Chapitre</span><input name="chapter" className="input" placeholder="Ex. Calcul littéral" required /></label>
          <label className="block"><span className="label">Contenu de la séance</span><textarea name="summary" className="input min-h-24" required placeholder="Ce que les élèves ont appris : l'IA s'en sert pour leurs quiz de révision." /></label>
          <label className="block"><span className="label">Travail à faire</span><input name="homework" className="input" placeholder="Ex. Exercices 4 et 5 page 30" /></label>
          <button className="btn btn-primary w-full">Ajouter au cahier de textes</button>
        </form>
      </div>
    </AppShell>
  );
}
