import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import { makeServer } from "../server.mjs";

const origin = process.env.SUPABASE_URL;
const publishable = process.env.SUPABASE_PUBLISHABLE_KEY;
const service = process.env.SUPABASE_SERVICE_KEY;
assert.match(origin ?? "", /^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/);
assert.ok(publishable && service, "Configurer exclusivement les clés du Supabase local jetable.");

const keyHeaders = (key) => ({
  apikey: key, ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
  "Content-Type": "application/json",
});
const email = randomUUID() + "@example.test";
const password = randomBytes(24).toString("base64url");
const account = await fetch(origin + "/auth/v1/admin/users", {
  method: "POST", headers: keyHeaders(service),
  body: JSON.stringify({ email, password, email_confirm: true }),
});
assert.ok(account.ok, "Création de l’administrateur fictif refusée, HTTP " + account.status);
const { id } = await account.json();
assert.ok(id);
const server = makeServer({
  SUPABASE_URL: origin, SUPABASE_PUBLISHABLE_KEY: publishable,
  SUPABASE_SERVICE_KEY: service, ADMIN_USER_IDS: id,
}).listen(0, "127.0.0.1");
if (!server.listening) await once(server, "listening");
const root = "http://127.0.0.1:" + server.address().port;
const api = async (path, data, token, expected = 200) => {
  const response = await fetch(root + "/api/" + path, {
    method: data === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    ...(data === undefined ? {} : { body: JSON.stringify(data) }),
  });
  assert.equal(response.status, expected, path);
  return response.json();
};
try {
  const denied = await fetch(origin + "/rest/v1/service_reports?select=description", {
    headers: keyHeaders(publishable),
  });
  assert.ok([401, 403].includes(denied.status), "Lecture publique directe");
  const description = "DÉMONSTRATION FICTIVE — refus du justificatif formulaire " + randomUUID();
  const { reference } = await api("reports", {
    domain: "education", issue: "documents", difficulty: "high", anonymous: true, description,
  });
  assert.equal((await api("track", { reference })).status, "received");
  await api("contact", { name: "Compte fictif", email, message: "Fixture de validation locale." });
  await api("admin/reports", undefined, undefined, 401);
  const { token } = await api("admin/login", { email, password });
  const rows = await api("admin/reports?domain=education&difficulty=high", undefined, token);
  const found = rows.find((row) => row.description === description);
  assert.ok(found);
  await api("admin/status", { id: found.id, status: "review" }, token);
  assert.equal((await api("track", { reference })).status, "review");
  const stats = await api("stats");
  assert.ok(Array.isArray(stats));
  assert.ok(!JSON.stringify(stats).includes(description));
  await api("admin/logout", {}, token);
  console.log("PASS Supabase local : accès anonyme refusé, envoi, contact, suivi, Auth, classement, statut et déconnexion.");
} finally {
  server.close();
}
