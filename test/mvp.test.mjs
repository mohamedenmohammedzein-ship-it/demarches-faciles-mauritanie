import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { classify, similar } from "../ai.mjs";
import { makeServer } from "../server.mjs";

test("Classification FR, AR, abstention et similarité", () => {
  assert.equal(classify("Mon inscription scolaire ne prend pas mon justificatif PDF").domain, "education");
  assert.equal(classify("لا أستطيع تجديد رخصة القيادة من الصفحة").domain, "transport");
  assert.equal(classify("Le paiement de la taxe est refusé malgré une carte valide").issue, "payment");
  assert.equal(classify("xyzzy qqqqq fooooo").domain, null);
  assert.equal(similar("dépôt justificatif formulaire", [
    { id: "A", description: "dépôt du justificatif dans le formulaire" },
    { id: "B", description: "paiement carte refusé" },
  ])[0].id, "A");
});

test("Parcours HTTP avec double Supabase et vérification des frontières de sécurité", async (t) => {
  const rows = [];
  const id = "00000000-0000-0000-0000-000000000001";
  const user = { id, email_confirmed_at: "2026-01-01" };
  const good = "admin-session-token-abcdefghijkl";
  const upstream = async (target, opts) => {
    const url = new URL(target);
    const payload = opts.body && JSON.parse(opts.body);
    if (url.pathname === "/auth/v1/token") return Response.json({ user, access_token: good });
    if (url.pathname === "/auth/v1/user") {
      if (opts.headers.Authorization === "Bearer " + good) return Response.json(user);
      return Response.json({ ...user, id: "other" });
    }
    if (url.pathname === "/rest/v1/rpc/mvp_public_stats") {
      return Response.json([{ month: "2026-01-01", domain: "education", issue: "documents", total: 5, description: "privé" }]);
    }
    if (url.pathname === "/rest/v1/rpc/mvp_change_status") {
      assert.equal(payload.actor_id, id);
      rows[0].status = payload.next_status;
      return Response.json(true);
    }
    if (url.pathname === "/rest/v1/service_reports") {
      if (payload) {
        rows.push({ ...payload, id, status: "received", created_at: "2026-01-01" });
        return new Response(null, { status: 204 });
      }
      const hash = url.searchParams.get("reference_hash");
      return Response.json(hash ? rows.filter((row) => "eq." + row.reference_hash === hash) : rows);
    }
    throw new Error("Appel inattendu");
  };

  const server = makeServer({
    SUPABASE_URL: "https://test.invalid", SUPABASE_SERVICE_KEY: "server-test",
    SUPABASE_PUBLISHABLE_KEY: "publishable-test", ADMIN_USER_IDS: id,
  }, upstream).listen(0, "127.0.0.1");
  t.after(() => server.close());
  if (!server.listening) await once(server, "listening");
  const root = "http://127.0.0.1:" + server.address().port;
  const request = (path, payload, token, headers = {}) => fetch(root + path, {
    method: payload === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}), ...headers },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  });
  const data = { domain: "education", issue: "documents", difficulty: "medium",
    anonymous: true, description: "<script>Cas fictif justificatif</script>" };

  assert.equal((await request("/.env")).status, 404);
  const home = await request("/");
  assert.match(home.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.equal((await request("/api/reports", { ...data, domain: "inconnu" })).status, 422);
  assert.equal((await request("/api/reports", { ...data, description: "x".repeat(17000) })).status, 413);
  assert.equal((await request("/api/reports", data, null, { "Sec-Fetch-Site": "cross-site" })).status, 403);
  const { reference } = await (await request("/api/reports", data)).json();
  assert.match(reference, /^[\w-]{32}$/);
  assert.match(rows[0].reference_hash, /^[a-f0-9]{64}$/);
  assert.equal(JSON.stringify(rows).includes(reference), false);
  assert.equal((await request("/api/track", { reference: "a".repeat(32) })).status, 404);
  assert.deepEqual(await (await request("/api/track", { reference })).json(),
    { status: "received", created_at: "2026-01-01" });
  assert.equal((await request("/api/admin/reports")).status, 401);
  assert.equal((await request("/api/admin/reports", undefined, "non-admin-session-abcdefghijkl")).status, 403);
  const { token } = await (await request("/api/admin/login", { email: "admin@example.test", password: "example" })).json();
  assert.equal((await (await request("/api/admin/reports", undefined, token)).json())[0].description, data.description);
  assert.equal((await request("/api/admin/status", { id, status: "resolved" }, token)).status, 200);
  assert.equal((await (await request("/api/track", { reference })).json()).status, "resolved");
  assert.deepEqual(await (await request("/api/stats")).json(),
    [{ month: "2026-01-01", domain: "education", issue: "documents", total: 5 }]);
  for (let i = 0; i < 13; i++) await request("/api/track", { reference });
  assert.equal((await request("/api/track", { reference })).status, 429);
});

test("Échec de configuration sans secret ni résultat simulé côté API", async (t) => {
  const server = makeServer({}).listen(0, "127.0.0.1");
  t.after(() => server.close());
  if (!server.listening) await once(server, "listening");
  const response = await fetch("http://127.0.0.1:" + server.address().port + "/api/stats");
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 503 });
});
