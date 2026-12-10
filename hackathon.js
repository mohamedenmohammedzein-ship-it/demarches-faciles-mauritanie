import { domains, issues } from "./ai.mjs";
import { api, domainAr, issueAr, options, tr } from "./app.js";

const domain = document.querySelector("#filtre-domaine");
const period = document.querySelector("#filtre-periode");
const source = document.querySelector("#source-priorites");
const simulate = document.querySelector("#simuler");
const current = new Date();
const lastMonth = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 1, 1))
  .toISOString().slice(0, 10);
let rows = [];
let demo = false;

function chart(id, entries, label) {
  const maximum = Math.max(1, ...entries.map(([, total]) => total));
  document.querySelector(id).replaceChildren(...entries.map(([key, total]) => {
    const row = document.createElement("li");
    const text = document.createElement("div");
    text.className = "ranking-label";
    text.textContent = label(key) + " · " + total;
    const meter = document.createElement("meter");
    meter.max = maximum;
    meter.value = total;
    meter.setAttribute("aria-hidden", "true");
    row.append(text, meter);
    return row;
  }));
}

function group(data, key, chronological = false) {
  const counts = new Map();
  for (const row of data) counts.set(row[key], (counts.get(row[key]) ?? 0) + Number(row.total));
  return [...counts].sort(chronological ? ([a], [b]) => a.localeCompare(b) : ([, a], [, b]) => b - a);
}

function showChange(visible) {
  const values = new Map(visible.map(({ domain, issue, month, total }) =>
    [domain + ":" + issue + ":" + month, Number(total)]));
  const previousMonth = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - 2, 1))
    .toISOString().slice(0, 10);
  const increases = visible.filter(({ domain, issue, month, total }) => {
    if (month !== lastMonth) return false;
    const previous = values.get(domain + ":" + issue + ":" + previousMonth);
    return previous !== undefined && total >= previous * 1.5 && total - previous >= 5;
  });
  const signal = document.querySelector("#ecart");
  const labels = increases.map(({ domain, issue }) =>
    tr(domains, domainAr)[domain] + " · " + tr(issues, issueAr)[issue]);
  signal.textContent = labels.length
    ? tr("Hausses à examiner ", "زيادات تستدعي المراجعة ") + labels.join(", ")
    : "";
}

function render() {
  const visible = rows.filter((row) => (!domain.value || row.domain === domain.value) &&
    (!period.value || row.month === period.value));
  const total = visible.reduce((sum, row) => sum + Number(row.total), 0);
  document.querySelector("#total").textContent = total
    ? tr("Signalements dans les groupes affichés ", "البلاغات في المجموعات المعروضة ") + total
    : tr("Aucun groupe publiable pour ce filtre.", "لا توجد مجموعة قابلة للنشر لهذا المرشح.");
  chart("#classement", group(visible, "domain"), (id) => tr(domains, domainAr)[id]);
  chart("#recurrences", group(visible, "issue"), (id) => tr(issues, issueAr)[id]);
  chart("#evolution", group(visible, "month", true), (month) => month.slice(0, 7));
  showChange(visible);
}

function refresh() {
  const months = Object.fromEntries([...new Set(rows.map((row) => row.month))].sort().reverse()
    .map((month) => [month, month.slice(0, 7)]));
  options(domain, tr(domains, domainAr), tr("Tous les domaines", "كل المجالات"));
  options(period, months, tr("Tous les mois visibles", "جميع الأشهر المعروضة"));
  source.textContent = demo
    ? tr("Démonstration · données fictives", "عرض تجريبي · بيانات وهمية")
    : tr("Agrégats des mois clôturés. Seuil de cinq par groupe.", "بيانات مجمعة للأشهر المكتملة. الحد الأدنى خمسة لكل مجموعة.");
  render();
}

domain.addEventListener("change", render);
period.addEventListener("change", render);
document.addEventListener("language-change", refresh);
simulate.addEventListener("click", () => {
  rows.find((row) => row.domain === "education").total += 1;
  render();
});

source.textContent = tr("Chargement…", "جار التحميل…");
api("stats").then((result) => {
  rows = result;
  refresh();
}).catch(() => {
  demo = true;
  simulate.hidden = false;
  rows = [
    { month: lastMonth, domain: "education", issue: "documents", total: 6 },
    { month: lastMonth, domain: "administration", issue: "delay", total: 6 },
  ];
  refresh();
});
