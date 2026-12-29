import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "./types";
import { school, store } from "./store";

export const ROLE_HOME: Record<Role, string> = {
  direction: "/direction",
  comptable: "/comptabilite",
  enseignant: "/enseignant",
  parent: "/parent",
  eleve: "/eleve",
};

export async function getSession() {
  const raw = (await cookies()).get("kalanso")?.value;
  if (!raw) return null;
  const [schoolId, role] = raw.split(":") as [string, Role];
  if (!store().schools.some((s) => s.id === schoolId) || !(role in ROLE_HOME)) return null;
  return { schoolId, role, school: school(schoolId) };
}

export async function requireRole(...roles: Role[]) {
  const s = await getSession();
  if (!s) redirect("/#demo");
  if (!roles.includes(s.role)) redirect(ROLE_HOME[s.role]);
  return s;
}
