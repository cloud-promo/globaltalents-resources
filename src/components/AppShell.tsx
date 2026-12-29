import Link from "next/link";
import { Logo } from "./Logo";
import { leaveDemo, resetDemo } from "@/app/actions";
import type { Role, School } from "@/lib/types";

const NAV: Record<Role, { href: string; label: string }[]> = {
  direction: [
    { href: "/direction", label: "Tableau de bord" },
    { href: "/direction/classes", label: "Classes et bulletins" },
    { href: "/direction/messages", label: "Messages aux parents" },
    { href: "/comptabilite", label: "Scolarité" },
  ],
  comptable: [
    { href: "/comptabilite", label: "Scolarité et impayés" },
    { href: "/comptabilite/journal", label: "Journal des paiements" },
  ],
  enseignant: [{ href: "/enseignant", label: "Mes classes" }],
  parent: [{ href: "/parent", label: "Mon enfant" }],
  eleve: [
    { href: "/eleve", label: "Mon espace" },
    { href: "/eleve/revision", label: "Révision du jour" },
  ],
};

export function AppShell({ school, role, children, wide = false }: { school: School; role: Role; children: React.ReactNode; wide?: boolean }) {
  const person = school.people[role];
  return (
    <div className="min-h-screen">
      <div className="no-print border-b border-ochre/30 bg-ochre-soft px-4 py-1.5 text-center text-xs text-ink-soft">
        Démonstration : données fictives, partagées entre les visiteurs.{" "}
        <form action={resetDemo} className="inline">
          <button className="font-semibold text-forest underline underline-offset-2">Réinitialiser la démo</button>
        </form>
      </div>
      <header className="no-print border-b border-line bg-paper">
        <div className={`mx-auto flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 ${wide ? "max-w-7xl" : "max-w-6xl"}`}>
          <Link href="/" aria-label="Accueil Kalanso"><Logo /></Link>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{school.name}</p>
            <p className="truncate text-xs text-muted">{school.city} · {school.country === "SN" ? "Sénégal" : "Mali"}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold">{person.name}</p>
              <p className="text-xs text-muted">{person.title}</p>
            </div>
            <form action={leaveDemo}>
              <button className="btn btn-ghost btn-sm">Changer de profil</button>
            </form>
          </div>
        </div>
        <nav className={`mx-auto flex gap-1 overflow-x-auto px-4 pb-2 ${wide ? "max-w-7xl" : "max-w-6xl"}`} aria-label="Navigation">
          {NAV[role].map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-forest-soft hover:text-forest">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className={`mx-auto px-4 py-6 ${wide ? "max-w-7xl" : "max-w-6xl"}`}>{children}</main>
    </div>
  );
}

export function Stat({ label, value, hint, tone = "plain" }: { label: string; value: string; hint?: string; tone?: "plain" | "good" | "warn" | "bad" }) {
  const color = tone === "good" ? "text-forest" : tone === "warn" ? "text-ochre" : tone === "bad" ? "text-clay" : "text-ink";
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${color}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export function Notice({ children, tone = "good" }: { children: React.ReactNode; tone?: "good" | "warn" }) {
  return (
    <p role="status" className={`rounded-xl border px-4 py-2.5 text-sm ${tone === "good" ? "border-forest/30 bg-forest-soft text-forest-strong" : "border-ochre/40 bg-ochre-soft text-ink"}`}>
      {children}
    </p>
  );
}

export function Bar({ value, max, tone = "forest" }: { value: number; max: number; tone?: "forest" | "ochre" | "clay" }) {
  const w = max > 0 ? Math.max(2, Math.min(100, (value / max) * 100)) : 0;
  const bg = tone === "forest" ? "bg-forest" : tone === "ochre" ? "bg-ochre" : "bg-clay";
  return (
    <div className="h-2.5 w-full rounded-full bg-sand">
      <div className={`h-2.5 rounded-full ${bg}`} style={{ width: `${w}%` }} />
    </div>
  );
}
