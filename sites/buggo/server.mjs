import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { replayClassic } from "./classic-replay.mjs";
import { replayProgression } from "./progression-replay.mjs";
import { isProgressionRules, PREVIOUS_PROGRESSION_RULES, PROGRESSION_RULES, PROGRESSION_VERSIONS } from "./public/gameplay/levels.js";

const root = fileURLToPath(new URL("./public", import.meta.url));
const derive = promisify(scrypt);
const hash = value => createHash("sha256").update(value).digest("hex");
const day = 86_400_000;
const roundLifetime = 2 * 60 * 60 * 1000;
const avatars = new Set(["leaf", "sun", "berry", "lake"]);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".wav": "audio/wav",
  ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8"
};

const compressedModelPaths = new Set(["/assets/house/buggo-house.glb", "/assets/house/gecko-evolution.glb"]);

function acceptsGzip(header = "") {
  return header.split(",").some(entry => {
    const [name, ...parameters] = entry.trim().toLowerCase().split(";");
    if (name.trim() !== "gzip") return false;
    const quality = parameters.map(parameter => parameter.trim()).find(parameter => parameter.startsWith("q="));
    return quality === undefined || Number(quality.slice(2)) > 0;
  });
}

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(value));
}

async function body(request, limit = 16_384) {
  if (!/^application\/json(?:;|$)/i.test(request.headers["content-type"] || "")) {
    throw new RequestError(415, "Định dạng yêu cầu không hợp lệ.");
  }
  let length = 0;
  const chunks = [];
  for await (const chunk of request) {
    length += chunk.length;
    if (length > limit) throw new RequestError(413, "Dữ liệu vượt quá giới hạn.");
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (value && typeof value === "object" && !Array.isArray(value)) return value;
  } catch {
    // Use the same response for malformed JSON and non-object values.
  }
  throw new RequestError(400, "Dữ liệu gửi lên không hợp lệ.");
}

function readToken(request, name) {
  return request.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${name}=([a-f0-9]{64})(?:;|$)`))?.[1];
}

function displayName(value) {
  return typeof value === "string" ? value.trim().normalize("NFC") : "";
}

function validName(name) {
  return name.length >= 2 && name.length <= 28 && !/[\p{C}]/u.test(name);
}

function publicUser(row) {
  return row ? { id: row.id, handle: row.handle, name: row.name, avatar: row.avatar } : null;
}

function periodStart(period, now) {
  const offset = 7 * 3600_000;
  const local = new Date(now + offset);
  local.setUTCHours(0, 0, 0, 0);
  if (period === "month") local.setUTCDate(1);
  else if (period === "week") local.setUTCDate(local.getUTCDate() - (local.getUTCDay() + 6) % 7);
  else return 0;
  return local.getTime() - offset;
}

export function createBuggo({ database = ":memory:", clock = Date.now, secure = false } = {}) {
  const db = new DatabaseSync(database);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
  db.exec(readFileSync(new URL("./migrations/001-initial.sql", import.meta.url), "utf8"));
  if (!db.prepare("PRAGMA table_info(rounds)").all().some(column => column.name === "rules")) {
    db.exec(readFileSync(new URL("./migrations/002-round-rules.sql", import.meta.url), "utf8"));
  }
  const statements = {
    user: db.prepare("SELECT * FROM users WHERE handle = ?"),
    session: db.prepare("SELECT users.* FROM users JOIN logins ON user_id = users.id WHERE token_hash = ? AND expires_at > ?"),
    login: db.prepare("INSERT INTO logins VALUES (?, ?, ?)"),
    round: db.prepare("SELECT * FROM rounds WHERE id = ?"),
    saved: db.prepare("SELECT * FROM scores WHERE round_id = ?"),
    ranking: db.prepare(`
      WITH best AS (
        SELECT scores.*, ROW_NUMBER() OVER (
          PARTITION BY user_id ORDER BY score DESC, played_at ASC, round_id ASC
        ) AS choice FROM scores JOIN rounds ON rounds.id = scores.round_id WHERE played_at >= ? AND rounds.rules IN (?, ?, ?)
      ), ranked AS (
        SELECT users.id, users.name, users.avatar, best.score,
          ROW_NUMBER() OVER (ORDER BY best.score DESC, best.played_at, users.id) AS rank
        FROM best JOIN users ON users.id = best.user_id WHERE choice = 1
      )
      SELECT * FROM ranked WHERE rank <= 25 OR id = ? ORDER BY rank`)
  };
  const rankedRounds = (start, rules, userId) => isProgressionRules(rules)
    ? statements.ranking.all(start, ...PROGRESSION_VERSIONS, userId)
    : statements.ranking.all(start, rules, rules, rules, userId);
  const attempts = new Map();

  function limit(key, maximum, now) {
    if (attempts.size > 1000) {
      for (const [entry, value] of attempts) if (value.until <= now) attempts.delete(entry);
      if (attempts.size > 3000 && !attempts.has(key)) throw new RequestError(429, "Hệ thống đang bận. Thử lại sau ít phút.");
    }
    const previous = attempts.get(key);
    const window = previous?.until > now ? previous : { count: 0, until: now + 60_000 };
    if (window.count >= maximum) throw new RequestError(429, "Bạn đã thử nhiều lần. Vui lòng chờ một phút.");
    window.count++;
    attempts.set(key, window);
  }

  function cookie(response, name, value, seconds) {
    const current = response.getHeader("Set-Cookie") || [];
    response.setHeader("Set-Cookie", [...current, `${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`]);
  }

  function issueLogin(response, user, old, now) {
    if (old) db.prepare("DELETE FROM logins WHERE token_hash = ?").run(hash(old));
    db.prepare("DELETE FROM logins WHERE expires_at <= ?").run(now);
    const token = randomBytes(32).toString("hex");
    statements.login.run(hash(token), user.id, now + day * 14);
    cookie(response, "buggo_login", token, day * 14 / 1000);
    return { user: publicUser(user) };
  }

  async function api(request, response, url) {
    const now = clock();
    const ip = request.socket.remoteAddress;
    const login = readToken(request, "buggo_login");
    const user = login ? statements.session.get(hash(login), now) : null;
    const route = request.method + " " + url.pathname;
    if (request.method !== "GET" && request.headers.origin) {
      const expected = `${secure ? "https" : "http"}://${request.headers.host}`;
      if (request.headers.origin !== expected) throw new RequestError(403, "Nguồn yêu cầu không hợp lệ.");
    }
    const requireUser = () => {
      if (!user) throw new RequestError(401, "Bạn cần đăng nhập để thực hiện thao tác này.");
    };

    switch (route) {
      case "GET /api/me":
        return { user: publicUser(user) };
      case "POST /api/register":
      case "POST /api/login": {
        limit(`auth:${ip}`, 12, now);
        const data = await body(request);
        const handle = typeof data.handle === "string" ? data.handle.trim().toLowerCase() : "";
        const password = typeof data.password === "string" ? data.password : "";
        const registering = route.endsWith("/register");
        if (!/^[a-z0-9_]{3,24}$/.test(handle) || password.length < 8 || password.length > 128) {
          throw new RequestError(400, "Tên đăng nhập gồm 3–24 chữ thường, số hoặc dấu gạch dưới. Mật khẩu cần 8–128 ký tự.");
        }
        if (registering) {
          const name = displayName(data.name);
          if (!validName(name)) throw new RequestError(400, "Tên hiển thị cần 2–28 ký tự.");
          const salt = randomBytes(16).toString("hex");
          const digest = await derive(password, salt, 64);
          const created = db.prepare("INSERT INTO users(handle, name, password) VALUES (?, ?, ?) ON CONFLICT(handle) DO NOTHING")
            .run(handle, name, `${salt}:${digest.toString("hex")}`);
          if (!created.changes) throw new RequestError(409, "Tên đăng nhập này đã được sử dụng.");
          return issueLogin(response, statements.user.get(handle), login, now);
        }
        const account = statements.user.get(handle);
        const [salt, digest] = (account?.password || "00000000000000000000000000000000:" + "0".repeat(128)).split(":");
        const actual = await derive(password, salt, 64);
        if (!timingSafeEqual(actual, Buffer.from(digest, "hex")) || !account) {
          throw new RequestError(401, "Tên đăng nhập hoặc mật khẩu chưa đúng.");
        }
        return issueLogin(response, account, login, now);
      }
      case "POST /api/logout":
        if (login) db.prepare("DELETE FROM logins WHERE token_hash = ?").run(hash(login));
        cookie(response, "buggo_login", "", 0);
        return { user: null };
      case "PATCH /api/profile": {
        requireUser();
        const data = await body(request);
        const name = displayName(data.name);
        if (!validName(name) || !avatars.has(data.avatar)) throw new RequestError(400, "Kiểm tra lại tên hiển thị và ảnh đại diện.");
        db.prepare("UPDATE users SET name = ?, avatar = ? WHERE id = ?").run(name, data.avatar, user.id);
        return { user: publicUser({ ...user, name, avatar: data.avatar }) };
      }
      case "GET /api/history": {
        requireUser();
        const entries = db.prepare("SELECT score, caught, played_at AS playedAt, rounds.rules FROM scores JOIN rounds ON rounds.id = scores.round_id WHERE user_id = ? ORDER BY played_at DESC, round_id LIMIT 30").all(user.id);
        const best = db.prepare("SELECT MAX(score) AS best FROM scores JOIN rounds ON rounds.id = scores.round_id WHERE user_id = ? AND rounds.rules IN ('classic', ?, ?, ?)").get(user.id, ...PROGRESSION_VERSIONS).best ?? 0;
        return { entries, best };
      }
      case "GET /api/leaderboard": {
        const period = url.searchParams.get("period") ?? "all";
        if (!["week", "month", "all"].includes(period)) throw new RequestError(400, "Kỳ xếp hạng không hợp lệ.");
        const rules = url.searchParams.get("rules") ?? "classic";
        if (rules !== "classic" && !isProgressionRules(rules)) throw new RequestError(400, "Bộ luật xếp hạng không hợp lệ.");
        const rows = rankedRounds(periodStart(period, now), rules, user?.id ?? -1);
        return { entries: rows.filter(row => row.rank <= 25), me: rows.find(row => row.id === user?.id) ?? null };
      }
      case "POST /api/rounds": {
        limit(`round:${ip}`, 24, now);
        const hasBody = Number(request.headers["content-length"]) > 0 || request.headers["transfer-encoding"];
        const data = hasBody ? await body(request) : {};
        const rules = data.rules ?? "classic";
        const seed = isProgressionRules(rules) ? data.seed : 0;
        if ((rules !== "classic" && !isProgressionRules(rules)) ||
            !Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) {
          throw new RequestError(400, "Bộ luật hoặc nguồn ngẫu nhiên của lượt chơi không hợp lệ.");
        }
        let visitor = readToken(request, "buggo_visitor");
        if (!visitor) {
          visitor = randomBytes(32).toString("hex");
          cookie(response, "buggo_visitor", visitor, day * 30 / 1000);
        }
        db.prepare("DELETE FROM rounds WHERE started_at < ? AND NOT EXISTS (SELECT 1 FROM scores WHERE round_id = rounds.id)").run(now - roundLifetime);
        const id = randomUUID();
        db.prepare("INSERT INTO rounds(id, visitor_hash, started_by, seed, started_at, rules) VALUES (?, ?, ?, ?, ?, ?)").run(id, hash(visitor), user?.id ?? null, seed, now, rules);
        return { id };
      }
      case "POST /api/scores": {
        requireUser();
        limit(`score:${ip}`, 30, now);
        const data = await body(request, 1_100_000);
        const visitor = readToken(request, "buggo_visitor");
        const round = typeof data.id === "string" ? statements.round.get(data.id) : null;
        if (!round || (round.rules !== "classic" && !isProgressionRules(round.rules)) ||
            !visitor || hash(visitor) !== round.visitor_hash ||
            (round.started_by !== null && round.started_by !== user.id)) {
          throw new RequestError(403, "Phiên chơi không thuộc tài khoản hoặc trình duyệt này.");
        }
        const ranking = () => rankedRounds(0, round.rules, user.id).find(row => row.id === user.id)?.rank ?? null;
        const saved = statements.saved.get(round.id);
        if (saved) {
          if (saved.user_id !== user.id) throw new RequestError(409, "Lượt chơi đã được lưu vào tài khoản khác.");
          return { score: saved.score, caught: saved.caught, rank: ranking() };
        }
        const duration = now - round.started_at;
        if (duration > roundLifetime || (round.rules === "classic" && duration < 44_750)) {
          throw new RequestError(422, "Phiên chơi chưa kết thúc hoặc đã hết hạn.");
        }
        const result = isProgressionRules(round.rules)
          ? replayProgression(data.trace, round.seed, { insectRain: round.rules !== PREVIOUS_PROGRESSION_RULES, modernInsects: round.rules === PROGRESSION_RULES })
          : replayClassic(data.trace);
        if (!result) throw new RequestError(422, "Dữ liệu lượt chơi không hợp lệ.");
        const { score, caught, seconds } = result;
        if (duration < seconds * 1000 - 750) throw new RequestError(422, "Phiên chơi chưa kết thúc.");
        db.prepare("INSERT INTO scores VALUES (?, ?, ?, ?, ?)").run(round.id, user.id, score, caught, now);
        return { score, caught, rank: ranking() };
      }
      default:
        throw new RequestError(404, "Không tìm thấy chức năng này.");
    }
  }

  const server = createServer(async (request, response) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "same-origin");
    try {
      const url = new URL(request.url, "http://localhost");
      const frameAncestors = url.pathname === "/classic.html" ? "'self'" : "'none'";
      response.setHeader("Content-Security-Policy", `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; frame-ancestors ${frameAncestors}; base-uri 'none'; form-action 'self'`);
      if (url.pathname.startsWith("/api/")) return json(response, 200, await api(request, response, url));
      if (request.method !== "GET" && request.method !== "HEAD") throw new RequestError(405, "Phương thức không hợp lệ.");
      const path = decodeURIComponent(url.pathname);
      const file = resolve(root, "." + (path === "/" || !extname(path) ? "/index.html" : path));
      if (!file.startsWith(root + sep) || !types[extname(file)]) throw new RequestError(404, "Không tìm thấy tệp.");
      const isModel = compressedModelPaths.has(path);
      const compressed = isModel && acceptsGzip(request.headers["accept-encoding"])
        ? await readFile(file + ".gz").catch(error => {
          if (error.code === "ENOENT") return null;
          throw error;
        })
        : null;
      const data = compressed ?? await readFile(file).catch(error => {
        if (error.code === "ENOENT" || error.code === "EISDIR") throw new RequestError(404, "Không tìm thấy tệp.");
        throw error;
      });
      if (isModel) response.setHeader("Vary", "Accept-Encoding");
      if (compressed) response.setHeader("Content-Encoding", "gzip");
      response.writeHead(200, { "Content-Type": types[extname(file)], "Content-Length": data.length });
      response.end(request.method === "HEAD" ? undefined : data);
    } catch (error) {
      if (!(error instanceof RequestError)) console.error(error);
      const status = error instanceof RequestError ? error.status : 500;
      if (!response.headersSent) json(response, status, { error: status === 500 ? "Có lỗi máy chủ. Vui lòng thử lại." : error.message });
    }
  });
  server.on("close", () => db.close());
  return server;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const defaultFolder = fileURLToPath(new URL("./data", import.meta.url));
  const database = process.env.BUGGO_DB || resolve(defaultFolder, "buggo.sqlite");
  if (!process.env.BUGGO_DB) mkdirSync(defaultFolder, { recursive: true });
  const port = Number(process.env.PORT ?? 4173);
  const host = process.env.HOST || "127.0.0.1";
  createBuggo({ database, secure: process.env.BUGGO_SECURE_COOKIE === "1" }).listen(port, host, () => {
    console.log(`BugGO · http://${host}:${port}`);
  });
}
