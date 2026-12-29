import "server-only";

export type Question = { id: string; tag: string; q: string; options: string[]; answer: number; explain: string };

const T = (id: string, tag: string, q: string, options: string[], answer: number, explain: string): Question => ({ id, tag, q, options, answer, explain });

export const TAG_LABELS: Record<string, string> = {
  enonce: "Énoncé du théorème",
  calcul: "Calcul de longueurs",
  reciproque: "Réciproque",
  papillon: "Configuration en papillon",
  definition: "Définition",
  proprietes: "Propriétés",
  simplification: "Simplification",
  piege: "Erreurs fréquentes",
  resolution: "Résolution",
  produit: "Équations produit",
  probleme: "Mise en équation",
  cas: "Cas particuliers",
  temps: "Concordance des temps",
  reperes: "Indicateurs de temps et de lieu",
  formes: "Formes du discours",
  dates: "Dates",
  acteurs: "Acteurs",
  contexte: "Contexte",
};

const BANK: Record<string, Question[]> = {
  thales: [
    T("th1", "enonce", "Dans le triangle ABC, M est sur [AB], N sur [AC] et (MN) est parallèle à (BC). Quelle égalité est vraie ?", ["AM/AB = AN/AC = MN/BC", "AM/AB = AC/AN = MN/BC", "AM/AN = AB/BC", "AM × AB = AN × AC"], 0, "Le théorème de Thalès donne l'égalité des trois rapports : petit triangle sur grand triangle, côté par côté."),
    T("th2", "enonce", "Quelle condition faut-il vérifier avant d'appliquer le théorème de Thalès ?", ["Deux droites sont parallèles", "Le triangle est rectangle", "Deux côtés sont égaux", "Les angles sont tous aigus"], 0, "Thalès s'applique quand (MN) et (BC) sont parallèles. Le triangle rectangle, c'est pour Pythagore."),
    T("th3", "calcul", "AM = 3 cm, AB = 9 cm, AC = 12 cm et (MN) // (BC). Combien mesure AN ?", ["4 cm", "36 cm", "6 cm", "3 cm"], 0, "AM/AB = AN/AC, donc 3/9 = AN/12, d'où AN = 12 × 3 ÷ 9 = 4 cm."),
    T("th4", "calcul", "AM = 2 cm, AB = 5 cm, BC = 10 cm et (MN) // (BC). Combien mesure MN ?", ["4 cm", "25 cm", "5 cm", "2,5 cm"], 0, "AM/AB = MN/BC, donc 2/5 = MN/10, d'où MN = 10 × 2 ÷ 5 = 4 cm."),
    T("th5", "calcul", "AM = 4 cm, AN = 6 cm, AB = 10 cm et (MN) // (BC). Combien mesure AC ?", ["15 cm", "12 cm", "20 cm", "2,4 cm"], 0, "AM/AB = AN/AC, donc 4/10 = 6/AC, d'où AC = 6 × 10 ÷ 4 = 15 cm."),
    T("th6", "reciproque", "À quoi sert la réciproque du théorème de Thalès ?", ["Démontrer que deux droites sont parallèles", "Calculer une longueur", "Démontrer qu'un triangle est rectangle", "Calculer un angle"], 0, "La réciproque part de rapports égaux et conclut au parallélisme."),
    T("th7", "reciproque", "A, M, B sont alignés et A, N, C aussi, dans le même ordre, avec AM/AB = AN/AC. Que peut-on conclure ?", ["(MN) est parallèle à (BC)", "(MN) est perpendiculaire à (BC)", "MN = BC", "Le triangle ABC est rectangle"], 0, "C'est exactement la réciproque : rapports égaux et points dans le même ordre, donc (MN) // (BC)."),
    T("th8", "reciproque", "A, M, B et A, N, C sont alignés dans le même ordre. AM/AB = 3/5 et AN/AC = 4/7. Que conclure ?", ["(MN) et (BC) ne sont pas parallèles", "(MN) et (BC) sont parallèles", "On ne peut rien conclure", "MN = BC"], 0, "3/5 = 0,6 et 4/7 ≈ 0,57 : les rapports diffèrent. Si les droites étaient parallèles, ils seraient égaux. Elles ne le sont donc pas."),
    T("th9", "papillon", "Les droites (BM) et (CN) se coupent en A, et (BC) // (MN) : c'est la configuration en papillon. Quelle égalité est vraie ?", ["AM/AB = AN/AC = MN/BC", "AM + AB = AN + AC", "AM/AN = BC/MN", "AB/AM = AN/AC"], 0, "En papillon, l'égalité des rapports est la même que dans les triangles emboîtés."),
    T("th10", "papillon", "Configuration en papillon : AB = 4 cm, AM = 6 cm, BC = 5 cm, (BC) // (MN). Combien mesure MN ?", ["7,5 cm", "3,3 cm", "10 cm", "6 cm"], 0, "AM/AB = MN/BC, donc 6/4 = MN/5, d'où MN = 5 × 6 ÷ 4 = 7,5 cm."),
    T("th11", "calcul", "M est le milieu de [AB] et (MN) // (BC), avec N sur [AC]. Que peut-on dire de N ?", ["N est le milieu de [AC]", "N est confondu avec C", "MN = BC", "AN = AC"], 0, "AM/AB = 1/2, donc AN/AC = 1/2 : N est le milieu de [AC]. C'est aussi le théorème des milieux."),
    T("th12", "calcul", "AM = 1,5 cm, AB = 4,5 cm, BC = 6 cm et (MN) // (BC). Combien mesure MN ?", ["2 cm", "18 cm", "3 cm", "1,5 cm"], 0, "1,5/4,5 = 1/3, donc MN = 6 ÷ 3 = 2 cm."),
  ],
  racines: [
    T("ra1", "definition", "Combien vaut √49 ?", ["7", "24,5", "−7", "49"], 0, "√49 est le nombre positif dont le carré vaut 49 : c'est 7."),
    T("ra2", "proprietes", "Pour a et b positifs, quelle égalité est toujours vraie ?", ["√(a × b) = √a × √b", "√(a + b) = √a + √b", "√(a × b) = a × √b", "√a × √b = √(a + b)"], 0, "La racine d'un produit est le produit des racines. Ce n'est pas vrai pour une somme."),
    T("ra3", "simplification", "Quelle est l'écriture simplifiée de √50 ?", ["5√2", "25√2", "2√5", "10√5"], 0, "50 = 25 × 2, donc √50 = √25 × √2 = 5√2."),
    T("ra4", "simplification", "Quelle est l'écriture simplifiée de √12 ?", ["2√3", "3√2", "4√3", "6√2"], 0, "12 = 4 × 3, donc √12 = √4 × √3 = 2√3."),
    T("ra5", "definition", "Combien vaut (√7)² ?", ["7", "49", "√14", "14"], 0, "Pour a positif, (√a)² = a."),
    T("ra6", "definition", "Que vaut √(−9) ?", ["Elle n'existe pas dans les nombres réels", "−3", "3", "9"], 0, "Un carré n'est jamais négatif, donc un nombre négatif n'a pas de racine carrée réelle."),
    T("ra7", "piege", "Combien vaut √16 + √9 ?", ["7", "5", "25", "12"], 0, "√16 + √9 = 4 + 3 = 7. Attention : ce n'est pas √25."),
    T("ra8", "piege", "Combien vaut √(16 + 9) ?", ["5", "7", "25", "12"], 0, "On calcule d'abord sous la racine : √25 = 5. La racine d'une somme n'est pas la somme des racines."),
    T("ra9", "proprietes", "Combien vaut √18 × √2 ?", ["6", "36", "√20", "9"], 0, "√18 × √2 = √36 = 6."),
    T("ra10", "proprietes", "Combien vaut √(81/4) ?", ["9/2", "81/2", "9/4", "3/2"], 0, "La racine d'un quotient est le quotient des racines : √81 / √4 = 9/2."),
    T("ra11", "simplification", "Combien vaut 3√2 + 5√2 ?", ["8√2", "8√4", "15√2", "8"], 0, "On factorise comme avec une lettre : 3√2 + 5√2 = (3 + 5)√2 = 8√2."),
    T("ra12", "definition", "Combien vaut √0 ?", ["0", "1", "Elle n'existe pas", "−1"], 0, "0 × 0 = 0, donc √0 = 0."),
  ],
  equations: [
    T("eq1", "resolution", "Quelle est la solution de 3x + 6 = 0 ?", ["x = −2", "x = 2", "x = −18", "x = 3"], 0, "3x = −6, donc x = −6 ÷ 3 = −2."),
    T("eq2", "resolution", "Quelle est la solution de 2x − 5 = 7 ?", ["x = 6", "x = 1", "x = 12", "x = −6"], 0, "2x = 7 + 5 = 12, donc x = 6."),
    T("eq3", "produit", "Quelles sont les solutions de (x − 3)(x + 4) = 0 ?", ["3 et −4", "−3 et 4", "3 et 4", "12"], 0, "Un produit est nul si l'un des facteurs est nul : x − 3 = 0 ou x + 4 = 0."),
    T("eq4", "cas", "Quelle est la solution de 5x = 0 ?", ["x = 0", "x = 5", "x = −5", "Il n'y a pas de solution"], 0, "x = 0 ÷ 5 = 0."),
    T("eq5", "cas", "Combien de solutions a l'équation 4x + 1 = 4x + 3 ?", ["Aucune", "Une seule : x = 0", "Une seule : x = 2", "Une infinité"], 0, "En retirant 4x des deux côtés, on obtient 1 = 3, ce qui est faux : aucune valeur ne convient."),
    T("eq6", "probleme", "Trois cahiers et un stylo à 500 F coûtent 2 000 F. Combien coûte un cahier ?", ["500 F", "750 F", "1 500 F", "2 500 F"], 0, "3x + 500 = 2 000, donc 3x = 1 500 et x = 500 F."),
    T("eq7", "resolution", "Quelle est la solution de x/2 = 7 ?", ["x = 14", "x = 3,5", "x = 9", "x = 5"], 0, "On multiplie les deux membres par 2 : x = 14."),
    T("eq8", "resolution", "Quelle est la solution de 2(x + 3) = 10 ?", ["x = 2", "x = 3,5", "x = 7", "x = 4"], 0, "2x + 6 = 10, donc 2x = 4 et x = 2."),
    T("eq9", "resolution", "Quelle est la solution de −x + 4 = 1 ?", ["x = 3", "x = −3", "x = 5", "x = −5"], 0, "−x = 1 − 4 = −3, donc x = 3."),
    T("eq10", "probleme", "Moussa a 3 ans de plus que Awa. Ensemble, ils ont 31 ans. Quel âge a Awa ?", ["14 ans", "17 ans", "15,5 ans", "28 ans"], 0, "x + (x + 3) = 31, donc 2x = 28 et x = 14. Moussa a 17 ans."),
    T("eq11", "produit", "Quelles sont les solutions de (2x − 1)(x + 5) = 0 ?", ["1/2 et −5", "−1/2 et 5", "2 et −5", "1 et −5"], 0, "2x − 1 = 0 donne x = 1/2 ; x + 5 = 0 donne x = −5."),
  ],
  discours: [
    T("di1", "temps", "« Il dit : “Je viendrai demain.” » Quelle est la bonne transformation au discours indirect ?", ["Il dit qu'il viendra demain.", "Il dit qu'il viendrait le lendemain.", "Il dit : je viendrai demain.", "Il dit qu'il venait hier."], 0, "Le verbe introducteur est au présent : les temps et « demain » ne changent pas."),
    T("di2", "temps", "« Elle a dit : “Je suis fatiguée.” » Au discours indirect, on écrit :", ["Elle a dit qu'elle était fatiguée.", "Elle a dit qu'elle sera fatiguée.", "Elle a dit qu'elle serait fatiguée.", "Elle a dit qu'elle a été fatiguée."], 0, "Après un verbe introducteur au passé, le présent devient imparfait."),
    T("di3", "temps", "« Il a dit : “J'ai fini mon devoir.” » Au discours indirect, on écrit :", ["Il a dit qu'il avait fini son devoir.", "Il a dit qu'il a fini mon devoir.", "Il a dit qu'il finira son devoir.", "Il a dit qu'il finissait son devoir."], 0, "Le passé composé devient plus-que-parfait, et « mon » devient « son »."),
    T("di4", "formes", "« Il m'a demandé : “Viendras-tu ?” » Au discours indirect, on écrit :", ["Il m'a demandé si je viendrais.", "Il m'a demandé s'il viendra.", "Il m'a demandé si tu viendras.", "Il m'a demandé viendras-tu."], 0, "Une question fermée est introduite par « si ». Le futur devient conditionnel, et « tu » devient « je »."),
    T("di5", "reperes", "Avec un verbe introducteur au passé, que devient « demain » ?", ["le lendemain", "hier", "la veille", "aujourd'hui"], 0, "Les repères de temps se décalent : demain devient le lendemain."),
    T("di6", "reperes", "Avec un verbe introducteur au passé, que devient « hier » ?", ["la veille", "le lendemain", "demain", "ce jour-là"], 0, "Hier devient la veille."),
    T("di7", "reperes", "Au discours indirect, « ici » devient en général :", ["là", "maintenant", "ce jour-là", "ailleurs"], 0, "Les repères de lieu changent aussi : ici devient là."),
    T("di8", "formes", "À quoi reconnaît-on le discours direct ?", ["Aux deux-points et aux guillemets", "À la conjonction « que »", "À l'absence de ponctuation", "Au verbe toujours au conditionnel"], 0, "Le discours direct rapporte les paroles telles quelles, entre guillemets, après deux-points."),
    T("di9", "formes", "Qu'est-ce que le discours indirect libre ?", ["Des paroles rapportées sans verbe introducteur ni « que », avec les temps et pronoms du récit", "Des paroles entre guillemets", "Des paroles introduites par « que »", "Des paroles à l'impératif"], 0, "Il mêle la voix du personnage au récit, sans subordination."),
    T("di10", "formes", "« Le professeur a ordonné : “Taisez-vous !” » Au discours indirect, on écrit :", ["Le professeur a ordonné de se taire.", "Le professeur a ordonné : taisez-vous.", "Le professeur a ordonné si nous nous taisions.", "Le professeur a ordonné qu'il se taisait."], 0, "L'impératif devient en général un infinitif introduit par « de »."),
    T("di11", "temps", "« Elle a dit : “Je partirai.” » Au discours indirect, on écrit :", ["Elle a dit qu'elle partirait.", "Elle a dit qu'elle partira.", "Elle a dit qu'elle partait.", "Elle a dit qu'elle était partie."], 0, "Après un verbe introducteur au passé, le futur devient conditionnel présent."),
  ],
  independances: [
    T("in1", "dates", "Quel pays d'Afrique occidentale française devient indépendant le premier ?", ["La Guinée", "Le Sénégal", "Le Mali", "La Côte d'Ivoire"], 0, "La Guinée est indépendante dès le 2 octobre 1958, deux ans avant les autres."),
    T("in2", "dates", "À quelle date la Guinée proclame-t-elle son indépendance ?", ["2 octobre 1958", "28 septembre 1958", "20 juin 1960", "4 avril 1960"], 0, "Le 28 septembre 1958 est la date du référendum ; l'indépendance est proclamée le 2 octobre 1958."),
    T("in3", "contexte", "Pourquoi la Guinée devient-elle indépendante dès 1958 ?", ["Elle vote « non » au référendum du 28 septembre 1958 sur la Communauté", "Elle gagne une guerre contre la France", "Elle forme une fédération avec le Sénégal", "Elle est la colonie la plus riche"], 0, "En votant « non », la Guinée refuse la Communauté française et accède aussitôt à l'indépendance."),
    T("in4", "acteurs", "Quels territoires forment la Fédération du Mali ?", ["Le Sénégal et le Soudan français", "Le Sénégal et la Guinée", "Le Soudan français et le Niger", "Le Sénégal et la Mauritanie"], 0, "La Fédération du Mali réunit le Sénégal et le Soudan français, l'actuel Mali."),
    T("in5", "dates", "Quand la Fédération du Mali devient-elle indépendante ?", ["20 juin 1960", "4 avril 1960", "22 septembre 1960", "2 octobre 1958"], 0, "L'indépendance est proclamée le 20 juin 1960. Le 4 avril 1960 est la date des accords de transfert des compétences."),
    T("in6", "dates", "Quand le Sénégal se retire-t-il de la Fédération du Mali ?", ["En août 1960", "En juin 1960", "En octobre 1958", "En janvier 1961"], 0, "Le Sénégal proclame son retrait le 20 août 1960, et la Fédération éclate."),
    T("in7", "dates", "À quelle date l'indépendance de la République du Mali est-elle proclamée ?", ["22 septembre 1960", "20 août 1960", "20 juin 1960", "4 avril 1960"], 0, "Après l'éclatement de la Fédération, le Soudan français proclame la République du Mali le 22 septembre 1960."),
    T("in8", "acteurs", "Qui est le premier président de la République du Mali ?", ["Modibo Keïta", "Léopold Sédar Senghor", "Ahmed Sékou Touré", "Félix Houphouët-Boigny"], 0, "Modibo Keïta dirige le Mali de 1960 à 1968."),
    T("in9", "acteurs", "Qui est le premier président du Sénégal ?", ["Léopold Sédar Senghor", "Mamadou Dia", "Modibo Keïta", "Abdou Diouf"], 0, "Senghor est président de 1960 à 1980. Mamadou Dia est alors président du Conseil."),
    T("in10", "acteurs", "Qui dirige la Guinée à son indépendance ?", ["Ahmed Sékou Touré", "Modibo Keïta", "Félix Houphouët-Boigny", "Hamani Diori"], 0, "Ahmed Sékou Touré mène le « non » de 1958 et devient le premier président guinéen."),
    T("in11", "dates", "Quand la Côte d'Ivoire devient-elle indépendante ?", ["7 août 1960", "3 août 1960", "5 août 1960", "1er août 1960"], 0, "Le Dahomey est indépendant le 1er août, le Niger le 3, la Haute-Volta le 5 et la Côte d'Ivoire le 7 août 1960."),
    T("in12", "contexte", "Que commémore la fête nationale du Sénégal, le 4 avril ?", ["Les accords de transfert des compétences signés le 4 avril 1960", "La fin de la Fédération du Mali", "Le référendum de 1958", "La première élection présidentielle"], 0, "Ces accords ouvrent la voie à l'indépendance de la Fédération du Mali."),
  ],
};

export function hasBank(key: string | null) {
  return !!key && !!BANK[key];
}

function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function shuffleOptions(q: Question): Question {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

export function fromBank(key: string, n: number, seen: string[], focus: string[]): { questions: Question[]; recycled: boolean } {
  const all = BANK[key] ?? [];
  const fresh = all.filter((q) => !seen.includes(q.id));
  const pool = fresh.length >= n ? fresh : all;
  const ranked = shuffle(pool).sort((a, b) => Number(focus.includes(b.tag)) - Number(focus.includes(a.tag)));
  const pick = ranked.slice(0, n);
  return { questions: shuffle(pick).map(shuffleOptions), recycled: fresh.length < n };
}

export async function fromAI(chapter: string, summary: string, level: string, n: number, focus: string[], avoid: string[]): Promise<Question[] | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const prompt = `Tu es professeur en Afrique de l'Ouest francophone. Rédige ${n} questions à choix multiples, en français, pour un élève de ${level}, sur la leçon « ${chapter} ».
Résumé de la séance écrit par le professeur : ${summary}
${focus.length ? `Insiste sur ces notions mal comprises : ${focus.join(", ")}.` : ""}
${avoid.length ? `Ne reprends pas ces questions déjà posées : ${avoid.slice(0, 20).join(" | ")}` : ""}
Chaque question a 4 réponses, une seule juste, et une explication courte. Utilise des prénoms et des situations familières aux élèves (FCFA, marché, école). Vérifie chaque calcul.
Réponds uniquement en JSON : {"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"explain":"...","tag":"notion courte"}]}`;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.AI_MODEL || "claude-haiku-5-5", max_tokens: 4000, messages: [{ role: "user", content: prompt }] }),
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text: string = data?.content?.[0]?.text ?? "";
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const qs: Question[] = (json.questions ?? [])
      .filter((x: Question) => Array.isArray(x.options) && x.options.length === 4 && x.answer >= 0 && x.answer < 4)
      .slice(0, n)
      .map((x: Question, i: number) => ({ id: `ia-${Date.now()}-${i}`, tag: String(x.tag || "notion"), q: x.q, options: x.options, answer: x.answer, explain: x.explain }));
    return qs.length ? qs.map(shuffleOptions) : null;
  } catch {
    return null;
  }
}

export function tagLabel(t: string) {
  return TAG_LABELS[t] ?? t;
}
