"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { account, classOf, fullName, newId, resetStore, school, store, student, studentsOf, today } from "@/lib/store";
import { getSession, ROLE_HOME } from "@/lib/session";
import { fromAI, fromBank, hasBank, tagLabel, type Question } from "@/lib/quiz";
import type { Message, Role } from "@/lib/types";
import { fcfa } from "@/lib/format";

async function back(fallback: string) {
  const ref = (await headers()).get("referer");
  try {
    if (ref) return new URL(ref).pathname + new URL(ref).search;
  } catch {}
  return fallback;
}

export async function enterDemo(formData: FormData) {
  const schoolId = String(formData.get("school"));
  const role = String(formData.get("role")) as Role;
  if (!store().schools.some((s) => s.id === schoolId) || !(role in ROLE_HOME)) redirect("/");
  (await cookies()).set("kalanso", `${schoolId}:${role}`, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect(ROLE_HOME[role]);
}

export async function leaveDemo() {
  (await cookies()).delete("kalanso");
  redirect("/#demo");
}

export async function resetDemo() {
  resetStore();
  revalidatePath("/", "layout");
  redirect((await back("/")).split("?")[0] + "?reinitialise=1");
}

function pushMessage(m: Omit<Message, "id" | "at">) {
  store().messages.push({ ...m, id: newId("m"), at: new Date().toISOString() });
}

function nowSlot() {
  const h = new Date().getUTCHours();
  return h < 10 ? "08 h - 10 h" : h < 12 ? "10 h - 12 h" : h < 15 ? "15 h - 17 h" : "17 h - 18 h";
}

export async function saveAppeal(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "enseignant") redirect("/");
  const classId = String(formData.get("classId"));
  const c = classOf(classId);
  const slot = nowSlot();
  const t = today();
  const st = store();
  let alerted = 0;
  for (const pupil of studentsOf(classId)) {
    const state = String(formData.get(`s-${pupil.id}`) || "present");
    if (state === "present") continue;
    const kind = state === "retard" ? "retard" : "absence";
    st.absences.push({ id: newId("a"), studentId: pupil.id, date: t, slot, kind, justified: false });
    const national = pupil.parentLang !== "français";
    const elle = pupil.sex === "F" ? "elle" : "il";
    pushMessage({
      schoolId: c.schoolId,
      studentId: pupil.id,
      channel: national ? "Vocal" : "WhatsApp",
      lang: pupil.parentLang,
      to: pupil.parentName,
      text: national
        ? `Message vocal en ${pupil.parentLang} : « ${pupil.firstName} ${kind === "retard" ? `est arrivé${pupil.sex === "F" ? "e" : ""} en retard` : "est absent" + (pupil.sex === "F" ? "e" : "")} ce matin (${slot}). »`
        : `${pupil.firstName} ${kind === "retard" ? `est arrivé${pupil.sex === "F" ? "e" : ""} en retard` : `est absent${pupil.sex === "F" ? "e" : ""}`} aujourd'hui (${slot}). Si ${elle} est malade, vous pouvez justifier l'absence dans l'application.`,
    });
    alerted++;
  }
  st.appeals.push({ classId, date: t, slot });
  redirect(`/enseignant?appel=${classId}&alertes=${alerted}`);
}

export async function saveGrades(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "enseignant") redirect("/");
  const classId = String(formData.get("classId"));
  const label = String(formData.get("label") || "Devoir").slice(0, 40);
  const sc = s.school;
  const period = sc.currentPeriod;
  let n = 0;
  for (const pupil of studentsOf(classId)) {
    const raw = String(formData.get(`n-${pupil.id}`) ?? "").replace(",", ".").trim();
    if (!raw) continue;
    const v = Number(raw);
    if (!Number.isFinite(v) || v < 0 || v > 20) continue;
    store().grades.push({ studentId: pupil.id, subjectId: sc.teacherSubject, period, kind: "devoir", label, value: Math.round(v * 4) / 4 });
    n++;
  }
  redirect(`/enseignant?notes=${classId}&saisies=${n}`);
}

export async function addLesson(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "enseignant") redirect("/");
  const classId = String(formData.get("classId"));
  const chapter = String(formData.get("chapter") || "").trim().slice(0, 120);
  const summary = String(formData.get("summary") || "").trim().slice(0, 1200);
  const homework = String(formData.get("homework") || "").trim().slice(0, 400) || null;
  const date = String(formData.get("date") || today());
  if (!chapter || !summary) redirect(`/enseignant/cahier/${classId}?erreur=1`);
  store().lessons.push({ id: newId("l"), classId, subjectId: s.school.teacherSubject, teacher: s.school.people.enseignant.name, date, chapter, chapterKey: null, summary, homework });
  redirect(`/enseignant/cahier/${classId}?ajoute=1`);
}

export async function recordCash(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "comptable") redirect("/");
  const pupil = student(String(formData.get("studentId")));
  const amount = Math.round(Number(formData.get("amount")));
  if (!pupil || pupil.schoolId !== s.schoolId || !(amount > 0)) redirect("/comptabilite?erreur=1");
  const id = newId("p");
  store().payments.push({ id, studentId: pupil.id, date: today(), amount, method: "Espèces", reference: `CAI-${id.slice(-6).toUpperCase()}`, label: "Versement en caisse" });
  pushMessage({ schoolId: s.schoolId, studentId: pupil.id, channel: "WhatsApp", lang: "français", to: pupil.parentName, text: `Paiement reçu : ${fcfa(amount)} pour ${pupil.firstName}. Votre reçu est disponible dans l'application.` });
  redirect(`/recu/${id}`);
}

export async function sendReminders(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "comptable") redirect("/");
  const only = String(formData.get("studentId") || "");
  let n = 0;
  for (const pupil of store().students.filter((x) => x.schoolId === s.schoolId && (!only || x.id === only))) {
    const acc = account(pupil);
    if (acc.balance <= 0) continue;
    const national = pupil.parentLang !== "français";
    pushMessage({
      schoolId: s.schoolId,
      studentId: pupil.id,
      channel: national ? "Vocal" : "WhatsApp",
      lang: pupil.parentLang,
      to: pupil.parentName,
      text: `${national ? `Message vocal en ${pupil.parentLang} : « ` : ""}Bonjour, il reste ${fcfa(acc.balance)} à régler pour la scolarité de ${pupil.firstName}. Vous pouvez payer avec ${s.school.operators.slice(0, 2).join(" ou ")} en touchant le lien reçu.${national ? " »" : ""}`,
    });
    n++;
  }
  redirect(`/comptabilite?relances=${n}`);
}

export async function payOnline(formData: FormData) {
  const s = await getSession();
  if (!s || (s.role !== "parent" && s.role !== "eleve")) redirect("/");
  const pupil = student(String(formData.get("studentId")));
  const method = String(formData.get("method"));
  if (!pupil || pupil.id !== s.school.people.parent.studentId || !s.school.operators.includes(method)) redirect("/parent");
  const acc = account(pupil);
  const amount = acc.balance > 0 ? acc.balance : classOf(pupil.classId).monthlyFee;
  const id = newId("p");
  store().payments.push({ id, studentId: pupil.id, date: today(), amount, method, reference: `${method.slice(0, 2).toUpperCase()}-${Date.now().toString().slice(-8)}`, label: acc.balance > 0 ? "Règlement du solde" : `Mensualité ${acc.nextLabel?.toLowerCase() ?? ""}`.trim() });
  pushMessage({ schoolId: s.schoolId, studentId: pupil.id, channel: "WhatsApp", lang: "français", to: pupil.parentName, text: `Merci ! Paiement de ${fcfa(amount)} reçu par ${method} pour ${pupil.firstName}. Reçu n° ${id.slice(-6).toUpperCase()}.` });
  redirect(`/recu/${id}?nouveau=1`);
}

export type QuizPayload = { questions: Question[]; source: "ia" | "banque"; recycled: boolean; chapter: string; focusLabels: string[] };

export async function generateQuiz(lessonId: string, n: number, seen: string[], focus: string[]): Promise<QuizPayload | { error: string }> {
  const s = await getSession();
  if (!s || s.role !== "eleve") return { error: "Session expirée : revenez à l'accueil de la démo." };
  const lesson = store().lessons.find((l) => l.id === lessonId);
  if (!lesson) return { error: "Leçon introuvable." };
  const count = Math.max(5, Math.min(10, Math.round(n)));
  const level = classOf(lesson.classId).level;
  const ai = await fromAI(lesson.chapter, lesson.summary, level, count, focus.map(tagLabel), []);
  if (ai) return { questions: ai, source: "ia", recycled: false, chapter: lesson.chapter, focusLabels: focus.map(tagLabel) };
  if (!hasBank(lesson.chapterKey)) return { error: "Pour cette leçon, les questions sont créées par l'IA : elle sera active dès que la clé d'API sera ajoutée." };
  const b = fromBank(lesson.chapterKey!, count, seen, focus);
  return { ...b, source: "banque", chapter: lesson.chapter, focusLabels: focus.map(tagLabel) };
}

export async function saveQuizResult(lessonId: string, score: number, total: number, missedTags: string[]) {
  const s = await getSession();
  if (!s || s.role !== "eleve") return;
  const lesson = store().lessons.find((l) => l.id === lessonId);
  const sid = s.school.people.eleve.studentId!;
  store().quizResults.push({ id: newId("q"), studentId: sid, chapterKey: lesson?.chapterKey ?? lesson?.chapter ?? "", at: new Date().toISOString(), score, total, missedTags });
  // Le parent est prévenu sur WhatsApp quand la leçon est comprise
  if (lesson && total > 0 && score / total >= 0.8) {
    const pupil = student(sid)!;
    pushMessage({ schoolId: s.schoolId, studentId: sid, channel: "WhatsApp", lang: "français", to: pupil.parentName, text: `${pupil.firstName} a révisé « ${lesson.chapter} » : ${score}/${total}, leçon comprise. Bravo !` });
  }
}

export async function justifyAbsence(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "parent") redirect("/");
  const a = store().absences.find((x) => x.id === String(formData.get("absenceId")));
  if (a && a.studentId === s.school.people.parent.studentId) a.justified = true;
  redirect(String(formData.get("back")) === "/vie-scolaire" ? "/vie-scolaire?justifie=1" : "/parent?justifie=1");
}

export async function sendAnnouncement(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "direction") redirect("/");
  const text = String(formData.get("text") || "").trim().slice(0, 500);
  if (text) pushMessage({ schoolId: s.schoolId, studentId: null, channel: "WhatsApp", lang: "français", to: "Tous les parents", text });
  redirect("/direction/messages?envoye=1");
}

export async function studentName(id: string) {
  const p = student(id);
  return p ? fullName(p) : "";
}

export async function schoolName(id: string) {
  return school(id).name;
}

// ---------- Messagerie, informations et sondages ----------

export async function createThread(formData: FormData) {
  const s = await getSession();
  if (!s) redirect("/");
  const { meKey, recipients } = await import("@/lib/people");
  const me = meKey(s.school, s.role);
  const allowed = new Set(recipients(s.school, s.role).flatMap((g) => g.people.map((p) => p.key)));
  const to = formData.getAll("to").map(String).filter((k) => allowed.has(k));
  const subject = String(formData.get("subject") || "").trim().slice(0, 120);
  const text = String(formData.get("text") || "").trim().slice(0, 3000);
  if (!to.length || !subject || !text) redirect("/messagerie/nouvelle?erreur=1");
  const id = newId("th");
  store().threads.push({ id, schoolId: s.schoolId, subject, participants: [me, ...to], messages: [{ from: me, at: new Date().toISOString(), text }], readBy: [me] });
  notifyParents(s.schoolId, to, subject);
  redirect(`/messagerie?t=${id}&envoye=1`);
}

export async function replyThread(formData: FormData) {
  const s = await getSession();
  if (!s) redirect("/");
  const { meKey } = await import("@/lib/people");
  const me = meKey(s.school, s.role);
  const t = store().threads.find((x) => x.id === String(formData.get("threadId")));
  const text = String(formData.get("text") || "").trim().slice(0, 3000);
  if (!t || !t.participants.includes(me) || !text) redirect("/messagerie");
  t.messages.push({ from: me, at: new Date().toISOString(), text });
  t.readBy = [me];
  notifyParents(s.schoolId, t.participants.filter((p) => p !== me), t.subject);
  redirect(`/messagerie?t=${t.id}`);
}

function notifyParents(schoolId: string, keys: string[], subject: string) {
  for (const k of keys) {
    if (!k.startsWith("p:")) continue;
    const pupil = student(k.slice(2));
    if (pupil) pushMessage({ schoolId, studentId: pupil.id, channel: "WhatsApp", lang: "français", to: pupil.parentName, text: `Nouveau message de l'école : « ${subject} ». Ouvrez l'application pour le lire et répondre.` });
  }
}

export async function ackNotice(formData: FormData) {
  const s = await getSession();
  if (!s) redirect("/");
  const { meKey } = await import("@/lib/people");
  const n = store().notices.find((x) => x.id === String(formData.get("noticeId")) && x.schoolId === s.schoolId);
  const me = meKey(s.school, s.role);
  if (n && !n.readBy.includes(me)) n.readBy.push(me);
  redirect("/informations");
}

export async function votePoll(formData: FormData) {
  const s = await getSession();
  if (!s) redirect("/");
  const { meKey } = await import("@/lib/people");
  const n = store().notices.find((x) => x.id === String(formData.get("noticeId")) && x.schoolId === s.schoolId);
  const choice = String(formData.get("choice"));
  const me = meKey(s.school, s.role);
  const voted = store().notices.some((x) => x.id === n?.id && x.readBy.includes(`vote:${me}`));
  if (n?.poll && n.poll.options.includes(choice) && !voted) {
    n.poll.votes[choice] = (n.poll.votes[choice] ?? 0) + 1;
    n.readBy.push(`vote:${me}`, me);
  }
  redirect("/informations?vote=1");
}

export async function createNotice(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "direction") redirect("/");
  const title = String(formData.get("title") || "").trim().slice(0, 120);
  const body = String(formData.get("body") || "").trim().slice(0, 2000);
  const audience = String(formData.get("audience") || "tous");
  const question = String(formData.get("question") || "").trim().slice(0, 200);
  const options = String(formData.get("options") || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 6);
  if (!title || !body) redirect("/informations?erreur=1");
  store().notices.push({
    id: newId("n"), schoolId: s.schoolId, at: new Date().toISOString(), author: s.school.people.direction.name, title, body, audience,
    poll: question && options.length >= 2 ? { question, options, votes: Object.fromEntries(options.map((o) => [o, 0])) } : null, readBy: [],
  });
  pushMessage({ schoolId: s.schoolId, studentId: null, channel: "WhatsApp", lang: "français", to: "Tous les parents", text: `Nouvelle information de l'école : « ${title} ». Ouvrez l'application pour la lire${question ? " et répondre au sondage" : ""}.` });
  redirect("/informations?publie=1");
}

// ---------- Plusieurs enfants, rendez-vous, orientation, travail fait ----------

export async function setChild(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "parent") redirect("/");
  const id = String(formData.get("child"));
  const base = school(s.schoolId);
  if (base.people.parent.children?.includes(id)) (await cookies()).set("kalanso_enfant", id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  redirect((await back("/parent")).split("?")[0]);
}

export async function saveMeetingWishes(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "parent") redirect("/");
  const sid = s.school.people.parent.studentId!;
  const pupil = student(sid)!;
  const allowed = new Set(store().teachers.filter((t) => t.classes.includes(pupil.classId)).map((t) => t.id));
  store().meetingWishes[sid] = formData.getAll("teacher").map(String).filter((t) => allowed.has(t)).slice(0, 6);
  redirect("/rendez-vous?planning=1");
}

export async function requestAppointment(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "parent") redirect("/");
  const sid = s.school.people.parent.studentId!;
  const withKey = String(formData.get("with"));
  const slot = String(formData.get("slot") || "").slice(0, 80);
  const reason = String(formData.get("reason") || "").trim().slice(0, 500);
  const { recipients } = await import("@/lib/people");
  const ok = recipients(s.school, "parent").some((g) => g.people.some((p) => p.key === withKey));
  if (!ok || !slot || !reason) redirect("/rendez-vous?erreur=1");
  store().appointments.push({ id: newId("rdv"), schoolId: s.schoolId, studentId: sid, withKey, slot, reason, status: "en_attente", createdAt: new Date().toISOString() });
  redirect("/rendez-vous?demande=1");
}

export async function answerAppointment(formData: FormData) {
  const s = await getSession();
  if (!s) redirect("/");
  const { meKey } = await import("@/lib/people");
  const me = meKey(s.school, s.role);
  const a = store().appointments.find((x) => x.id === String(formData.get("id")) && x.withKey === me);
  const answer = String(formData.get("answer"));
  if (a && (answer === "accepte" || answer === "refuse")) {
    a.status = answer;
    const pupil = student(a.studentId)!;
    pushMessage({ schoolId: s.schoolId, studentId: pupil.id, channel: "WhatsApp", lang: "français", to: pupil.parentName, text: answer === "accepte" ? `Rendez-vous confirmé : ${a.slot}, avec ${s.school.people[s.role].name}.` : `${s.school.people[s.role].name} ne peut pas vous recevoir ${a.slot}. Proposez un autre créneau dans l'application.` });
  }
  redirect("/rendez-vous");
}

export async function saveOrientation(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "parent") redirect("/");
  const sid = s.school.people.parent.studentId!;
  const wishes = [1, 2, 3].map((i) => String(formData.get(`v${i}`) || "")).filter(Boolean);
  store().orientation[sid] = { wishes: [...new Set(wishes)], savedAt: new Date().toISOString() };
  redirect("/orientation?enregistre=1");
}

export async function toggleHomework(formData: FormData) {
  const s = await getSession();
  if (!s || s.role !== "eleve") redirect("/");
  const key = `${s.school.people.eleve.studentId}|${String(formData.get("lessonId"))}`;
  const list = store().homeworkDone;
  const i = list.indexOf(key);
  if (i >= 0) list.splice(i, 1);
  else list.push(key);
  redirect((await back("/eleve")).split("?")[0]);
}
