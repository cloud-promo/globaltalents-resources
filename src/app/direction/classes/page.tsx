import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classesOf, studentsOf } from "@/lib/store";
import { fcfa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Classes" };

export default async function Classes() {
  const { school: sc, role } = await requireRole("direction");
  return (
    <AppShell school={sc} role={role}>
      <h1 className="text-3xl font-bold">Classes et bulletins</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classesOf(sc.id).map((c) => (
          <Link key={c.id} href={`/direction/classes/${c.id}`} className="card p-5 transition hover:border-forest">
            <p className="font-display text-xl font-bold">{c.name}</p>
            <p className="text-sm text-ink-soft">{studentsOf(c.id).length} élèves · {c.subjects.length} matières{c.exam ? ` · classe d'examen (${c.exam})` : ""}</p>
            <p className="mt-2 text-xs text-muted">Mensualité {fcfa(c.monthlyFee)}</p>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
