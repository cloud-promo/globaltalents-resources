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
  const jar = await cookies();
  const raw = jar.get("kalanso")?.value;
  if (!raw) return null;
  const [schoolId, role] = raw.split(":") as [string, Role];
  if (!store().schools.some((s) => s.id === schoolId) || !(role in ROLE_HOME)) return null;
  let sc = school(schoolId);
  // Un parent peut avoir plusieurs enfants : l'enfant affiché est gardé dans un cookie, propre à chaque visiteur.
  if (role === "parent" && sc.people.parent.children?.length) {
    const wanted = jar.get("kalanso_enfant")?.value;
    const childId = wanted && sc.people.parent.children.includes(wanted) ? wanted : sc.people.parent.children[0];
    sc = { ...sc, people: { ...sc.people, parent: { ...sc.people.parent, studentId: childId } } };
  }
  return { schoolId, role, school: sc };
}

export async function requireRole(...roles: Role[]) {
  const s = await getSession();
  if (!s) redirect("/#demo");
  if (!roles.includes(s.role)) redirect(ROLE_HOME[s.role]);
  return s;
}
