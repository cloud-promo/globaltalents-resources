import "server-only";
import { classOf, fullName, store, student, studentsOf } from "./store";
import { teacherIdFor, STAFF_ROLES } from "./seed-life";
import type { Role, School } from "./types";

export function meKey(sc: School, role: Role) {
  switch (role) {
    case "parent": return `p:${sc.people.parent.studentId}`;
    case "eleve": return `e:${sc.people.eleve.studentId}`;
    case "enseignant": return `t:${teacherIdFor(sc.id, sc.teacherSubject, classOf(sc.teacherClasses[0]))}`;
    case "direction": return `s:${sc.id}-s-direction`;
    case "comptable": return `s:${sc.id}-s-compta`;
  }
}

const subjectName = (sid: string) => {
  for (const c of store().classes) {
    const s = c.subjects.find((x) => x.id === sid);
    if (s) return s.name;
  }
  return sid;
};

export function personLabel(key: string): { name: string; detail: string } {
  const [kind, id] = [key.slice(0, 1), key.slice(2)];
  const st = store();
  if (kind === "t") {
    const t = st.teachers.find((x) => x.id === id);
    return { name: t?.name ?? "Professeur", detail: t ? t.subjects.map(subjectName).join(", ") : "" };
  }
  if (kind === "s") {
    const s = st.staff.find((x) => x.id === id);
    return { name: s?.name ?? "Personnel", detail: s ? STAFF_ROLES[s.role] : "" };
  }
  const pupil = student(id);
  if (!pupil) return { name: "Inconnu", detail: "" };
  if (kind === "p") return { name: pupil.parentName, detail: `parent de ${fullName(pupil)}, ${classOf(pupil.classId).name}` };
  return { name: fullName(pupil), detail: `élève de ${classOf(pupil.classId).name}` };
}

export type RecipientGroup = { title: string; people: { key: string; name: string; detail: string }[] };

export function recipients(sc: School, role: Role): RecipientGroup[] {
  const st = store();
  const staffGroup: RecipientGroup = {
    title: "Personnels",
    people: st.staff.filter((s) => s.schoolId === sc.id).map((s) => ({ key: `s:${s.id}`, name: s.name, detail: STAFF_ROLES[s.role] })),
  };
  const teachersOf = (classIds: string[]) =>
    st.teachers
      .filter((t) => t.schoolId === sc.id && t.classes.some((c) => classIds.includes(c)))
      .map((t) => ({ key: `t:${t.id}`, name: t.name, detail: t.subjects.map(subjectName).join(", ") }))
      .sort((a, b) => a.detail.localeCompare(b.detail, "fr"));
  const me = meKey(sc, role);
  if (role === "parent" || role === "eleve") {
    const pupil = student(sc.people[role].studentId!)!;
    return [{ title: `Professeurs de ${classOf(pupil.classId).name}`, people: teachersOf([pupil.classId]) }, staffGroup];
  }
  const classIds = role === "enseignant" ? sc.teacherClasses : st.classes.filter((c) => c.schoolId === sc.id).map((c) => c.id);
  const groups: RecipientGroup[] = [];
  if (role !== "enseignant") groups.push({ title: "Professeurs", people: teachersOf(classIds) });
  else groups.push({ title: "Collègues", people: teachersOf(classIds).filter((p) => p.key !== me) });
  groups.push({ ...staffGroup, people: staffGroup.people.filter((p) => p.key !== me) });
  for (const cid of classIds) {
    groups.push({
      title: `Parents de ${classOf(cid).name}`,
      people: studentsOf(cid).map((s) => ({ key: `p:${s.id}`, name: s.parentName, detail: `parent de ${s.firstName} ${s.lastName}` })),
    });
  }
  return groups;
}

export function threadsFor(schoolId: string, key: string) {
  return store()
    .threads.filter((t) => t.schoolId === schoolId && t.participants.includes(key))
    .sort((a, b) => b.messages[b.messages.length - 1].at.localeCompare(a.messages[a.messages.length - 1].at));
}

export function unreadCount(schoolId: string, key: string) {
  return threadsFor(schoolId, key).filter((t) => !t.readBy.includes(key)).length;
}

export function noticesFor(sc: School, role: Role) {
  const st = store();
  const classId = role === "parent" || role === "eleve" ? student(sc.people[role].studentId!)!.classId : null;
  return st.notices
    .filter((n) => n.schoolId === sc.id && (n.audience === "tous" || role === "direction" || role === "enseignant" || n.audience === classId))
    .sort((a, b) => b.at.localeCompare(a.at));
}
