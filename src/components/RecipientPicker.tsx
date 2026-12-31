"use client";
import { useState } from "react";

type Group = { title: string; people: { key: string; name: string; detail: string }[] };

// Liste des destinataires, comme dans PRONOTE : on coche un ou plusieurs noms, avec une recherche.
export function RecipientPicker({ groups, preselect }: { groups: Group[]; preselect: string[] }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>(preselect);
  const norm = (x: string) => x.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const toggle = (k: string) => setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
  return (
    <div className="card p-5">
      <p className="font-semibold">Destinataires {picked.length ? <span className="chip ml-1 bg-forest-soft text-forest">{picked.length} choisi{picked.length > 1 ? "s" : ""}</span> : null}</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} className="input mt-3" placeholder="Rechercher un nom ou une matière" aria-label="Rechercher un destinataire" />
      {picked.map((k) => <input key={k} type="hidden" name="to" value={k} />)}
      <div className="mt-3 max-h-[28rem] space-y-4 overflow-y-auto pr-1">
        {groups.map((g, gi) => {
          const people = g.people.filter((p) => !q || norm(p.name + " " + p.detail).includes(norm(q)));
          if (!people.length) return null;
          return (
            <fieldset key={g.title}>
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted">{g.title}</legend>
              <ul className="mt-1.5 space-y-1">
                {people.map((p) => (
                  <li key={p.key}>
                    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2 ${picked.includes(p.key) ? "border-forest bg-forest-soft" : "border-line hover:border-forest/40"}`}>
                      <input type="checkbox" checked={picked.includes(p.key)} onChange={() => toggle(p.key)} className="mt-1 accent-[#1d5a45]" />
                      <span><span className="font-semibold">{p.name}</span><span className="block text-sm text-ink-soft">{p.detail}</span></span>
                    </label>
                  </li>
                ))}
              </ul>
              {gi === 0 && <span className="sr-only">fin du groupe</span>}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
}
