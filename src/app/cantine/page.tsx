import { AppShell } from "@/components/AppShell";
import { requireRole } from "@/lib/session";
import { store, today } from "@/lib/store";
import { addDays } from "@/lib/seed";
import { dayLong, fcfa } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Menu de la cantine" };

const MENUS: Record<string, { plat: string; detail: string; dessert: string; arachide?: boolean; poisson?: boolean }[]> = {
  sn: [
    { plat: "Thiéboudienne", detail: "Riz au poisson et légumes", dessert: "Orange", poisson: true },
    { plat: "Yassa poulet", detail: "Poulet aux oignons et citron, riz blanc", dessert: "Banane" },
    { plat: "Mafé de bœuf", detail: "Sauce arachide, riz blanc", dessert: "Thiakry", arachide: true },
    { plat: "Soupou kandia", detail: "Sauce gombo au poisson, riz blanc", dessert: "Mangue ou papaye", poisson: true },
    { plat: "Thiébou yapp", detail: "Riz à la viande et légumes", dessert: "Yaourt" },
  ],
  ml: [
    { plat: "Riz gras", detail: "Riz à la viande, tomate et légumes", dessert: "Banane" },
    { plat: "Tô, sauce gombo", detail: "Pâte de mil, sauce gombo au poisson fumé", dessert: "Orange", poisson: true },
    { plat: "Tigadèguèna", detail: "Riz, sauce arachide au poulet", dessert: "Dèguè", arachide: true },
    { plat: "Couscous de mil", detail: "Sauce feuilles et viande", dessert: "Mangue ou papaye" },
    { plat: "Poulet yassa", detail: "Poulet aux oignons, riz blanc", dessert: "Yaourt" },
  ],
};

export default async function Canteen() {
  const s = await requireRole("parent", "eleve", "direction");
  const offs = store().events.filter((e) => e.schoolId === s.schoolId && (e.kind === "vacances" || e.kind === "fete"));
  // la semaine de classe à venir
  let d = today();
  while (new Date(d + "T12:00:00Z").getUTCDay() !== 1 || offs.some((e) => e.start <= d && d <= e.end)) d = addDays(d, 1);
  const days = [0, 1, 2, 3, 4].map((i) => addDays(d, i));
  return (
    <AppShell school={s.school} role={s.role}>
      <h1 className="text-3xl font-bold">Menu de la cantine</h1>
      <p className="text-ink-soft">Semaine du {dayLong(days[0])} · repas servi à 12 h 15 · abonnement {fcfa(15000)} par mois, payable avec la scolarité.</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {MENUS[s.schoolId].map((m, i) => (
          <li key={i} className="card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{dayLong(days[i])}</p>
            <p className="mt-1 font-display text-lg font-semibold">{m.plat}</p>
            <p className="text-sm text-ink-soft">{m.detail}</p>
            <p className="mt-2 text-sm"><span className="text-muted">Dessert :</span> {m.dessert}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {m.arachide && <span className="chip bg-clay-soft text-clay">Contient de l'arachide</span>}
              {m.poisson && <span className="chip bg-sky-soft text-sky">Poisson</span>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-soft">Votre enfant a une allergie ? Signalez-la à l'infirmerie par la messagerie : un plat de remplacement lui sera servi.</p>
    </AppShell>
  );
}
