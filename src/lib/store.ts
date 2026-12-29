import "server-only";
import { buildStore, isoDay, MONTH_DUE_DATES } from "./seed";
import type { ClassRoom, School, Store, Student } from "./types";

// Démo : toutes les données vivent en mémoire, partagées par les visiteurs, et repartent de zéro à chaque réinitialisation.
const g = globalThis as unknown as { __kalanso?: Store };

export function store(): Store {
  if (!g.__kalanso) g.__kalanso = buildStore();
  return g.__kalanso;
}
export function resetStore() {
  g.__kalanso = buildStore();
}
export function today() {
  return isoDay(new Date());
}
export function newId(prefix: string) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export const school = (id: string) => store().schools.find((s) => s.id === id)!;
export const classOf = (id: string) => store().classes.find((c) => c.id === id)!;
export const student = (id: string) => store().students.find((s) => s.id === id);
export const studentsOf = (classId: string) =>
  store().students.filter((s) => s.classId === classId).sort((a, b) => a.lastName.localeCompare(b.lastName, "fr") || a.firstName.localeCompare(b.firstName, "fr"));
export const classesOf = (schoolId: string) => store().classes.filter((c) => c.schoolId === schoolId);
export const fullName = (s: Student) => `${s.firstName} ${s.lastName}`;

// ---------- Notes et moyennes : règles paramétrées par pays ----------

export type SubjectAvg = { subjectId: string; name: string; coef: number; devoirs: number | null; composition: number | null; avg: number | null; classAvg: number | null; rank: number | null };

function mean(xs: number[]) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

export function ruleText(sc: School) {
  return sc.country === "SN"
    ? "Moyenne de la matière = (moyenne des devoirs + composition) ÷ 2"
    : "Moyenne de la matière = (moyenne de classe + 2 × composition) ÷ 3";
}

function subjectAverage(sc: School, devoirs: number | null, compo: number | null) {
  if (devoirs == null && compo == null) return null;
  if (compo == null) return devoirs;
  if (devoirs == null) return compo;
  return sc.country === "SN" ? (devoirs + compo) / 2 : (devoirs + 2 * compo) / 3;
}

export function studentSubjectAvgs(st: Student, period: number): SubjectAvg[] {
  const s = store();
  const sc = school(st.schoolId);
  const c = classOf(st.classId);
  return c.subjects.map((sub) => {
    const gs = s.grades.filter((x) => x.studentId === st.id && x.subjectId === sub.id && x.period === period);
    const dv = mean(gs.filter((x) => x.kind === "devoir" && x.value != null).map((x) => x.value as number));
    const cp = gs.find((x) => x.kind === "composition")?.value ?? null;
    return { subjectId: sub.id, name: sub.name, coef: sub.coef, devoirs: dv, composition: cp, avg: subjectAverage(sc, dv, cp), classAvg: null, rank: null };
  });
}

export function generalAverage(rows: SubjectAvg[]) {
  let n = 0, d = 0;
  for (const r of rows) if (r.avg != null) { n += r.avg * r.coef; d += r.coef; }
  return d ? n / d : null;
}

export type ClassResult = { student: Student; avg: number | null; rank: number; rows: SubjectAvg[] };

export function classResults(classId: string, period: number): ClassResult[] {
  const list = studentsOf(classId).map((st) => {
    const rows = studentSubjectAvgs(st, period);
    return { student: st, rows, avg: generalAverage(rows), rank: 0 };
  });
  const sorted = [...list].filter((x) => x.avg != null).sort((a, b) => (b.avg as number) - (a.avg as number));
  for (const x of list) x.rank = x.avg == null ? 0 : sorted.findIndex((y) => (y.avg as number) <= (x.avg as number) + 1e-9) + 1;
  // moyenne et rang par matière
  const c = classOf(classId);
  for (const sub of c.subjects) {
    const vals = list.map((x) => x.rows.find((r) => r.subjectId === sub.id)!).filter((r) => r.avg != null);
    const ca = mean(vals.map((r) => r.avg as number));
    const order = [...vals].sort((a, b) => (b.avg as number) - (a.avg as number));
    for (const r of vals) { r.classAvg = ca; r.rank = order.findIndex((y) => (y.avg as number) <= (r.avg as number) + 1e-9) + 1; }
  }
  return list;
}

export function periodsWithGrades(sc: School) {
  return sc.periods.map((label, i) => ({ label, i })).filter((p) => p.i <= sc.currentPeriod);
}
export function bulletinPeriod(sc: School) {
  // Au Sénégal, le 1er semestre est complet ; au Mali, le dernier trimestre clos.
  return sc.country === "SN" ? sc.currentPeriod : Math.max(0, sc.currentPeriod - 1);
}

export function mention(avg: number | null) {
  if (avg == null) return "";
  if (avg >= 16) return "Félicitations du conseil";
  if (avg >= 14) return "Encouragements";
  if (avg >= 12) return "Tableau d'honneur";
  if (avg < 8) return "Avertissement pour le travail";
  return "";
}
export function appreciation(avg: number | null) {
  if (avg == null) return "Non évalué";
  if (avg >= 16) return "Excellent travail";
  if (avg >= 14) return "Très bon travail";
  if (avg >= 12) return "Bon travail";
  if (avg >= 10) return "Assez bien, peut mieux faire";
  if (avg >= 8) return "Insuffisant, des efforts sont attendus";
  return "Travail très insuffisant";
}

// ---------- Scolarité ----------

export type Account = { due: number; paid: number; balance: number; monthsLate: number; nextLabel: string | null; nextAmount: number };

export function account(st: Student): Account {
  const s = store();
  const sc = school(st.schoolId);
  const c = classOf(st.classId);
  const t = today();
  const monthsDue = MONTH_DUE_DATES.filter((d) => d <= t).length;
  const due = sc.registrationFee + monthsDue * c.monthlyFee;
  const paid = s.payments.filter((p) => p.studentId === st.id).reduce((a, p) => a + p.amount, 0);
  const balance = Math.max(0, due - paid);
  const monthsLate = Math.ceil(balance / c.monthlyFee - 1e-9);
  const paidMonths = Math.max(0, Math.floor((paid - sc.registrationFee) / c.monthlyFee + 1e-9));
  const nextLabel = paidMonths < sc.months.length ? sc.months[paidMonths] : null;
  return { due, paid, balance, monthsLate, nextLabel, nextAmount: balance > 0 ? balance : c.monthlyFee };
}

export function absencesOf(studentId: string) {
  return store().absences.filter((a) => a.studentId === studentId).sort((a, b) => b.date.localeCompare(a.date));
}

// ---------- Suivi des élèves à risque ----------

export type Risk = { student: Student; reasons: string[]; action: string; score: number };

export function risks(schoolId: string): Risk[] {
  const sc = school(schoolId);
  const out: Risk[] = [];
  for (const c of classesOf(schoolId)) {
    const res = classResults(c.id, bulletinPeriod(sc));
    for (const r of res) {
      const reasons: string[] = [];
      let score = 0;
      if (r.avg != null && r.avg < 9) { reasons.push(`moyenne de ${r.avg.toFixed(2).replace(".", ",")}`); score += r.avg < 7.5 ? 2 : 1; }
      const abs = absencesOf(r.student.id).filter((a) => a.kind === "absence" && !a.justified).length;
      if (abs >= 3) { reasons.push(`${abs} absences non justifiées en un mois`); score += 2; }
      const acc = account(r.student);
      if (acc.monthsLate >= 2) { reasons.push(`${acc.monthsLate} mois de scolarité impayés`); score += 1; }
      if (abs >= 1 && abs < 3 && r.avg != null && r.avg < 9) { reasons.push(`${abs} absence${abs > 1 ? "s" : ""} non justifiée${abs > 1 ? "s" : ""}`); score += 1; }
      if (score >= 2) {
        const action = abs >= 3 && r.avg != null && r.avg < 9
          ? "Convoquer les parents : les absences pèsent sur les résultats"
          : abs >= 3 ? "Appeler les parents pour comprendre les absences"
          : acc.monthsLate >= 2 && r.avg != null && r.avg < 9 ? "Rencontrer la famille : difficultés scolaires et financières"
          : "Proposer un soutien dans les matières faibles";
        out.push({ student: r.student, reasons, action, score });
      }
    }
  }
  return out.sort((a, b) => b.score - a.score);
}

export function examForecast(c: ClassRoom, sc: School) {
  const res = classResults(c.id, bulletinPeriod(sc)).filter((r) => r.avg != null);
  const ok = res.filter((r) => (r.avg as number) >= 10).length;
  const near = res.filter((r) => (r.avg as number) >= 9 && (r.avg as number) < 10).length;
  return { total: res.length, ok, near, rate: res.length ? ok / res.length : 0 };
}
