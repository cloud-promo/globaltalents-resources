import { addSchoolLife } from "./seed-life";
import type { ClassRoom, Grade, Lesson, Message, Payment, School, Store, Student, Absence } from "./types";

// Générateur pseudo-aléatoire déterministe : la démo est la même à chaque réinitialisation.
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function isoDay(d: Date) {
  return d.toISOString().slice(0, 10);
}
export function addDays(iso: string, n: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
}
function schoolDay(iso: string, back: number) {
  // recule de `back` jours ouvrés (lundi à vendredi)
  let d = iso;
  let left = back;
  while (left > 0) {
    d = addDays(d, -1);
    const wd = new Date(d + "T12:00:00Z").getUTCDay();
    if (wd !== 0 && wd !== 6) left--;
  }
  return d;
}

const MONTHS = ["Octobre", "Novembre", "Décembre", "Janvier", "Février", "Mars", "Avril", "Mai", "Juin"];
const MONTH_DATES = ["2026-10-05", "2026-11-05", "2026-12-05", "2027-01-05", "2027-02-05", "2027-03-05", "2027-04-05", "2027-05-05", "2027-06-05"];

const NAMES = {
  SN: {
    F: ["Awa", "Fatou", "Aminata", "Mariama", "Khadija", "Ndeye", "Aïssatou", "Coumba", "Seynabou", "Rokhaya", "Astou", "Dieynaba", "Bineta", "Yacine", "Maimouna"],
    M: ["Moussa", "Ibrahima", "Cheikh", "Ousmane", "Abdoulaye", "Mamadou", "Babacar", "Pape", "Alioune", "Modou", "Serigne", "Lamine", "Saliou", "Malick", "Assane"],
    last: ["Diop", "Ndiaye", "Fall", "Sow", "Ba", "Gueye", "Sarr", "Faye", "Diallo", "Mbaye", "Ndao", "Cissé", "Seck", "Thiam", "Kane", "Diouf", "Sy", "Niang"],
    langs: ["wolof", "wolof", "wolof", "pulaar", "sérère", "français"],
    phone: "+221 77",
  },
  ML: {
    F: ["Aminata", "Fatoumata", "Kadiatou", "Mariam", "Assitan", "Djeneba", "Hawa", "Oumou", "Rokia", "Nana", "Salimata", "Bintou", "Awa", "Korotoumou", "Mah"],
    M: ["Mamadou", "Oumar", "Boubacar", "Seydou", "Bakary", "Moussa", "Adama", "Souleymane", "Ibrahim", "Modibo", "Sékou", "Lassana", "Drissa", "Yacouba", "Cheick"],
    last: ["Traoré", "Coulibaly", "Diarra", "Keïta", "Konaté", "Sangaré", "Diallo", "Touré", "Cissé", "Dembélé", "Sidibé", "Maïga", "Kanté", "Doumbia", "Samaké", "Sissoko"],
    langs: ["bambara", "bambara", "bambara", "peul", "soninké", "français"],
    phone: "+223 76",
  },
};

function schools(): School[] {
  return [
    {
      id: "sn",
      country: "SN",
      name: "Groupe scolaire Les Baobabs",
      city: "Dakar, Parcelles Assainies",
      motto: "Travail, rigueur, réussite",
      periodLabel: "Semestre",
      periods: ["1er semestre", "2e semestre"],
      currentPeriod: 0,
      examNames: ["BFEM", "Baccalauréat"],
      operators: ["Wave", "Orange Money", "e-Wari"],
      nationalLang: "wolof",
      registrationFee: 30000,
      months: MONTHS,
      people: {
        direction: { name: "Mme Aïssatou Ba", title: "Directrice des études" },
        comptable: { name: "M. Pape Ndiaye", title: "Comptable" },
        enseignant: { name: "M. Ibrahima Sarr", title: "Professeur de mathématiques" },
        parent: { name: "Mme Ndeye Diop", title: "Parent d'élève", studentId: "sn-3e-0", children: ["sn-3e-0", "sn-6e-0"] },
        eleve: { name: "Awa Diop", title: "Élève de 3e B", studentId: "sn-3e-0" },
      },
      teacherSubject: "maths",
      teacherClasses: ["sn-3e", "sn-tle"],
    },
    {
      id: "ml",
      country: "ML",
      name: "Complexe scolaire Le Fleuve",
      city: "Bamako, Hamdallaye ACI",
      motto: "Un peuple, un but, une foi dans le savoir",
      periodLabel: "Trimestre",
      periods: ["1er trimestre", "2e trimestre", "3e trimestre"],
      currentPeriod: 1,
      examNames: ["DEF", "Baccalauréat"],
      operators: ["Orange Money", "Moov Money", "e-Wari"],
      nationalLang: "bambara",
      registrationFee: 25000,
      months: MONTHS,
      people: {
        direction: { name: "M. Modibo Keïta", title: "Promoteur et directeur" },
        comptable: { name: "Mme Hawa Traoré", title: "Comptable" },
        enseignant: { name: "M. Seydou Diarra", title: "Professeur de mathématiques" },
        parent: { name: "M. Bakary Coulibaly", title: "Parent d'élève", studentId: "ml-9e-0", children: ["ml-9e-0", "ml-7e-0"] },
        eleve: { name: "Fatoumata Coulibaly", title: "Élève de 9e A", studentId: "ml-9e-0" },
      },
      teacherSubject: "maths",
      teacherClasses: ["ml-9e", "ml-tle"],
    },
  ];
}

const S = (id: string, name: string, coef: number) => ({ id, name, coef });

function classes(): ClassRoom[] {
  const collegeSN = [S("fr", "Français", 3), S("maths", "Mathématiques", 3), S("ang", "Anglais", 2), S("hg", "Histoire-Géographie", 2), S("svt", "SVT", 2), S("pc", "Physique-Chimie", 2), S("ec", "Éducation civique", 1), S("eps", "EPS", 1)];
  const collegeML = [S("fr", "Français", 3), S("maths", "Mathématiques", 3), S("ang", "Anglais", 1), S("hg", "Histoire-Géographie", 2), S("svt", "Biologie", 2), S("pc", "Physique-Chimie", 2), S("ec", "Éducation civique et morale", 1), S("eps", "EPS", 1)];
  return [
    { id: "sn-6e", schoolId: "sn", name: "6e A", level: "6e", exam: null, subjects: collegeSN.filter((s) => s.id !== "pc"), monthlyFee: 20000 },
    { id: "sn-3e", schoolId: "sn", name: "3e B", level: "3e", exam: "BFEM", subjects: collegeSN, monthlyFee: 25000 },
    { id: "sn-tle", schoolId: "sn", name: "Terminale S2", level: "Terminale", exam: "Baccalauréat", monthlyFee: 35000,
      subjects: [S("maths", "Mathématiques", 5), S("pc", "Sciences physiques", 5), S("svt", "SVT", 5), S("fr", "Français", 3), S("philo", "Philosophie", 2), S("ang", "Anglais", 2), S("hg", "Histoire-Géographie", 2), S("eps", "EPS", 1)] },
    { id: "ml-7e", schoolId: "ml", name: "7e A", level: "7e", exam: null, subjects: collegeML.filter((s) => s.id !== "pc"), monthlyFee: 17500 },
    { id: "ml-9e", schoolId: "ml", name: "9e A", level: "9e", exam: "DEF", subjects: collegeML, monthlyFee: 20000 },
    { id: "ml-tle", schoolId: "ml", name: "Terminale TSE", level: "Terminale", exam: "Baccalauréat", monthlyFee: 30000,
      subjects: [S("maths", "Mathématiques", 5), S("pc", "Physique", 4), S("chim", "Chimie", 3), S("svt", "Biologie", 2), S("fr", "Français", 2), S("philo", "Philosophie", 2), S("ang", "Anglais", 2), S("eps", "EPS", 1)] },
  ];
}

function round05(x: number) {
  return Math.round(x * 2) / 2;
}

export function buildStore(): Store {
  const today = isoDay(new Date());
  const r = rng(20270105);
  const gauss = () => {
    let u = 0, v = 0;
    while (u === 0) u = r();
    while (v === 0) v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const sch = schools();
  const cls = classes();
  const students: Student[] = [];
  const grades: Grade[] = [];
  const absences: Absence[] = [];
  const payments: Payment[] = [];
  const lessons: Lesson[] = [];
  const messages: Message[] = [];

  for (const c of cls) {
    const school = sch.find((s) => s.id === c.schoolId)!;
    const N = NAMES[school.country];
    const used = new Set<string>();
    for (let i = 0; i < 24; i++) {
      const id = `${c.id.split("-")[0]}-${c.id.split("-")[1]}-${i}`;
      let first: string, last: string, sex: "F" | "M";
      if (i === 0 && (c.id === "sn-3e" || c.id === "ml-9e")) {
        sex = "F";
        first = c.id === "sn-3e" ? "Awa" : "Fatoumata";
        last = c.id === "sn-3e" ? "Diop" : "Coulibaly";
      } else if (i === 0 && (c.id === "sn-6e" || c.id === "ml-7e")) {
        sex = "M";
        first = c.id === "sn-6e" ? "Moussa" : "Oumar";
        last = c.id === "sn-6e" ? "Diop" : "Coulibaly";
      } else {
        do {
          sex = r() < 0.5 ? "F" : "M";
          first = N[sex][Math.floor(r() * N[sex].length)];
          last = N.last[Math.floor(r() * N.last.length)];
        } while (used.has(first + last));
      }
      used.add(first + last);
      const parentFirst = school.country === "SN" ? ["Ndeye", "Moussa", "Fatou", "Mamadou", "Khady", "Ousmane"][Math.floor(r() * 6)] : ["Bakary", "Mariam", "Oumar", "Hawa", "Seydou", "Aminata"][Math.floor(r() * 6)];
      const isDemo = i === 0 && (c.id === "sn-3e" || c.id === "ml-9e");
      const isSibling = i === 0 && (c.id === "sn-6e" || c.id === "ml-7e");
      const parentName = isDemo || isSibling ? (school.country === "SN" ? "Ndeye Diop" : "Bakary Coulibaly") : `${parentFirst} ${last}`;
      students.push({
        id,
        schoolId: c.schoolId,
        classId: c.id,
        firstName: first,
        lastName: last,
        sex,
        parentName,
        parentPhone: `${N.phone} ${String(100 + Math.floor(r() * 899))} ${String(10 + Math.floor(r() * 89))} ${String(10 + Math.floor(r() * 89))}`,
        parentLang: isDemo || isSibling ? school.nationalLang : N.langs[Math.floor(r() * N.langs.length)],
        ability: isDemo ? 12.6 : isSibling ? 14.2 : Math.max(5, Math.min(17.5, 11 + gauss() * 2.8)),
      });
    }
  }

  // Notes : périodes terminées complètes, période en cours partielle (sauf au Sénégal où le 1er semestre est presque fini).
  for (const st of students) {
    const school = sch.find((s) => s.id === st.schoolId)!;
    const c = cls.find((x) => x.id === st.classId)!;
    for (let p = 0; p <= school.currentPeriod; p++) {
      const closedOrSN = p < school.currentPeriod || school.country === "SN";
      for (const sub of c.subjects) {
        const bias = (sub.id === "maths" || sub.id === "pc" ? -0.8 : sub.id === "eps" ? 2 : 0) + gauss() * 1.2;
        const mk = (label: string, kind: "devoir" | "composition") => {
          const missing = r() < 0.02;
          const v = missing ? null : Math.max(0, Math.min(20, round05(st.ability + bias + gauss() * 2.1)));
          grades.push({ studentId: st.id, subjectId: sub.id, period: p, kind, label, value: v });
        };
        mk("Devoir 1", "devoir");
        if (closedOrSN) {
          mk("Devoir 2", "devoir");
          mk("Composition", "composition");
        }
      }
    }
  }

  // Absences et retards sur les 30 derniers jours ouvrés
  let aid = 0;
  for (const st of students) {
    const prone = r() < 0.15 ? 5 : r() < 0.5 ? 1.5 : 0.4;
    const n = Math.floor(prone * r() * 2.2);
    for (let k = 0; k < n; k++) {
      const date = schoolDay(today, 1 + Math.floor(r() * 30));
      absences.push({
        id: `a${aid++}`,
        studentId: st.id,
        date,
        slot: r() < 0.5 ? "08 h - 10 h" : "10 h - 12 h",
        kind: r() < 0.35 ? "retard" : "absence",
        justified: r() < 0.45,
      });
    }
  }

  // Scolarité : inscription + mensualités échues (le 5 de chaque mois)
  let pid = 0;
  const ops = (sc: School) => [...sc.operators, "Espèces"];
  for (const st of students) {
    const school = sch.find((s) => s.id === st.schoolId)!;
    const c = cls.find((x) => x.id === st.classId)!;
    const due = MONTH_DATES.filter((d) => d <= today).length;
    const behaviour = r();
    const isDemo = st.id === school.people.parent.studentId;
    let paidMonths = behaviour < 0.68 ? due : behaviour < 0.88 ? due - 1 : Math.max(0, due - 2 - Math.floor(r() * 2));
    if (isDemo) paidMonths = Math.max(0, due - 1);
    const method = () => ops(school)[Math.floor(r() * ops(school).length)];
    payments.push({ id: `p${pid++}`, studentId: st.id, date: "2026-10-0" + (1 + Math.floor(r() * 8)), amount: school.registrationFee, method: method(), reference: `INS-${1000 + pid}`, label: "Inscription 2026-2027" });
    for (let m = 0; m < paidMonths; m++) {
      const date = addDays(MONTH_DATES[m], -3 + Math.floor(r() * 12));
      payments.push({ id: `p${pid++}`, studentId: st.id, date: date > today ? today : date, amount: c.monthlyFee, method: method(), reference: `MEN-${1000 + pid}`, label: `Mensualité ${MONTHS[m].toLowerCase()}` });
    }
  }

  // Cahier de textes
  let lid = 0;
  const L = (classId: string, subjectId: string, teacher: string, date: string, chapter: string, chapterKey: string | null, summary: string, homework: string | null) =>
    lessons.push({ id: `l${lid++}`, classId, subjectId, teacher, date, chapter, chapterKey, summary, homework });
  for (const sc of sch) {
    const exam = sc.country === "SN" ? "sn-3e" : "ml-9e";
    const tle = sc.country === "SN" ? "sn-tle" : "ml-tle";
    const t = sc.people.enseignant.name;
    const tomorrow = addDays(today, 1);
    L(exam, "maths", t, schoolDay(today, 9), "Racines carrées", "racines", "Définition de la racine carrée d'un nombre positif, propriétés du produit et du quotient, simplification d'écritures comme √50 = 5√2.", "Exercices 12 à 15 page 48.");
    L(exam, "maths", t, today, "Théorème de Thalès", "thales", "Configuration de Thalès (triangles emboîtés et en papillon), égalité des rapports AM/AB = AN/AC = MN/BC, calcul de longueurs, réciproque pour démontrer que deux droites sont parallèles.", "Exercices 3, 4 et 7 page 112 ; apprendre l'énoncé du théorème et de sa réciproque.");
    L(exam, "maths", t, tomorrow, "Équations du premier degré", "equations", "Résolution d'équations ax + b = 0, équations produit, mise en équation de problèmes.", "Relire le cours sur le développement et la factorisation.");
    L(exam, "fr", sc.country === "SN" ? "Mme Coumba Faye" : "Mme Oumou Sangaré", schoolDay(today, 1), "Le discours rapporté", "discours", "Discours direct, indirect et indirect libre ; transformations : temps, pronoms, indicateurs de temps et de lieu.", "Transformer au discours indirect les phrases de l'exercice 2.");
    L(exam, "hg", sc.country === "SN" ? "M. Alioune Thiam" : "M. Lassana Touré", schoolDay(today, 2), "Les indépendances en Afrique de l'Ouest", "independances", "Le chemin vers les indépendances : la Guinée en 1958, la Fédération du Mali, les indépendances de 1960 et leurs dates.", "Apprendre les dates d'indépendance du tableau du cours.");
    L(tle, "maths", t, schoolDay(today, 1), "Suites numériques", null, "Suites arithmétiques et géométriques, raisonnement par récurrence, limites de suites.", "Exercices 21 à 24 page 67.");
    L(tle, "maths", t, today, "Limites et continuité", null, "Limites en l'infini, formes indéterminées, théorème des valeurs intermédiaires.", null);
  }

  // Messages déjà envoyés
  let mid = 0;
  for (const sc of sch) {
    const demo = students.find((s) => s.id === sc.people.parent.studentId)!;
    const sn = sc.country === "SN";
    messages.push(
      { id: `m${mid++}`, schoolId: sc.id, studentId: null, at: schoolDay(today, 6) + "T09:00:00Z", channel: "WhatsApp", lang: "français", to: "Tous les parents", text: sn ? "Les compositions du 1er semestre auront lieu du 12 au 16 janvier. Le calendrier est disponible dans l'application." : "Les compositions du 2e trimestre auront lieu du 9 au 13 mars. Le calendrier est disponible dans l'application." },
      { id: `m${mid++}`, schoolId: sc.id, studentId: demo.id, at: "2026-12-03T12:00:00Z", channel: "WhatsApp", lang: "français", to: demo.parentName, text: `Rappel : la mensualité de décembre (${sn ? "25 000" : "20 000"} FCFA) pour ${demo.firstName} est due le 5 décembre. Vous pouvez payer depuis l'application avec ${sc.operators.slice(0, 2).join(" ou ")}.` },
      { id: `m${mid++}`, schoolId: sc.id, studentId: demo.id, at: schoolDay(today, 4) + "T08:07:00Z", channel: "Vocal", lang: sc.nationalLang, to: demo.parentName, text: `Message vocal en ${sc.nationalLang} : « ${demo.firstName} est arrivée en retard ce matin (8 h 20). »` },
    );
  }

  const life = addSchoolLife(sch, cls, students, today, addDays);
  return {
    ...life,
    seededAt: new Date().toISOString(),
    schools: sch,
    classes: cls,
    students,
    grades,
    absences,
    payments,
    lessons,
    messages,
    quizResults: [],
    appointments: [],
    meetingWishes: {},
    orientation: {},
    homeworkDone: [],
    appeals: [],
  };
}

export const MONTH_DUE_DATES = MONTH_DATES;
