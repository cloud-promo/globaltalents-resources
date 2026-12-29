"use client";
export function PrintButton({ label = "Imprimer ou enregistrer en PDF" }: { label?: string }) {
  return <button onClick={() => window.print()} className="btn btn-ghost btn-sm">{label}</button>;
}
