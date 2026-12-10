import assert from "node:assert/strict";
import { once } from "node:events";
import { makeServer } from "../server.mjs";

const { chromium } = await import(process.env.BROWSER_TEST_MODULE ?? "playwright-core");
const stored = [];
const testId = "00000000-0000-0000-0000-000000000001";
const user = { id: testId, email_confirmed_at: "2026-01-01" };
const server = makeServer({
  SUPABASE_URL: "https://test.invalid", SUPABASE_SERVICE_KEY: "server-test",
  SUPABASE_PUBLISHABLE_KEY: "publishable-test", ADMIN_USER_IDS: testId,
}, async (target, request) => {
  const url = new URL(target);
  if (url.pathname === "/auth/v1/token") {
    return Response.json({ user, access_token: "test-session-token-abcdefghijkl" });
  }
  if (url.pathname === "/auth/v1/user") return Response.json(user);
  if (url.pathname === "/rest/v1/rpc/mvp_public_stats") {
    return Response.json([{ month: "2026-01-01", domain: "education", issue: "documents", total: 5 }]);
  }
  if (url.pathname === "/rest/v1/service_reports") {
    if (request.method === "POST") {
      stored.push({ ...JSON.parse(request.body), id: testId, status: "received", created_at: "2026-02-01" });
      return new Response(null, { status: 204 });
    }
    if (url.searchParams.has("reference_hash")) {
      return Response.json(stored.filter((row) => url.searchParams.get("reference_hash") === "eq." + row.reference_hash));
    }
    return Response.json(stored);
  }
  throw new Error("Requête inconnue");
}).listen(0, "127.0.0.1");

if (!server.listening) await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? "/usr/bin/chromium", args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.locator("#total").getByText(/affichés 5/).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.locator("#langue").press("Enter");
  assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.locator("#langue").click();
  const sample = "Cas fictif : inscription scolaire, justificatif <img src=x onerror=alert(1)>";
  await page.locator("#blocage").fill(sample);
  await page.locator("#suggestion").click();
  await page.locator("#avis-ia").getByText(/Suggestion modifiable/).waitFor();
  assert.equal(await page.locator("#domaine").inputValue(), "education");
  await page.locator("#signalement button[type=submit]").click();
  await page.locator("#signalement bdi").waitFor();
  await page.locator("#reference").fill(await page.locator("#signalement bdi").innerText());
  await page.locator("#suivre button").click();
  await page.locator("#suivre [role=status]").getByText("Reçu").waitFor();
  await page.locator("#filtre-domaine").selectOption("sante");
  await page.locator("#total").getByText(/Aucun groupe/).waitFor();
  await page.goto(url + "/admin");
  await page.locator("#courriel").fill("fictif@example.test");
  await page.locator("#mot-de-passe").fill("test-fictif");
  await page.locator("#connexion button").click();
  await page.locator("#dossiers").getByText(sample).waitFor();
  assert.equal(await page.locator("#dossiers img").count(), 0);
  assert.deepEqual(errors, []);
  if (process.env.AXE_SCRIPT) {
    const accessible = await browser.newPage({ bypassCSP: true });
    for (const path of ["/", "/admin"]) {
      await accessible.goto(url + path);
      await accessible.addScriptTag({ path: process.env.AXE_SCRIPT });
      const violations = await accessible.evaluate(async () => (await window.axe.run({
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      })).violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })));
      assert.deepEqual(violations, [], path);
    }
    console.log("PASS axe-core sur l’accueil et la connexion d’administration.");
  }
  console.log("PASS Chromium 320 px : RTL, clavier, formulaire, suivi, filtre, accès admin et texte non interprété.");
} finally {
  await browser?.close();
  server.close();
}
