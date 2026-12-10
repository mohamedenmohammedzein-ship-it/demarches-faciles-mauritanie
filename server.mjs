import { createServer } from "node:http";
import { randomBytes, createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { classify, similar, domains, issues } from "./ai.mjs";

const assets = new Map([
  ["/", ["index.html", "text/html"]], ["/admin", ["admin.html", "text/html"]],
  ["/style.css", ["style.css", "text/css"]], ["/app.js", ["app.js", "text/javascript"]],
  ["/admin.js", ["admin.js", "text/javascript"]], ["/ai.mjs", ["ai.mjs", "text/javascript"]],
  ["/hackathon.js", ["hackathon.js", "text/javascript"]], ["/contact.js", ["contact.js", "text/javascript"]],
]);
const idPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const states = ["received", "review", "resolved"];

class HttpError extends Error {
  constructor(status) {
    super(String(status));
    this.status = status;
  }
}

function requiredText(value, min, max) {
  if (typeof value !== "string" || value.trim().length < min || value.trim().length > max || value.includes("\0")) {
    throw new HttpError(422);
  }
  return value.trim();
}

async function body(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") throw new HttpError(415);
  let size = 0;
  const chunks = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 16384) {
      req.resume();
      throw new HttpError(413);
    }
    chunks.push(chunk);
  }
  try {
    const result = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!result || Array.isArray(result) || typeof result !== "object") throw new Error();
    return result;
  } catch {
    throw new HttpError(400);
  }
}

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

export function makeServer(env = process.env, transport = fetch) {
  const origin = env.SUPABASE_URL?.replace(/\/$/, "");
  if (origin) {
    const url = new URL(origin);
    if (url.origin !== origin || url.username || url.password ||
        (url.protocol !== "https:" && !["http://127.0.0.1", "http://localhost"].includes(url.protocol + "//" + url.hostname))) {
      throw new Error("SUPABASE_URL invalide");
    }
  }
  const adminIds = new Set((env.ADMIN_USER_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean));
  const quotas = new Map();

  function rateLimit(req, key, limit) {
    const now = Date.now();
    for (const [id, entry] of quotas) {
      if (entry.until <= now) quotas.delete(id);
      else break;
    }
    const id = key + ":" + req.socket.remoteAddress;
    const entry = quotas.get(id);
    if (entry) {
      if (++entry.count > limit) throw new HttpError(429);
    } else {
      if (quotas.size >= 4096) throw new HttpError(429);
      quotas.set(id, { count: 1, until: now + 60000 });
    }
  }

  async function upstream(path, options = {}) {
    const key = options.auth ? env.SUPABASE_PUBLISHABLE_KEY : env.SUPABASE_SERVICE_KEY;
    if (!origin || !key) throw new HttpError(503);
    let response;
    try {
      response = await transport(origin + path, {
        method: options.data ? "POST" : "GET",
        headers: {
          apikey: key, "Content-Type": "application/json",
          ...(options.token ? { Authorization: "Bearer " + options.token } :
            key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
          ...(options.minimal ? { Prefer: "return=minimal" } : {}),
        },
        body: options.data ? JSON.stringify(options.data) : undefined,
        signal: AbortSignal.timeout(5000),
        redirect: "error",
      });
    } catch {
      throw new HttpError(503);
    }
    if (!response.ok) throw new HttpError(options.auth && response.status < 500 ? 401 : 503);
    return response.status === 204 || options.minimal ? null : response.json();
  }

  function rest(resource, params = {}, options) {
    const query = new URLSearchParams(params);
    return upstream("/rest/v1/" + resource + "?" + query, options);
  }

  async function admin(req) {
    const token = req.headers.authorization?.match(/^Bearer ([A-Za-z0-9._-]{20,4096})$/)?.[1];
    if (!token) throw new HttpError(401);
    const user = await upstream("/auth/v1/user", { auth: true, token });
    if (!adminIds.has(user.id) || user.is_anonymous || !user.email_confirmed_at) throw new HttpError(403);
    return user.id;
  }

  async function api(req, url) {
    const route = req.method + " " + url.pathname;
    rateLimit(req, "api", 90);
    if (req.method === "POST") {
      if (req.headers["sec-fetch-site"] === "cross-site") throw new HttpError(403);
      if (route === "POST /api/admin/login") rateLimit(req, "login", 5);
      else if (route === "POST /api/track") rateLimit(req, "tracking", 15);
      else rateLimit(req, "write", 25);
    }
    switch (route) {
      case "GET /api/health":
        return { configured: Boolean(origin && env.SUPABASE_SERVICE_KEY),
          phone: /^\d{8,15}$/.test(env.CONTACT_PHONE ?? "") ? env.CONTACT_PHONE : null };
      case "POST /api/classify": {
        const data = await body(req);
        return classify(requiredText(data.description, 10, 1200));
      }
      case "POST /api/reports": {
        const data = await body(req);
        if (!Object.hasOwn(domains, data.domain) || !Object.hasOwn(issues, data.issue) ||
            !["low", "medium", "high"].includes(data.difficulty) || data.anonymous !== true) throw new HttpError(422);
        const reference = randomBytes(24).toString("base64url");
        await rest("service_reports", {}, { minimal: true, data: {
          category: data.domain, description: requiredText(data.description, 10, 1200),
          difficulty: data.difficulty, issue: data.issue, reference_hash: digest(reference),
        } });
        return { reference };
      }
      case "POST /api/track": {
        const { reference } = await body(req);
        if (typeof reference !== "string" || !/^[A-Za-z0-9_-]{32}$/.test(reference)) throw new HttpError(422);
        const [row] = await rest("service_reports", {
          reference_hash: "eq." + digest(reference), select: "status,created_at", limit: 1,
        });
        if (!row) throw new HttpError(404);
        return { status: row.status, created_at: row.created_at };
      }
      case "POST /api/contact": {
        const data = await body(req);
        const email = requiredText(data.email, 3, 254);
        if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new HttpError(422);
        await rest("contact_messages", {}, { minimal: true, data: {
          name: requiredText(data.name, 1, 100), email, message: requiredText(data.message, 1, 2000),
        } });
        return { sent: true };
      }
      case "GET /api/stats": {
        const rows = await rest("rpc/mvp_public_stats");
        return rows.map(({ month, domain, issue, total }) => ({ month, domain, issue, total }));
      }
      case "POST /api/admin/login": {
        const data = await body(req);
        requiredText(data.password, 1, 256);
        const session = await upstream("/auth/v1/token?grant_type=password", { auth: true, data: {
          email: requiredText(data.email, 3, 254), password: data.password,
        } });
        if (!adminIds.has(session.user.id) || session.user.is_anonymous || !session.user.email_confirmed_at) throw new HttpError(403);
        return { token: session.access_token };
      }
      case "POST /api/admin/logout": {
        await admin(req);
        await upstream("/auth/v1/logout?scope=local", {
          auth: true, token: req.headers.authorization.slice(7), data: {}, minimal: true,
        });
        return {};
      }
      case "GET /api/admin/reports": {
        await admin(req);
        const domain = url.searchParams.get("domain");
        const status = url.searchParams.get("status");
        const difficulty = url.searchParams.get("difficulty");
        const page = Number(url.searchParams.get("page") ?? 0);
        if ((domain && !Object.hasOwn(domains, domain)) || (status && !states.includes(status)) ||
            (difficulty && !["low", "medium", "high"].includes(difficulty)) ||
            !Number.isInteger(page) || page < 0 || page > 999) throw new HttpError(422);
        return rest("service_reports", {
          select: "id,category,issue,difficulty,status,description,created_at",
          limit: 50, offset: page * 50, order: "created_at.desc,id.desc",
          ...(domain ? { category: "eq." + domain } : {}),
          ...(status ? { status: "eq." + status } : {}),
          ...(difficulty ? { difficulty: "eq." + difficulty } : {}),
        });
      }
      case "POST /api/admin/status": {
        const actor = await admin(req);
        const { id, status } = await body(req);
        if (typeof id !== "string" || !idPattern.test(id) || !states.includes(status)) throw new HttpError(422);
        if (!await rest("rpc/mvp_change_status", {}, {
          data: { report: id, next_status: status, actor_id: actor },
        })) throw new HttpError(404);
        return { status };
      }
      case "POST /api/admin/similar": {
        await admin(req);
        const { id } = await body(req);
        if (typeof id !== "string" || !idPattern.test(id)) throw new HttpError(422);
        const [source] = await rest("service_reports", { id: "eq." + id, select: "description", limit: 1 });
        if (!source) throw new HttpError(404);
        const rows = await rest("service_reports", {
          id: "neq." + id, select: "id,description", order: "created_at.desc", limit: 100,
        });
        return similar(source.description, rows);
      }
      default:
        throw new HttpError(404);
    }
  }

  const server = createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-Frame-Options", "DENY");
    try {
      const url = new URL(req.url, "http://localhost");
      if (req.method === "GET" && assets.has(url.pathname)) {
        const [file, type] = assets.get(url.pathname);
        if (type !== "text/html") res.setHeader("Cache-Control", "public, max-age=300");
        res.setHeader("Content-Type", type + "; charset=utf-8");
        res.end(await readFile(new URL(file, import.meta.url)));
        return;
      }
      const result = await api(req, url);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(result));
    } catch (error) {
      res.statusCode = error instanceof HttpError ? error.status : 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: res.statusCode }));
    }
  });
  server.setTimeout(20000, (socket) => socket.destroy());
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  makeServer().listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "127.0.0.1",
    () => console.log("Démarches Faciles Mauritanie est prêt."));
}
