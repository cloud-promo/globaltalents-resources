import Link from "next/link";
import { Logo } from "@/components/Logo";
import { findBulletin } from "@/lib/verify";
import { note, rankLabel } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vérification d'un bulletin" };

export default async function Verify({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const found = findBulletin(code);
  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <Link href="/"><Logo /></Link>
      <div className="card mt-6 p-6">
        {found ? (
          <>
            <p className="chip bg-forest-soft text-forest">Bulletin authentique</p>
            <h1 className="mt-3 text-2xl font-bold">{found.result.student.lastName.toUpperCase()} {found.result.student.firstName}</h1>
            <p className="text-ink-soft">{found.cls.name} · {found.school.name}, {found.school.city}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-muted">Période</dt><dd className="font-semibold">{found.school.periods[found.period]} 2026-2027</dd></div>
              <div><dt className="text-muted">Moyenne générale</dt><dd className="font-semibold">{note(found.result.avg)} / 20</dd></div>
              <div><dt className="text-muted">Rang</dt><dd className="font-semibold">{rankLabel(found.result.rank, found.result.student.sex)} sur {found.size}</dd></div>
              <div><dt className="text-muted">Code</dt><dd className="font-mono">{code}</dd></div>
            </dl>
            <p className="mt-4 text-sm text-ink-soft">Si les chiffres du bulletin papier diffèrent de ceux-ci, le bulletin a été modifié.</p>
          </>
        ) : (
          <>
            <p className="chip bg-clay-soft text-clay">Bulletin introuvable</p>
            <h1 className="mt-3 text-2xl font-bold">Ce code ne correspond à aucun bulletin</h1>
            <p className="mt-2 text-ink-soft">Le bulletin a peut-être été falsifié, ou les notes ont changé depuis son impression. Contactez l'école.</p>
          </>
        )}
      </div>
    </div>
  );
}
