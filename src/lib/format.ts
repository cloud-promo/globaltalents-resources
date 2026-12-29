const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
export const fcfa = (n: number) => `${nf.format(Math.round(n)).replace(/\u202f|\u00a0/g, " ")} FCFA`;
export const num = (n: number) => nf.format(Math.round(n)).replace(/\u202f|\u00a0/g, " ");
export const note = (n: number | null | undefined, d = 2) => (n == null ? "–" : n.toFixed(d).replace(".", ","));
export const pct = (x: number) => `${Math.round(x * 100)} %`;
const df = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
const dfw = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const day = (iso: string) => df.format(new Date(iso.slice(0, 10) + "T12:00:00Z"));
export const dayLong = (iso: string) => dfw.format(new Date(iso.slice(0, 10) + "T12:00:00Z"));
export const time = (iso: string) => new Date(iso).toISOString().slice(11, 16).replace(":", " h ");
export function rankLabel(r: number, sex: "F" | "M") {
  if (!r) return "–";
  return r === 1 ? (sex === "F" ? "1re" : "1er") : `${r}e`;
}
