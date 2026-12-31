export type Country = "SN" | "ML";
export type Role = "direction" | "comptable" | "enseignant" | "parent" | "eleve";

export type Subject = { id: string; name: string; coef: number };

export type ClassRoom = {
  id: string;
  schoolId: string;
  name: string;
  level: string;
  exam: string | null; // examen national préparé dans l'année
  subjects: Subject[];
  monthlyFee: number;
};

export type Student = {
  id: string;
  schoolId: string;
  classId: string;
  firstName: string;
  lastName: string;
  sex: "F" | "M";
  parentName: string;
  parentPhone: string;
  parentLang: string; // langue des messages vocaux
  ability: number; // sert uniquement à générer des notes crédibles
};

export type Grade = {
  studentId: string;
  subjectId: string;
  period: number; // index de période (0 = 1er semestre ou trimestre)
  kind: "devoir" | "composition";
  label: string;
  value: number | null; // sur 20 ; null = absent
};

export type Absence = {
  id: string;
  studentId: string;
  date: string; // AAAA-MM-JJ
  slot: string;
  kind: "absence" | "retard";
  justified: boolean;
};

export type Payment = {
  id: string;
  studentId: string;
  date: string;
  amount: number;
  method: string;
  reference: string;
  label: string;
};

export type Lesson = {
  id: string;
  classId: string;
  subjectId: string;
  teacher: string;
  date: string;
  chapter: string;
  chapterKey: string | null; // relie la séance à la banque de questions
  summary: string;
  homework: string | null;
};

export type Message = {
  id: string;
  schoolId: string;
  studentId: string | null;
  at: string; // ISO
  channel: "WhatsApp" | "SMS" | "Vocal";
  lang: string;
  to: string;
  text: string;
};

export type QuizResult = {
  id: string;
  studentId: string;
  chapterKey: string;
  at: string;
  score: number;
  total: number;
  missedTags: string[];
};

export type School = {
  id: string;
  country: Country;
  name: string;
  city: string;
  motto: string;
  periodLabel: "Semestre" | "Trimestre";
  periods: string[];
  currentPeriod: number;
  examNames: string[];
  operators: string[];
  nationalLang: string;
  registrationFee: number;
  months: string[]; // mois facturés, dans l'ordre
  people: Record<Role, { name: string; title: string; studentId?: string; children?: string[] }>;
  teacherSubject: string;
  teacherClasses: string[];
};

export type Store = {
  seededAt: string;
  schools: School[];
  classes: ClassRoom[];
  students: Student[];
  grades: Grade[];
  absences: Absence[];
  payments: Payment[];
  lessons: Lesson[];
  messages: Message[];
  quizResults: QuizResult[];
  appeals: { classId: string; date: string; slot: string }[];
  teachers: Teacher[];
  staff: Staff[];
  timetable: Slot[];
  events: SchoolEvent[];
  notices: Notice[];
  threads: Thread[];
  carnet: CarnetEntry[];
  appointments: Appointment[];
  meetingWishes: Record<string, string[]>; // élève -> professeurs que le parent souhaite rencontrer
  orientation: Record<string, { wishes: string[]; savedAt: string | null }>;
  homeworkDone: string[]; // "élève|séance"
};

export type Appointment = { id: string; schoolId: string; studentId: string; withKey: string; slot: string; reason: string; status: "en_attente" | "accepte" | "refuse"; createdAt: string };

// Personnes joignables par la messagerie. Clé : "t:<id>" pour un professeur, "s:<id>" pour un personnel,
// "p:<studentId>" pour le parent d'un élève, "e:<studentId>" pour l'élève.
export type Teacher = { id: string; schoolId: string; name: string; subjects: string[]; classes: string[] };
export type Staff = { id: string; schoolId: string; name: string; role: string };

export type Slot = { classId: string; day: number; start: string; end: string; subjectId: string; teacherId: string; room: string };

export type SchoolEvent = { id: string; schoolId: string; start: string; end: string; title: string; kind: "vacances" | "fete" | "examen" | "ecole" };

export type Notice = {
  id: string;
  schoolId: string;
  at: string;
  author: string;
  title: string;
  body: string;
  audience: "tous" | string; // "tous" ou un id de classe
  poll: { question: string; options: string[]; votes: Record<string, number> } | null;
  readBy: string[];
};

export type ThreadMessage = { from: string; at: string; text: string };
export type Thread = { id: string; schoolId: string; subject: string; participants: string[]; messages: ThreadMessage[]; readBy: string[] };

export type CarnetEntry = { id: string; studentId: string; date: string; author: string; kind: "encouragement" | "observation" | "oubli" | "punition"; text: string };
