import { notFound } from "next/navigation";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { classOf, studentsOf } from "@/lib/store";
import { saveAppeal } from "@/app/actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Appel" };

export default async function Appeal({ params }: { params: Promise<{ cid: string }> }) {
  const { school: sc, role } = await requireRole("enseignant");
  const { cid } = await params;
  if (!sc.teacherClasses.includes(cid)) notFound();
  const c = classOf(cid);
  const list = studentsOf(cid);
  return (
    <AppShell school={sc} role={role}>
      <Link href="/enseignant" className="text-sm text-ink-soft hover:text-forest">Mes classes</Link>
      <h1 className="text-3xl font-bold">Appel · {c.name}</h1>
      <p className="text-ink-soft">Tout le monde est présent par défaut : touchez seulement les absents et les retards. Les parents sont prévenus dès l'enregistrement.</p>
      <form action={saveAppeal} className="mt-4">
        <input type="hidden" name="classId" value={cid} />
        <ul className="card divide-y divide-line p-0">
          {list.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
              <span className="min-w-0 flex-1 font-medium">{s.lastName} {s.firstName}</span>
              <fieldset className="flex gap-1">
                <legend className="sr-only">{s.firstName} {s.lastName}</legend>
                {[["present", "Présent"], ["absent", "Absent"], ["retard", "Retard"]].map(([v, l]) => (
                  <label key={v} className="cursor-pointer">
                    <input type="radio" name={`s-${s.id}`} value={v} defaultChecked={v === "present"} className="peer sr-only" />
                    <span className={`inline-block rounded-lg border border-line px-3 py-1.5 text-sm ${v === "present" ? "peer-checked:border-forest peer-checked:bg-forest-soft peer-checked:text-forest" : v === "absent" ? "peer-checked:border-clay peer-checked:bg-clay-soft peer-checked:text-clay" : "peer-checked:border-ochre peer-checked:bg-ochre-soft peer-checked:text-ochre"}`}>{l}</span>
                  </label>
                ))}
              </fieldset>
            </li>
          ))}
        </ul>
        <div className="sticky bottom-0 mt-4 bg-sand/95 py-3">
          <button className="btn btn-primary w-full sm:w-auto">Enregistrer l'appel et prévenir les parents</button>
        </div>
      </form>
    </AppShell>
  );
}
