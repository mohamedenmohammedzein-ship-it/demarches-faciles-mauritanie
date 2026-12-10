import { domains, issues } from "./ai.mjs";

export const domainAr = {
  education: "التعليم", sante: "الصحة", "etat-civil": "الحالة المدنية",
  transport: "النقل", fiscalite: "الضرائب", emploi: "التوظيف", "protection-sociale": "الحماية الاجتماعية",
  municipal: "الخدمات البلدية", administration: "الإدارة", autre: "خدمات عامة أخرى",
};
export const issueAr = { access: "الدخول", documents: "المستندات", payment: "الدفع", delay: "التأخير", other: "أخرى" };
export const tr = (fr, ar) => document.documentElement.lang === "ar" ? ar : fr;
export const state = (id) => ({
  received: tr("Reçu", "تم الاستلام"), review: tr("En cours d’examen", "قيد المراجعة"), resolved: tr("Résolu", "تم الحل"),
})[id];

export async function api(path, data, token) {
  const response = await fetch("/api/" + path, {
    method: data === undefined ? "GET" : "POST",
    headers: { ...(data === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

export function options(select, labels, placeholder) {
  const value = select.value;
  select.replaceChildren(new Option(placeholder, ""), ...Object.entries(labels)
    .map(([key, label]) => new Option(label, key)));
  if (Object.hasOwn(labels, value)) select.value = value;
}

export function message(error) {
  return ({
    401: tr("Identifiants ou session invalides.", "بيانات الدخول أو الجلسة غير صالحة."),
    403: tr("Accès refusé.", "تم رفض الوصول."),
    404: tr("Introuvable.", "غير موجود."),
    422: tr("Vérifie les champs.", "تحقق من الحقول."),
    429: tr("Trop de requêtes. Réessaie dans une minute.", "طلبات كثيرة. حاول بعد دقيقة."),
  })[error.message] ?? tr("Service indisponible. Réessaie plus tard.", "الخدمة غير متاحة. حاول لاحقاً.");
}

const report = document.querySelector("#signalement");
if (report) {
  const fields = report.querySelector("fieldset");
  const status = report.lastElementChild;
  const suggestion = document.querySelector("#suggestion");
  const description = report.elements.description;
  const track = document.querySelector("#suivre");
  const button = document.querySelector("#langue");
  const translations = {
    'nav a[href="#demarches"]': "التبليغ", 'nav a[href="#priorites"]': "الإحصاءات",
    'nav a[href="#suivi"]': "المتابعة", 'nav a[href="/admin"]': "الإدارة",
    'nav a[href="#services"]': "الخدمات", 'nav a[href="#competences"]': "المهارات",
    'nav a[href="#contact"]': "اتصال", "#nom": "إجراءات سهلة موريتانيا",
    ".intro": "أبلغ عن العقبات في الخدمات الرقمية العامة لمساعدة الفرق على تحديد الأولويات.",
    '.hero a[href="#demarches"]': "أبلغ عن عقبة", '.hero a[href="#priorites"]': "شاهد العرض",
    "#titre-demarches": "أين واجهت صعوبة؟",
    "#demarches > div p:first-of-type": "اختر مجال الخدمة وصف الخطوة التي واجهت فيها صعوبة. تعرض الإحصاءات بيانات مجمعة فقط.",
    "#demarches > div p:last-of-type": "لمتابعة إجراءاتك الإدارية تواصل مع الجهة المعنية.",
    "#signalement h3": "الإبلاغ عن عقبة",
    "#conseil-signalement": "لا تكتب رقم هويتك أو كلمة المرور أو بيانات الاتصال.",
    'label[for="domaine"]': "مجال الخدمة", 'label[for="type-probleme"]': "فئة المشكلة",
    'label[for="difficulte"]': "مستوى الصعوبة", 'label[for="blocage"]': "صف العقبة",
    '#difficulte option[value="low"]': "منخفض", '#difficulte option[value="medium"]': "متوسط",
    '#difficulte option[value="high"]': "مرتفع", "#suggestion": "اقتراح تصنيف",
    "#anonyme": "بلاغ مجهول دون حساب أو بيانات اتصال.",
    '#signalement button[type="submit"]': "إرسال البلاغ",
    "#suivi h2": "متابعة البلاغ", 'label[for="reference"]': "الرمز الخاص",
    "#suivre button": "عرض الحالة", "#titre-priorites": "إحصاءات البلاغات",
    'label[for="filtre-domaine"]': "المجال", 'label[for="filtre-periode"]': "شهر مكتمل بالتوقيت العالمي",
    "#titre-domaines": "المجالات", "#titre-evolution": "التغير عبر الزمن", "#titre-recurrences": "الفئات المتكررة",
    "#simuler": "محاكاة عقبة في التعليم", '#priorites a[href="#demarches"]': "فتح النموذج",
    "#confidentialite h2": "الخصوصية",
    "#confidentialite p:first-of-type": "يطلع الأشخاص المخولون على وصف البلاغ. الإحصاءات العامة شهرية ومجمعة، وتعرض المجموعات التي تضم خمسة بلاغات على الأقل.",
    "#confidentialite p:last-of-type": "لا تذكر معلومات شخصية. احتفظ برمز المتابعة. لطلب حذف البلاغ استخدم نموذج الاتصال وأرسل الرمز عبر هذه القناة الخاصة.",
  };
  for (const selector of Object.keys(translations)) {
    const element = document.querySelector(selector);
    element.dataset.fr = element.textContent;
  }

  function renderLanguage() {
    for (const [selector, arabic] of Object.entries(translations)) {
      const element = document.querySelector(selector);
      element.textContent = tr(element.dataset.fr, arabic);
    }
    options(report.elements.domain, tr(domains, domainAr), tr("Choisis un domaine", "اختر المجال"));
    options(report.elements.issue, tr(issues, issueAr), tr("Choisis une catégorie", "اختر الفئة"));
    if (!report.elements.issue.value) report.elements.issue.value = "other";
    button.textContent = tr("العربية", "Français");
    button.lang = tr("ar", "fr");
  }

  button.addEventListener("click", () => {
    document.documentElement.lang = tr("ar", "fr");
    document.documentElement.dir = tr("ltr", "rtl");
    renderLanguage();
    if (fields.disabled && !report.dataset.ready) status.textContent = tr("Signalements indisponibles.", "الإبلاغ غير متاح.");
    document.dispatchEvent(new Event("language-change"));
  });
  renderLanguage();
  api("health").then(({ configured, phone }) => {
    fields.disabled = !configured;
    if (configured) {
      report.dataset.ready = "true";
      status.textContent = "";
    }
    if (phone) {
      const telephone = document.querySelector("#telephone-porteur");
      const whatsapp = document.querySelector("#whatsapp-porteur");
      telephone.href = "tel:+" + phone;
      whatsapp.href = "https://wa.me/" + phone;
      telephone.hidden = whatsapp.hidden = false;
    }
  }).catch(() => {});

  suggestion.addEventListener("click", async () => {
    if (!description.reportValidity()) return;
    const avis = document.querySelector("#avis-ia");
    const original = description.value;
    suggestion.disabled = true;
    avis.textContent = tr("Analyse en cours…", "جار التحليل…");
    try {
      const result = await api("classify", { description: original });
      if (description.value !== original) {
        avis.textContent = tr("Le texte a changé. Relance l’analyse.", "تغير النص. أعد التحليل.");
        return;
      }
      avis.textContent = result.domain || result.issue
        ? tr("Suggestion modifiable. Priorité indicative ", "اقتراح قابل للتعديل. الأولوية التقديرية ") +
          (result.priority === "high" ? tr("élevée.", "مرتفعة.") : tr("moyenne.", "متوسطة."))
        : tr("Aucune suggestion. Choisis les champs manuellement.", "لا يوجد اقتراح. اختر الحقول يدوياً.");
      if (result.domain && !report.elements.domain.value) report.elements.domain.value = result.domain;
      if (result.issue && report.elements.issue.value === "other") report.elements.issue.value = result.issue;
    } catch (error) {
      avis.textContent = message(error);
    } finally {
      suggestion.disabled = false;
    }
  });

  report.addEventListener("submit", async (event) => {
    event.preventDefault();
    const payload = { ...Object.fromEntries(new FormData(report)), anonymous: true };
    fields.disabled = true;
    status.textContent = tr("Envoi en cours…", "جار الإرسال…");
    try {
      const { reference } = await api("reports", payload);
      report.reset();
      report.elements.issue.value = "other";
      document.querySelector("#avis-ia").textContent = "";
      const code = document.createElement("bdi");
      code.textContent = reference;
      status.replaceChildren(tr("Signalement reçu. Garde ta référence privée ", "تم الاستلام. احتفظ بالرمز الخاص "), code);
    } catch (error) {
      status.textContent = message(error);
    } finally {
      fields.disabled = false;
    }
  });

  track.addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedback = track.querySelector('[role="status"]');
    feedback.textContent = tr("Recherche…", "جار البحث…");
    try {
      const result = await api("track", { reference: track.elements.reference.value.trim() });
      feedback.textContent = state(result.status);
    } catch (error) {
      feedback.textContent = message(error);
    }
  });
}
