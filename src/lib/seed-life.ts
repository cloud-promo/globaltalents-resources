import type { CarnetEntry, ClassRoom, Notice, School, SchoolEvent, Slot, Staff, Student, Teacher, Thread } from "./types";

const TEACHERS: Record<string, Record<string, string>> = {
  sn: { fr: "Mme Coumba Faye", maths: "M. Ibrahima Sarr", ang: "M. Malick Ndiaye", hg: "M. Alioune Thiam", svt: "Mme Rokhaya Sow", pc: "M. Assane Diouf", ec: "M. Alioune Thiam", eps: "M. Lamine Gueye", philo: "M. Babacar Seck", "maths-6e": "Mme Astou Mbaye" },
  ml: { fr: "Mme Oumou Sangaré", maths: "M. Seydou Diarra", ang: "M. Drissa Kanté", hg: "M. Lassana Touré", svt: "Mme Salimata Konaté", pc: "M. Yacouba Sissoko", chim: "M. Yacouba Sissoko", ec: "M. Lassana Touré", eps: "M. Adama Doumbia", philo: "M. Cheick Maïga", "maths-7e": "Mme Kadiatou Sidibé" },
};

const STAFF: Record<string, [string, string][]> = {
  sn: [["direction", "Mme Aïssatou Ba"], ["vie-scolaire", "M. Ousmane Kane"], ["compta", "M. Pape Ndiaye"], ["infirmerie", "Mme Mariama Sy"]],
  ml: [["direction", "M. Modibo Keïta"], ["vie-scolaire", "M. Souleymane Traoré"], ["compta", "Mme Hawa Traoré"], ["infirmerie", "Mme Nana Dembélé"]],
};
export const STAFF_ROLES: Record<string, string> = { direction: "Direction", "vie-scolaire": "Vie scolaire (surveillant général)", compta: "Comptabilité", infirmerie: "Infirmerie" };

// Les professeurs se partagent les matières ; seul le cours de maths de 6e / 7e a un autre professeur.
function teacherKey(schoolId: string, subjectId: string, c: ClassRoom) {
  if (subjectId === "maths" && (c.level === "6e" || c.level === "7e")) return `maths-${c.level}`;
  return subjectId;
}
export function teacherIdFor(schoolId: string, subjectId: string, c: ClassRoom) {
  const name = TEACHERS[schoolId][teacherKey(schoolId, subjectId, c)];
  return `${schoolId}-t-${name.replace(/[^A-Za-z]/g, "").toLowerCase()}`;
}

const SLOTS: { day: number; start: string; end: string }[] = [];
for (const day of [1, 2, 3, 4, 5, 6]) {
  SLOTS.push({ day, start: "08:00", end: "10:00" }, { day, start: "10:00", end: "12:00" });
  if (day !== 3 && day !== 6) SLOTS.push({ day, start: "15:00", end: "17:00" });
}

export function addSchoolLife(schools: School[], classes: ClassRoom[], students: Student[], today: string, addDays: (d: string, n: number) => string) {
  const teachers: Teacher[] = [];
  const staff: Staff[] = [];
  const timetable: Slot[] = [];
  for (const sc of schools) {
    for (const [role, name] of STAFF[sc.id]) staff.push({ id: `${sc.id}-s-${role}`, schoolId: sc.id, name, role });
    for (const c of classes.filter((x) => x.schoolId === sc.id)) {
      for (const sub of c.subjects) {
        const id = teacherIdFor(sc.id, sub.id, c);
        let t = teachers.find((x) => x.id === id);
        if (!t) {
          t = { id, schoolId: sc.id, name: TEACHERS[sc.id][teacherKey(sc.id, sub.id, c)], subjects: [], classes: [] };
          teachers.push(t);
        }
        if (!t.subjects.includes(sub.id)) t.subjects.push(sub.id);
        if (!t.classes.includes(c.id)) t.classes.push(c.id);
      }
    }
    // Emploi du temps : 16 créneaux de 2 h, répartis selon les coefficients, sans qu'un professeur soit dans deux classes à la fois
    const busy = new Set<string>();
    classes.filter((x) => x.schoolId === sc.id).forEach((c, ci) => {
      const sum = c.subjects.reduce((a, s) => a + s.coef, 0);
      let pool: string[] = [];
      for (const s of c.subjects) for (let k = 0; k < Math.max(1, Math.round((s.coef * SLOTS.length) / sum)); k++) pool.push(s.id);
      while (pool.length > SLOTS.length) pool.splice(pool.indexOf([...c.subjects].sort((a, b) => b.coef - a.coef)[0].id), 1);
      while (pool.length < SLOTS.length) pool.push(c.subjects[pool.length % c.subjects.length].id);
      // alterne les matières pour éviter deux fois la même dans la journée
      pool = pool.sort((a, b) => a.localeCompare(b));
      const order: string[] = [];
      const buckets = new Map<string, number>();
      pool.forEach((p) => buckets.set(p, (buckets.get(p) ?? 0) + 1));
      while (order.length < pool.length) for (const [k, v] of buckets) if (v > 0) { order.push(k); buckets.set(k, v - 1); }
      const rotated = order.slice(ci * 3).concat(order.slice(0, ci * 3));
      const left = [...rotated];
      for (const slot of SLOTS) {
        let pick = left.findIndex((sid) => !busy.has(`${teacherIdFor(sc.id, sid, c)}|${slot.day}|${slot.start}`));
        if (pick < 0) pick = 0;
        const sid = left.splice(pick, 1)[0];
        const tid = teacherIdFor(sc.id, sid, c);
        busy.add(`${tid}|${slot.day}|${slot.start}`);
        timetable.push({ classId: c.id, ...slot, subjectId: sid, teacherId: tid, room: sid === "eps" ? "Terrain" : sid === "pc" || sid === "chim" || sid === "svt" ? "Laboratoire" : `Salle ${ci + 4}` });
      }
    });
  }

  const ev = (schoolId: string, start: string, end: string, title: string, kind: SchoolEvent["kind"]): SchoolEvent => ({ id: `${schoolId}-${start}-${title.slice(0, 8)}`, schoolId, start, end, title, kind });
  const events: SchoolEvent[] = [
    ev("sn", "2026-10-05", "2026-10-05", "Rentrée des classes", "ecole"),
    ev("sn", "2026-12-21", "2027-01-03", "Vacances de Noël (reprise le 4 janvier)", "vacances"),
    ev("sn", "2027-01-12", "2027-01-16", "Compositions du 1er semestre", "examen"),
    ev("sn", "2027-01-23", "2027-01-23", "Réunion parents-professeurs", "ecole"),
    ev("sn", "2027-02-06", "2027-02-06", "Remise des bulletins du 1er semestre", "ecole"),
    ev("sn", "2027-03-10", "2027-03-10", "Korité (date selon la lune)", "fete"),
    ev("sn", "2027-04-04", "2027-04-04", "Fête de l'indépendance", "fete"),
    ev("sn", "2027-04-05", "2027-04-12", "Vacances de printemps", "vacances"),
    ev("sn", "2027-05-17", "2027-05-17", "Tabaski (date selon la lune)", "fete"),
    ev("sn", "2027-06-21", "2027-06-25", "Compositions du 2e semestre", "examen"),
    ev("sn", "2027-07-06", "2027-07-10", "BFEM (date fixée par le ministère)", "examen"),
    ev("ml", "2026-10-01", "2026-10-01", "Rentrée des classes", "ecole"),
    ev("ml", "2026-12-22", "2027-01-03", "Vacances de Noël (reprise le 4 janvier)", "vacances"),
    ev("ml", "2027-01-20", "2027-01-20", "Fête de l'armée", "fete"),
    ev("ml", "2027-01-30", "2027-01-30", "Rencontre parents-professeurs", "ecole"),
    ev("ml", "2027-03-09", "2027-03-13", "Compositions du 2e trimestre", "examen"),
    ev("ml", "2027-03-10", "2027-03-10", "Fin du Ramadan (date selon la lune)", "fete"),
    ev("ml", "2027-03-26", "2027-03-26", "Journée des martyrs", "fete"),
    ev("ml", "2027-03-27", "2027-04-05", "Congés de printemps", "vacances"),
    ev("ml", "2027-05-17", "2027-05-17", "Tabaski (date selon la lune)", "fete"),
    ev("ml", "2027-06-01", "2027-06-05", "Compositions du 3e trimestre", "examen"),
    ev("ml", "2027-06-14", "2027-06-18", "DEF (date fixée par le ministère)", "examen"),
  ];

  const n = (schoolId: string, back: number, author: string, title: string, body: string, audience: string, poll: Notice["poll"] = null): Notice => ({ id: `${schoolId}-n${back}`, schoolId, at: addDays(today, -back) + "T09:30:00Z", author, title, body, audience, poll, readBy: [] });
  const notices: Notice[] = [
    n("sn", 1, "Mme Aïssatou Ba", "Compositions du 1er semestre", "Les compositions auront lieu du 12 au 16 janvier. Les élèves doivent être en tenue et à l'heure ; tout retard de plus de 15 minutes empêche l'accès à la salle. Le calendrier détaillé par classe est dans l'agenda.", "tous"),
    n("sn", 3, "M. Alioune Thiam", "Sortie pédagogique au Musée des civilisations noires", "Les élèves de 3e B visiteront le musée le samedi 30 janvier, de 9 h à 12 h. Participation : 2 500 FCFA, à régler avec la scolarité.", "sn-3e", { question: "Votre enfant participera-t-il à la sortie ?", options: ["Oui", "Non", "Je ne sais pas encore"], votes: { Oui: 11, Non: 2, "Je ne sais pas encore": 3 } }),
    n("sn", 6, "Mme Aïssatou Ba", "Réunion parents-professeurs", "Les parents sont invités le samedi 23 janvier à partir de 9 h. Vous pouvez demander un rendez-vous avec un professeur depuis la messagerie.", "tous"),
    n("sn", 12, "M. Ousmane Kane", "Rappel : tenue scolaire", "Le port de la tenue de l'école est obligatoire tous les jours, y compris le samedi.", "tous"),
    n("ml", 1, "M. Modibo Keïta", "Reprise des cours le 4 janvier", "Les cours reprennent le lundi 4 janvier selon l'emploi du temps habituel. Bonne fin d'année à toutes les familles.", "tous"),
    n("ml", 4, "M. Lassana Touré", "Sortie au Musée national du Mali", "Les élèves de 9e A visiteront le Musée national le samedi 23 janvier, de 9 h à 12 h. Participation : 2 000 FCFA.", "ml-9e", { question: "Votre enfant participera-t-il à la sortie ?", options: ["Oui", "Non", "Je ne sais pas encore"], votes: { Oui: 9, Non: 3, "Je ne sais pas encore": 4 } }),
    n("ml", 7, "M. Modibo Keïta", "Coupures d'électricité : les cours sont maintenus", "En cas de coupure, les cours continuent. Les devoirs et le cahier de textes restent consultables dans l'application, même hors connexion.", "tous"),
    n("ml", 13, "M. Souleymane Traoré", "Justification des absences", "Toute absence doit être justifiée dans les 48 heures, directement depuis l'application ou par un mot dans le carnet.", "tous"),
  ];

  const threads: Thread[] = [];
  const carnet: CarnetEntry[] = [];
  for (const sc of schools) {
    const sid = sc.people.parent.studentId!;
    const pupil = students.find((s) => s.id === sid)!;
    const c = classes.find((x) => x.id === pupil.classId)!;
    const maths = `t:${teacherIdFor(sc.id, "maths", c)}`;
    const fr = `t:${teacherIdFor(sc.id, "fr", c)}`;
    const at = (back: number, h: string) => `${addDays(today, -back)}T${h}:00Z`;
    threads.push(
      { id: `${sc.id}-th1`, schoolId: sc.id, subject: "Exercices sur le théorème de Thalès", participants: [`p:${sid}`, maths], readBy: [`p:${sid}`, maths], messages: [
        { from: `p:${sid}`, at: at(2, "19:10"), text: `Bonsoir Monsieur, ${pupil.firstName} a du mal avec l'exercice 7 page 112. Pouvez-vous lui donner une piste ?` },
        { from: maths, at: at(1, "07:45"), text: `Bonsoir, merci pour votre message. Il faut d'abord repérer les deux droites parallèles, puis écrire l'égalité des rapports. Je le reprendrai en classe, et ${pupil.firstName} peut s'entraîner avec la Révision du jour.` },
      ] },
      { id: `${sc.id}-th2`, schoolId: sc.id, subject: "Reçu de la mensualité de novembre", participants: [`p:${sid}`, `s:${sc.id}-s-compta`], readBy: [`p:${sid}`], messages: [
        { from: `p:${sid}`, at: at(8, "10:02"), text: "Bonjour, je ne retrouve pas le reçu du paiement de novembre." },
        { from: `s:${sc.id}-s-compta`, at: at(7, "09:15"), text: "Bonjour, le reçu est dans l'application, rubrique Scolarité. Je vous l'ai aussi renvoyé sur WhatsApp." },
      ] },
      { id: `${sc.id}-th3`, schoolId: sc.id, subject: "Exposé sur le discours rapporté", participants: [`e:${sid}`, fr], readBy: [`e:${sid}`, fr], messages: [
        { from: `e:${sid}`, at: at(3, "17:30"), text: "Bonjour Madame, est-ce qu'on peut faire l'exposé à deux ?" },
        { from: fr, at: at(3, "20:05"), text: "Bonsoir, oui, en binôme, 10 minutes au maximum." },
      ] },
    );
    carnet.push(
      { id: `${sc.id}-c1`, studentId: sid, date: addDays(today, -10), author: TEACHERS[sc.id].maths, kind: "encouragement", text: "Très bonne participation en cours, continue ainsi." },
      { id: `${sc.id}-c2`, studentId: sid, date: addDays(today, -6), author: TEACHERS[sc.id].pc, kind: "oubli", text: "Oubli de la blouse pour les travaux pratiques." },
      { id: `${sc.id}-c3`, studentId: sid, date: addDays(today, -3), author: TEACHERS[sc.id].fr, kind: "observation", text: "Bavardages répétés pendant le cours ; à surveiller." },
    );
  }
  return { teachers, staff, timetable, events, notices, threads, carnet };
}
