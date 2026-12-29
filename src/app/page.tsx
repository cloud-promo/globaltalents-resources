import { Logo } from "@/components/Logo";
import { enterDemo } from "./actions";
import { store } from "@/lib/store";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

const ROLES: { role: Role; label: string; what: string }[] = [
  { role: "direction", label: "Direction", what: "Tableau de bord, élèves à suivre, bulletins" },
  { role: "comptable", label: "Comptable", what: "Impayés, relances, caisse, reçus" },
  { role: "enseignant", label: "Enseignant", what: "Appel, notes, cahier de textes" },
  { role: "parent", label: "Parent", what: "Notes, absences, paiement mobile" },
  { role: "eleve", label: "Élève", what: "Devoirs, notes, révision par quiz IA" },
];

const FEATURES = [
  ["Scolarité et paiement mobile", "Échéanciers, Wave, Orange Money, Moov et e-Wari, relances automatiques, reçus avec QR code."],
  ["Notes et bulletins aux règles de votre pays", "Devoirs et compositions, coefficients, rangs, mentions, semestres ou trimestres, bulletin vérifiable."],
  ["Appel en 30 secondes", "Sur le téléphone du professeur. Les parents des absents sont prévenus aussitôt, par écrit ou en message vocal."],
  ["Cahier de textes", "Les séances et les devoirs, visibles par les élèves et les parents, visés par la direction."],
  ["WhatsApp et messages vocaux", "Les parents reçoivent l'essentiel là où ils sont déjà, en français, en wolof ou en bambara."],
  ["Révision du jour", "L'élève choisit sa leçon, répond à 5 à 10 questions créées par l'IA et voit s'il a vraiment compris."],
];

export default function Home() {
  const schools = store().schools;
  return (
    <div>
      <section className="hero text-white">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-6">
          <div className="flex items-center justify-between">
            <Logo light />
            <a href="#demo" className="btn btn-accent btn-sm">Essayer la démo</a>
          </div>
          <div className="mt-12 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-ochre">Kalanso, « l'école » en bambara et en dioula</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Toute la vie de votre école, de la salle de classe au paiement de la scolarité.</h1>
            <p className="mt-4 text-lg text-white/85">
              Une seule application pour la direction, la comptabilité, les professeurs, les parents et les élèves. Pensée pour les écoles privées du Sénégal et du Mali : leurs examens, leurs règles de notation, le paiement mobile et WhatsApp.
            </p>
          </div>
        </div>
        <div className="weave-strip" />
      </section>

      <section id="demo" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-12">
        <h2 className="text-3xl font-bold">Essayez la démo</h2>
        <p className="mt-2 max-w-3xl text-ink-soft">
          Deux écoles fictives, l'une à Dakar, l'autre à Bamako, avec leurs classes, leurs notes et leurs paiements. Choisissez qui vous êtes : aucun mot de passe n'est demandé.
        </p>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {schools.map((sc) => (
            <div key={sc.id} className="card overflow-hidden">
              <div className="border-b border-line bg-forest-soft px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-forest">{sc.country === "SN" ? "Sénégal" : "Mali"} · {sc.periods.length} {sc.periodLabel.toLowerCase()}s · {sc.examNames.join(" et ")}</p>
                <p className="mt-1 font-display text-xl font-bold">{sc.name}</p>
                <p className="text-sm text-ink-soft">{sc.city} · paiement {sc.operators.join(", ")}</p>
              </div>
              <ul className="divide-y divide-line">
                {ROLES.map((r) => (
                  <li key={r.role}>
                    <form action={enterDemo} className="flex items-center gap-4 px-5 py-3">
                      <input type="hidden" name="school" value={sc.id} />
                      <input type="hidden" name="role" value={r.role} />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{r.label} <span className="font-normal text-muted">· {sc.people[r.role].name}</span></p>
                        <p className="text-sm text-ink-soft">{r.what}</p>
                      </div>
                      <button className="btn btn-primary btn-sm shrink-0">Entrer</button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-3xl font-bold">Ce que Kalanso fait pour votre école</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-line p-5">
                <p className="font-display text-lg font-semibold">{t}</p>
                <p className="mt-1 text-sm text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-forest-strong p-5 text-white">
              <p className="text-sm text-white/75">Formule Essentiel</p>
              <p className="font-display text-2xl font-bold">2 500 FCFA</p>
              <p className="text-sm text-white/75">par élève et par an</p>
            </div>
            <div className="rounded-2xl bg-forest p-5 text-white">
              <p className="text-sm text-white/75">Formule Complet</p>
              <p className="font-display text-2xl font-bold">4 000 FCFA</p>
              <p className="text-sm text-white/75">par élève et par an, avec IA et WhatsApp vocal</p>
            </div>
            <div className="rounded-2xl border border-line p-5">
              <p className="text-sm text-muted">Groupes scolaires</p>
              <p className="font-display text-2xl font-bold">Sur devis</p>
              <p className="text-sm text-ink-soft">plusieurs écoles, un tableau de bord consolidé</p>
            </div>
          </div>
        </div>
      </section>
      <footer className="px-4 py-8 text-center text-sm text-muted">Kalanso · prototype de démonstration · Sénégal et Mali</footer>
    </div>
  );
}
