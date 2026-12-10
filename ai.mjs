export const domains = {
  education: "Éducation", sante: "Santé", "etat-civil": "État civil",
  transport: "Transport", fiscalite: "Fiscalité", emploi: "Emploi",
  "protection-sociale": "Protection sociale", municipal: "Services municipaux",
  administration: "Administration", autre: "Autres services publics",
};

export const issues = {
  access: "Accès au service", documents: "Justificatifs",
  payment: "Paiement", delay: "Délais", other: "Autre difficulté",
};

const domainExamples = {
  education: ["inscription scolaire universitaire étudiant bourse école", "التسجيل الجامعي الطالب شهادة المدرسة منحة"],
  sante: ["rendez-vous médical hôpital consultation dossier patient", "موعد طبي مستشفى كشف طبيب مريض"],
  "etat-civil": ["acte extrait naissance état civil identité mariage", "شهادة الميلاد الحالة المدنية الزواج بطاقة الهوية"],
  transport: ["renouveler permis conduire immatriculation véhicule", "تجديد رخصة القيادة تسجيل المركبة"],
  fiscalite: ["déclaration impôts taxe déclaration fiscale entreprise", "التصريح الضريبي ضرائب رسوم شركة"],
  emploi: ["candidature recrutement emploi concours travail", "التوظيف العمل طلب وظيفة مسابقة"],
  "protection-sociale": ["allocation pension retraite assurance sociale", "معاش التقاعد الضمان الاجتماعي التأمين"],
  municipal: ["mairie déchets voirie permis construire municipalité", "البلدية النفايات رخصة البناء النظافة"],
};

const issueExamples = {
  access: ["connexion portail inaccessible erreur mot de passe", "الدخول الصفحة خطأ كلمة المرور"],
  documents: ["joindre justificatif document fichier pièce formulaire", "إرفاق الوثيقة رفع الملف مستند استمارة"],
  payment: ["paiement refusé carte prélèvement reçu montant", "الدفع مرفوض بطاقة إيصال مبلغ"],
  delay: ["attente délai réponse dossier bloqué semaines", "انتظار تأخر الرد ملف أسابيع"],
};

function features(text) {
  const words = text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/[أإآ]/g, "ا").match(/\p{L}{2,}/gu) ?? [];
  return words.flatMap((word) => [
    "w:" + word,
    ...Array.from({ length: Math.max(0, word.length - 2) }, (_, i) => "g:" + word.slice(i, i + 3)),
  ]);
}

function vector(text, idf) {
  const terms = new Map();
  for (const term of features(text)) terms.set(term, (terms.get(term) ?? 0) + 1);
  for (const [term, count] of terms) terms.set(term, (1 + Math.log(count)) * idf(term));
  const norm = Math.hypot(...terms.values());
  for (const [term, weight] of terms) terms.set(term, weight / norm);
  return terms;
}

function cosine(left, right) {
  let score = 0;
  for (const [term, value] of left) score += value * (right.get(term) ?? 0);
  return score;
}

function train(examples) {
  const corpus = Object.entries(examples).flatMap(([label, texts]) => texts.map((text) => ({ label, text })));
  const counts = new Map();
  for (const { text } of corpus) {
    for (const term of new Set(features(text))) counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  const idf = (term) => Math.log((corpus.length + 1) / ((counts.get(term) ?? 0) + 1)) + 1;
  const vectors = corpus.map(({ label, text }) => ({ label, terms: vector(text, idf) }));
  return (text) => {
    const query = vector(text, (term) => counts.has(term) ? idf(term) : 1);
    const ranking = vectors.map(({ label, terms }) => ({ label, score: cosine(query, terms) }))
      .sort((a, b) => b.score - a.score);
    const best = ranking[0];
    const next = ranking.find(({ label }) => label !== best.label);
    return best.score >= 0.15 && best.score - (next?.score ?? 0) >= 0.03 ? best.label : null;
  };
}

const predictDomain = train(domainExamples);
const predictIssue = train(issueExamples);

export function classify(text) {
  const issue = predictIssue(text);
  return {
    domain: predictDomain(text),
    issue,
    priority: issue === "access" || issue === "payment" ? "high" : "medium",
  };
}

export function similar(text, reports) {
  const query = vector(text, () => 1);
  return reports.map(({ id, description }) => ({ id, score: cosine(query, vector(description, () => 1)) }))
    .filter(({ score }) => score >= 0.28)
    .sort((a, b) => b.score - a.score).slice(0, 5);
}
