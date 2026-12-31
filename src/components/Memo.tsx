"use client";
import { useEffect, useState } from "react";

// Pense-bête de l'élève, gardé dans son navigateur.
export function Memo() {
  const [text, setText] = useState("");
  useEffect(() => {
    try { setText(localStorage.getItem("kalanso-memo") ?? ""); } catch {}
  }, []);
  return (
    <div className="card bg-[#fff4c9] p-5">
      <label htmlFor="memo" className="font-semibold">Pense-bête</label>
      <textarea id="memo" value={text} onChange={(e) => { setText(e.target.value); try { localStorage.setItem("kalanso-memo", e.target.value); } catch {} }} className="mt-2 min-h-24 w-full resize-y rounded-xl border border-[#e8d58a] bg-white/60 p-2 text-sm outline-none" placeholder="Ex. Apporter la blouse jeudi" maxLength={1000} />
    </div>
  );
}
