import { domains, issues } from "./ai.mjs";
import { api, message, options, state } from "./app.js";

const login = document.querySelector("#connexion");
const panel = document.querySelector("#gestion");
const feedback = document.querySelector("#admin-status");
const filters = document.querySelector("#recherche");
const list = document.querySelector("#dossiers");
const previous = document.querySelector("#precedent");
const next = document.querySelector("#suivant");
const states = Object.fromEntries(["received", "review", "resolved"].map((id) => [id, state(id)]));
let token;
let page = 0;
let requestNumber = 0;

options(filters.elements.domain, domains, "Tous les domaines");
options(filters.elements.status, states, "Tous les statuts");

function signOut() {
  token = undefined;
  requestNumber += 1;
  list.replaceChildren();
  panel.hidden = true;
  login.hidden = false;
}

function handleError(error) {
  if (token && ["401", "403"].includes(error.message)) signOut();
  feedback.textContent = message(error);
}

function card(row) {
  const article = document.createElement("article");
  const title = document.createElement("h3");
  title.textContent = domains[row.category] + " · " + issues[row.issue];
  const details = document.createElement("p");
  details.textContent = row.created_at.slice(0, 10) + " · Difficulté " +
    ({ low: "faible", medium: "moyenne", high: "élevée" })[row.difficulty];
  const description = document.createElement("p");
  description.dir = "auto";
  description.textContent = row.description;
  const label = document.createElement("label");
  label.textContent = "Statut ";
  const status = document.createElement("select");
  for (const [id, name] of Object.entries(states)) status.append(new Option(name, id));
  status.value = row.status;
  label.append(status);
  status.addEventListener("change", async () => {
    status.disabled = true;
    try {
      await api("admin/status", { id: row.id, status: status.value }, token);
      await load();
      feedback.textContent = "Statut mis à jour.";
    } catch (error) {
      status.value = row.status;
      handleError(error);
    } finally {
      status.disabled = false;
    }
  });
  const similar = document.createElement("button");
  similar.type = "button";
  similar.textContent = "Chercher des signalements similaires";
  const result = document.createElement("p");
  result.setAttribute("role", "status");
  similar.addEventListener("click", async () => {
    similar.disabled = true;
    result.textContent = "Recherche…";
    try {
      const rows = await api("admin/similar", { id: row.id }, token);
      result.textContent = rows.length ? rows.map(({ id, score }) => id + " (" + Math.round(score * 100) + " %)").join(", ")
        : "Aucun signalement suffisamment similaire.";
    } catch (error) {
      handleError(error);
      result.textContent = "";
    } finally {
      similar.disabled = false;
    }
  });
  article.append(title, details, description, label, similar, result);
  return article;
}

async function load() {
  const request = ++requestNumber;
  const query = new URLSearchParams(new FormData(filters));
  query.set("page", page);
  feedback.textContent = "Chargement…";
  try {
    const rows = await api("admin/reports?" + query, undefined, token);
    if (request !== requestNumber) return;
    list.replaceChildren(...rows.map(card));
    previous.disabled = page === 0;
    next.disabled = rows.length < 50 || page === 999;
    feedback.textContent = rows.length ? "" : "Aucun signalement dans cette page.";
  } catch (error) {
    if (request === requestNumber) handleError(error);
  }
}

login.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(login));
  login.querySelector("button").disabled = true;
  feedback.textContent = "Connexion…";
  try {
    ({ token } = await api("admin/login", payload));
    login.reset();
    login.hidden = true;
    panel.hidden = false;
    page = 0;
    await load();
  } catch (error) {
    handleError(error);
  } finally {
    login.querySelector("button").disabled = false;
  }
});
filters.addEventListener("submit", (event) => { event.preventDefault(); page = 0; load(); });
next.addEventListener("click", () => { page += 1; load(); });
previous.addEventListener("click", () => { page -= 1; load(); });
document.querySelector("#deconnexion").addEventListener("click", async () => {
  const previousToken = token;
  signOut();
  try {
    await api("admin/logout", {}, previousToken);
    feedback.textContent = "Session fermée.";
  } catch {
    feedback.textContent = "Accès fermé dans ce navigateur. Révocation distante indisponible.";
  }
});

document.querySelector("#export").addEventListener("click", async () => {
  try {
    const rows = await api("stats");
    const csv = ["mois,domaine,categorie,total"];
    for (const row of rows) csv.push([row.month, row.domain, row.issue, row.total].join(","));
    const url = URL.createObjectURL(new Blob([csv.join("\n") + "\n"], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "statistiques-agregees.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    handleError(error);
  }
});
