import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spiderLeaderboardQuery } from "./spider-leaderboard.mjs";
import { createSupabaseAuth } from "./supabase-auth.mjs";
import { replayClassic } from "./classic-replay.mjs";
import { replayEarlyExit } from "./early-exit-replay.mjs";
import { replayProgression } from "./progression-replay.mjs";
import { isProgressionRules, PREVIOUS_PROGRESSION_RULES, PRE_HARD_PROGRESSION_RULES, PROGRESSION_RULES, PROGRESSION_VERSIONS } from "./public/gameplay/levels.js";
import { connectPostgres } from "./postgres-database.mjs";
import { ANT_GAME, ANT_RULES, replayAnt } from "./public/ants/engine.js";
import {ANT_RULES as ANT_V2_RULES,replayAnt as replayAntV2} from './public/ants/engine-v2.js';
import {ANT_RULES as ANT_V1_RULES,replayAnt as replayAntV1} from './public/ants/engine-v1.js';
import { ROACH_GAME, ROACH_RULES, replayRoach } from "./public/cockroach/engine.js";
import { ROACH_RUNNER_RULES, replayRoachRunner } from "./public/cockroach/runner-engine.js";
import {ROACH_RUNNER_RULES as ROACH_RUNNER_V3_RULES,replayRoachRunner as replayRoachRunnerV3} from "./public/cockroach/runner-engine-v3.js";
import { ROACH_RUNNER_RULES as ROACH_RUNNER_V2_RULES, replayRoachRunner as replayRoachRunnerV2 } from "./public/cockroach/runner-engine-v2.js";
import { MOSQUITO_GAME, MOSQUITO_RULES, replayMosquito } from "./public/mosquito/engine.js";
import { MOSQUITO_HEIST_RULES, replayMosquitoHeist } from "./public/mosquito/heist-engine.js";
import { DEFENDER_GAME, DEFENDER_RULES, replayHomeDefender } from "./public/home-defender/engine.js";
import {DEFENDER_RULES as DEFENDER_V6_RULES,replayHomeDefender as replayDefenderV6} from './public/home-defender/engine-v6.js';
import { DEFENDER_RULES as DEFENDER_V5_RULES, replayHomeDefender as replayDefenderV5 } from "./public/home-defender/engine-v5.js";
import { DEFENDER_RULES as DEFENDER_V4_RULES, replayHomeDefender as replayDefenderV4 } from "./public/home-defender/engine-v4.js";
import { DEFENDER_RULES as DEFENDER_V3_RULES, replayHomeDefender as replayDefenderV3 } from "./public/home-defender/engine-v3.js";
import { DEFENDER_RULES as DEFENDER_V2_RULES, replayHomeDefender as replayDefenderV2 } from "./public/home-defender/engine-v2.js";
import { DEFENDER_RULES as DEFENDER_PREVIOUS_RULES, replayHomeDefender as replayPreviousDefender } from "./public/home-defender/engine-v1.js";
import { MOUSE_GAME, CHEESE_RACING_RULES } from "./public/mouse/engine.js";
import { replayCombatRacing,CHEESE_RACING_RULES as CHEESE_CURRENT_RULES } from "./public/mouse/combat-racing.js";
import {replayCombatRacing as replayCombatV2} from './public/mouse/combat-racing-v2.js';
import {replayCombatRacing as replayCombatV3,CHEESE_RACING_RULES as CHEESE_V3_RULES} from './public/mouse/combat-racing-v3.js';
// Historical v1 rounds must never replay against mutable, redesigned campaign data.
import { SPIDER_GAME, SPIDER_RULES, replaySpider } from "./public/spider/engine.js";
import {SPIDER_RULES as SPIDER_V2_RULES,replaySpider as replaySpiderV2} from './public/spider/legacy-v2/engine.js';
import { SPIDER_RULES as SPIDER_LEGACY_RULES, replaySpider as replaySpiderLegacy } from "./public/spider/legacy-v1/engine.js";

const root = fileURLToPath(new URL("./public", import.meta.url));
const hash = value => createHash("sha256").update(value).digest("hex");
const day = 86_400_000;
const roundLifetime = 2 * 60 * 60 * 1000;
const gameId = "hungry-gecko";
const replayGames = new Map([
  [ANT_RULES, {gameId:ANT_GAME,replay:replayAnt}],
  [ANT_V2_RULES,{gameId:ANT_GAME,replay:replayAntV2}],
  [ANT_V1_RULES, {gameId:ANT_GAME,replay:replayAntV1}],
  [ROACH_RULES, {gameId:ROACH_GAME,replay:replayRoach}],
  [ROACH_RUNNER_RULES, {gameId:ROACH_GAME,replay:replayRoachRunner}],
  [ROACH_RUNNER_V3_RULES,{gameId:ROACH_GAME,replay:replayRoachRunnerV3}],
  [ROACH_RUNNER_V2_RULES, {gameId:ROACH_GAME,replay:replayRoachRunnerV2}],
  [MOSQUITO_RULES, {gameId:MOSQUITO_GAME,replay:replayMosquito}],
  [MOSQUITO_HEIST_RULES, {gameId:MOSQUITO_GAME,replay:replayMosquitoHeist}],
  [DEFENDER_RULES, {gameId:DEFENDER_GAME,replay:replayHomeDefender}],
  [DEFENDER_V6_RULES,{gameId:DEFENDER_GAME,replay:replayDefenderV6}],
  [DEFENDER_V5_RULES, {gameId:DEFENDER_GAME,replay:replayDefenderV5}],
  [DEFENDER_V4_RULES, {gameId:DEFENDER_GAME,replay:replayDefenderV4}],
  [DEFENDER_V3_RULES, {gameId:DEFENDER_GAME,replay:replayDefenderV3}],
  [DEFENDER_V2_RULES, {gameId:DEFENDER_GAME,replay:replayDefenderV2}],
  [DEFENDER_PREVIOUS_RULES, {gameId:DEFENDER_GAME,replay:replayPreviousDefender}],
  [CHEESE_RACING_RULES, {gameId:MOUSE_GAME,replay:replayCombatV2}],
  [CHEESE_CURRENT_RULES, {gameId:MOUSE_GAME,replay:replayCombatRacing}],
  [CHEESE_V3_RULES,{gameId:MOUSE_GAME,replay:replayCombatV3}],
  ...[[SPIDER_LEGACY_RULES,replaySpiderLegacy],[SPIDER_V2_RULES,replaySpiderV2],[SPIDER_RULES,replaySpider]].map(([rules,replay])=>[rules, {
    gameId:SPIDER_GAME,
    replay,
    getSeed:data=>{
      if(!Number.isInteger(data.level)||data.level<1||data.level>50) {
        throw new RequestError(400,"Màn chơi Nhện không hợp lệ.");
      }
      return data.level;
    }
  }])
]);
const groupFor = rules => rules===DEFENDER_RULES?DEFENDER_V6_RULES: [CHEESE_CURRENT_RULES,CHEESE_V3_RULES].includes(rules)?CHEESE_RACING_RULES:[ANT_RULES,ANT_V2_RULES].includes(rules)?ANT_V1_RULES:[ROACH_RUNNER_RULES,ROACH_RUNNER_V3_RULES].includes(rules) ? ROACH_RUNNER_V2_RULES : replayGames.has(rules) ? rules : isProgressionRules(rules) ? "progression" : "classic";
const isSpiderRules=rules=>[SPIDER_RULES,SPIDER_V2_RULES,SPIDER_LEGACY_RULES].includes(rules);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".png": "image/png", ".gif": "image/gif", ".svg": "image/svg+xml", ".wav": "audio/wav",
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

function avatarUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.port && !url.username && !url.password &&
        url.hostname.endsWith(".googleusercontent.com")) return url.href;
  } catch {
    // Fall back to the player's BugGO initials.
  }
  return null;
}

function publicUser(row) {
  return row ? { id: row.id, name: row.name, avatar: row.avatar, avatarUrl: avatarUrl(row.avatar_url) } : null;
}

function googleName(value) {
  const raw = typeof value === "string" ? value.trim().normalize("NFC") : "";
  const name = [...raw.replace(/\p{C}/gu, "")].slice(0, 48).join("");
  return name && !/\S+@\S+\.\S+/u.test(raw) ? name : "Người chơi";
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

export async function createBuggo({
  databaseUrl = process.env.SUPABASE_DB_URL,
  database,
  clock = Date.now,
  secure = false,
  supabaseAuth = createSupabaseAuth(),
  rateLimits = new Map()
} = {}) {
  // Hosted databases are migrated explicitly by the owner. The runtime role has no DDL privileges.
  const db = database ?? (databaseUrl ? connectPostgres(databaseUrl) : null);
  if (database) {
    for (const file of ["003-postgres.sql", "004-supabase.sql", "005-ant-colony.sql", "006-cockroach-survival.sql", "007-mosquito-mission.sql", "008-cheese-racing.sql", "009-home-defender.sql", "010-spider-web-master.sql"]) {
      await db.exec(readFileSync(new URL("./migrations/" + file, import.meta.url), "utf8"));
    }
  }
  const query = async (statement, ...parameters) => (await db.query(statement, parameters)).rows;
  let completionCapability;
  const hasCompletionColumn=()=>completionCapability??=(async()=>{
    const [row]=await query("SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='scores' AND column_name='completed') AS supported");
    return Boolean(row.supported);
  })();

  const placement = `
    SELECT users.id, users.name, users.avatar, users.avatar_url, best.score,
      ROW_NUMBER() OVER (ORDER BY best.score DESC, best.played_at, users.id)::int AS rank
    FROM best JOIN users ON users.id = best.user_id`;
  async function rankedRounds(start, rules, game, userId) {
    if(game===SPIDER_GAME&&isSpiderRules(rules)){
      const {statement,parameters}=spiderLeaderboardQuery(start,game,rules,userId,{completionColumn:await hasCompletionColumn()});
      return query(statement,...parameters);
    }
    const versionRules = isProgressionRules(rules) ? PROGRESSION_VERSIONS : [rules,rules,rules];
    const window = start === 0 ? `
      SELECT user_id, score, played_at FROM high_scores WHERE game_id = $1 AND rule_group = $2
    ` : `
      SELECT DISTINCT ON (s.user_id) s.user_id, s.score, s.played_at
      FROM scores s JOIN rounds r ON r.id = s.round_id
      WHERE s.game_id = $1 AND s.played_at >= $2 AND r.rules IN (${versionRules.map((_,i)=>String.fromCharCode(36)+(i+3)).join(', ')})
      ORDER BY s.user_id, s.score DESC, s.played_at, s.round_id
    `;
    const binding = start === 0 ? [game, groupFor(rules), userId] :
      [game, start, ...(isProgressionRules(rules) ? PROGRESSION_VERSIONS : [rules, rules, rules]), userId];
    return query(`WITH best AS (${window}), ranked AS (${placement})
      SELECT * FROM ranked WHERE rank <= 25 OR id = $${binding.length} ORDER BY rank`, ...binding);
  }
  const attempts = rateLimits;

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

  function redirect(response, location) {
    response.writeHead(302, { Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" });
    response.end();
  }

  function googleFailure(response) {
    redirect(response, "/?auth=google#/profile");
  }

  function googleResult(response, attempt, success) {
    if(attempt)redirect(response, `/auth-complete.html#attempt=${attempt}&success=${success?'1':'0'}`);
    else if(success)redirect(response, '/#/profile');
    else googleFailure(response);
  }

  async function issueLogin(response, user, old, now) {
    if (old) await query("DELETE FROM logins WHERE token_hash = $1", hash(old));
    await query("DELETE FROM logins WHERE expires_at <= $1", now);
    const token = randomBytes(32).toString("hex");
    await query("INSERT INTO logins(token_hash, user_id, expires_at) VALUES ($1, $2, $3)", hash(token), user.id, now + day * 14);
    cookie(response, "buggo_login", token, day * 14 / 1000);
  }

  async function api(request, response, url) {
    const route = request.method + " " + url.pathname;
    if (!db) {
      if (route === "GET /api/me") return { user: null, googleEnabled: false };
      throw new RequestError(503, "Tính năng trực tuyến BugGO chưa được cấu hình.");
    }
    const now = clock();
    const ip = request.socket.remoteAddress;
    const login = readToken(request, "buggo_login");
    const user = login
      ? (await query("SELECT users.* FROM users JOIN logins ON user_id = users.id WHERE token_hash = $1 AND expires_at > $2", hash(login), now))[0] ?? null
      : null;
    if (request.method !== "GET" && request.headers.origin) {
      const expected = `${secure ? "https" : "http"}://${request.headers.host}`;
      if (request.headers.origin !== expected) throw new RequestError(403, "Nguồn yêu cầu không hợp lệ.");
    }
    const requireUser = () => {
      if (!user) throw new RequestError(401, "Bạn cần đăng nhập để thực hiện thao tác này.");
    };

    switch (route) {
      case "GET /api/auth/google": {
        const attempt=url.searchParams.get('popup');
        const popupAttempt=/^[a-f0-9]{64}$/.test(attempt??'')?attempt:null;
        if (!supabaseAuth || supabaseAuth.host !== request.headers.host) {
          googleResult(response,popupAttempt,false);
          return null;
        }
        limit(`auth:${ip}`, 20, now);
        const verifier = randomBytes(32).toString("hex");
        cookie(response, "buggo_oauth_verifier", verifier, 300);
        cookie(response,'buggo_oauth_popup',popupAttempt??'',popupAttempt?300:0);
        redirect(response, supabaseAuth.authorize(verifier));
        return null;
      }
      case "GET /api/auth/google/callback": {
        const code = url.searchParams.get("code");
        const verifier = readToken(request, "buggo_oauth_verifier");
        const popupAttempt=readToken(request,'buggo_oauth_popup');
        cookie(response, "buggo_oauth_verifier", "", 0);
        cookie(response,'buggo_oauth_popup','',0);
        if (!supabaseAuth || supabaseAuth.host !== request.headers.host || !verifier ||
            !code || code.length > 1024 || url.searchParams.has("error")) {
          googleResult(response,popupAttempt,false);
          return null;
        }
        limit(`auth-callback:${ip}`, 20, now);
        let verified;
        try {
          verified = await supabaseAuth.verify(code, verifier);
        } catch {
          googleResult(response,popupAttempt,false);
          return null;
        }
        const handle = "g_" + hash(verified.sub).slice(0, 22);
        const [account] = await query(`
          INSERT INTO users(google_sub, supabase_user_id, handle, name, avatar_url)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT (google_sub) DO UPDATE SET
            supabase_user_id = EXCLUDED.supabase_user_id, name = EXCLUDED.name, avatar_url = EXCLUDED.avatar_url
          WHERE users.supabase_user_id IS NULL OR users.supabase_user_id = EXCLUDED.supabase_user_id
          RETURNING id, name, avatar, avatar_url
        `, verified.sub, verified.id, handle, googleName(verified.name), avatarUrl(verified.picture));
        if (!account) {
          googleResult(response,popupAttempt,false);
          return null;
        }
        await issueLogin(response, account, login, now);
        googleResult(response,popupAttempt,true);
        return null;
      }
      case "GET /api/me":
        return { user: publicUser(user), googleEnabled: Boolean(supabaseAuth) };
      case "POST /api/logout":
        if (login) await query("DELETE FROM logins WHERE token_hash = $1", hash(login));
        cookie(response, "buggo_login", "", 0);
        return { user: null };
      case "GET /api/history": {
        requireUser();
        const entries = await query(`
          SELECT scores.game_id AS "gameId", score, caught, level, duration_ms AS "durationMs",
            played_at::double precision AS "playedAt", rounds.rules
          FROM scores JOIN rounds ON rounds.id = scores.round_id WHERE user_id = $1
          ORDER BY played_at DESC, round_id LIMIT 30
        `, user.id);
        const [{ best }] = await query("SELECT MAX(score) AS best FROM high_scores WHERE user_id = $1 AND game_id = $2", user.id, gameId);
        return { entries, best: best ?? 0 };
      }
      case "GET /api/leaderboard": {
        const period = url.searchParams.get("period") ?? "all";
        if (!["week", "month", "all"].includes(period)) throw new RequestError(400, "Kỳ xếp hạng không hợp lệ.");
        const rules = url.searchParams.get("rules") ?? "classic";
        if (rules !== "classic" && !replayGames.has(rules) && !isProgressionRules(rules)) throw new RequestError(400, "Bộ luật xếp hạng không hợp lệ.");
        const game = url.searchParams.get("game") ?? gameId;
        if (!/^[a-z][a-z0-9-]{0,47}$/.test(game)) throw new RequestError(400, "Mã trò chơi không hợp lệ.");
        const rows = (await rankedRounds(periodStart(period, now), rules, game, user?.id ?? -1))
          .map(row => ({ ...publicUser(row), score: row.score, rank: row.rank,
            ...(game===SPIDER_GAME&&isSpiderRules(rules)?{levels:row.levels,perfects:row.perfects}:{}) }));
        return { entries: rows.filter(row => row.rank <= 25), me: rows.find(row => row.id === user?.id) ?? null };
      }
      case "POST /api/rounds": {
        limit(`round:${ip}`, 24, now);
        const hasBody = Number(request.headers["content-length"]) > 0 || request.headers["transfer-encoding"];
        const data = hasBody ? await body(request) : {};
        const rules = data.rules ?? "classic";
        const special = replayGames.get(rules);
        const roundGame = special?.gameId ?? gameId;
        const seed = special ? special.getSeed?.(data) ?? randomBytes(4).readUInt32LE() :
          isProgressionRules(rules) ? data.seed : 0;
        if ((data.gameId !== undefined && data.gameId !== roundGame) || (special && data.gameId !== roundGame)) throw new RequestError(400, "Trò chơi chưa hỗ trợ lưu điểm.");
        if ((rules !== "classic" && !special && !isProgressionRules(rules)) ||
            !Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) {
          throw new RequestError(400, "Bộ luật hoặc nguồn ngẫu nhiên của lượt chơi không hợp lệ.");
        }
        let visitor = readToken(request, "buggo_visitor");
        if (!visitor) {
          visitor = randomBytes(32).toString("hex");
          cookie(response, "buggo_visitor", visitor, day * 30 / 1000);
        }
        await query("DELETE FROM rounds WHERE started_at < $1 AND NOT EXISTS (SELECT 1 FROM scores WHERE round_id = rounds.id)", now - roundLifetime);
        const id = randomUUID();
        await query("INSERT INTO rounds(id, visitor_hash, started_by, seed, started_at, rules, game_id) VALUES ($1, $2, $3, $4, $5, $6, $7)", id, hash(visitor), user?.id ?? null, seed, now, rules, roundGame);
        return special ? { id, seed } : { id };
      }
      case "POST /api/scores": {
        requireUser();
        limit(`score:${ip}`, 30, now);
        const data = await body(request, 1_100_000);
        const visitor = readToken(request, "buggo_visitor");
        const round = typeof data.id === "string"
          ? (await query("SELECT id, visitor_hash, started_by, seed::double precision AS seed, started_at::double precision AS started_at, rules, game_id FROM rounds WHERE id = $1", data.id))[0]
          : null;
        if (!round || (round.rules !== "classic" && !replayGames.has(round.rules) && !isProgressionRules(round.rules)) ||
            !visitor || hash(visitor) !== round.visitor_hash ||
            round.game_id !== (replayGames.get(round.rules)?.gameId ?? gameId) || round.started_by !== user.id) {
          throw new RequestError(403, "Phiên chơi không thuộc tài khoản hoặc trình duyệt này.");
        }
        const ranking = async () => (await rankedRounds(0, round.rules, round.game_id, user.id)).find(row => row.id === user.id)?.rank ?? null;
        const completionColumn=await hasCompletionColumn();
        const readScore = async () => (await query(`
          SELECT user_id, game_id AS "gameId", score, caught, level, duration_ms AS "durationMs"
            ${isSpiderRules(round.rules)?', perfect':''}, ${completionColumn?'completed':'TRUE AS completed'},
            played_at::double precision AS "playedAt" FROM scores WHERE round_id = $1
        `, round.id))[0];
        let saved = await readScore();
        if (!saved || saved.completed===false) {
          const duration = now - round.started_at;
          if (duration > roundLifetime || (round.rules === "classic" && duration < 44_750)) {
            throw new RequestError(422, "Phiên chơi chưa kết thúc hoặc đã hết hạn.");
          }
          const result = Object.hasOwn(data,"endTick") ? await replayEarlyExit(round.rules,data.trace,round.seed,data.endTick) : replayGames.has(round.rules) ? await replayGames.get(round.rules).replay(data.trace, round.seed) : isProgressionRules(round.rules)
            ? replayProgression(data.trace, round.seed, { insectRain: round.rules !== PREVIOUS_PROGRESSION_RULES, modernInsects: [PRE_HARD_PROGRESSION_RULES,PROGRESSION_RULES].includes(round.rules), hardMode: round.rules === PROGRESSION_RULES })
            : replayClassic(data.trace);
          if (!result) throw new RequestError(422, "Dữ liệu lượt chơi không hợp lệ.");
          const durationMs = Math.round(result.seconds * 1000);
          if (duration < durationMs - 750) throw new RequestError(422, "Phiên chơi chưa kết thúc.");
          const spiderScore=isSpiderRules(round.rules);
          if(result.completed===false&&!completionColumn)throw new RequestError(503,"Cần áp dụng migration 012 để lưu lượt chơi chưa hoàn thành. Điểm chưa được lưu.");
          const scoreValues=[round.id,user.id,result.score,result.caught,now,round.game_id,result.level??1,durationMs,groupFor(round.rules)];
          if(spiderScore)scoreValues.push(Boolean(result.perfect));
          if(completionColumn)scoreValues.push(result.completed!==false);
          await query(`
            WITH inserted AS (
              INSERT INTO scores(round_id, user_id, score, caught, played_at, game_id, level, duration_ms${spiderScore?", perfect":""}${completionColumn?", completed":""})
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8${spiderScore?", $10":""}${completionColumn?`, $${spiderScore?11:10}`:""}) ON CONFLICT (round_id) ${completionColumn?`DO UPDATE SET
                score=GREATEST(scores.score,EXCLUDED.score),caught=GREATEST(scores.caught,EXCLUDED.caught),
                level=GREATEST(scores.level,EXCLUDED.level),duration_ms=GREATEST(scores.duration_ms,EXCLUDED.duration_ms),
                played_at=CASE WHEN EXCLUDED.score>scores.score THEN EXCLUDED.played_at ELSE scores.played_at END,
                completed=scores.completed OR EXCLUDED.completed${spiderScore?',perfect=scores.perfect OR EXCLUDED.perfect':''}
              WHERE scores.completed=FALSE AND scores.user_id=EXCLUDED.user_id`:'DO NOTHING'}
              RETURNING round_id, user_id, score, played_at, game_id
            )
            INSERT INTO high_scores (round_id, user_id, score, played_at, game_id, rule_group)
            SELECT round_id, user_id, score, played_at, game_id, $9 FROM inserted
            ON CONFLICT (user_id, game_id, rule_group) DO UPDATE SET
              round_id = EXCLUDED.round_id, score = EXCLUDED.score, played_at = EXCLUDED.played_at
            WHERE EXCLUDED.score > high_scores.score OR (EXCLUDED.score = high_scores.score AND
              (EXCLUDED.played_at, EXCLUDED.round_id) < (high_scores.played_at, high_scores.round_id))
          `, ...scoreValues);
          saved = await readScore();
        }
        if (!saved || saved.user_id !== user.id) throw new RequestError(409, "Lượt chơi đã được lưu vào tài khoản khác.");
        const { user_id, ...summary } = saved;
        return { ...summary, rank: await ranking() };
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
      const frameAncestors = ["/classic.html","/arena-engine.html"].includes(url.pathname) ? "'self'" : "'none'";
      response.setHeader("Content-Security-Policy", `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https://*.googleusercontent.com; object-src 'none'; frame-ancestors ${frameAncestors}; base-uri 'none'; form-action 'self'`);
      if (url.pathname.startsWith("/api/")) {
        const result = await api(request, response, url);
        if (!response.writableEnded) json(response, 200, result);
        return;
      }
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
      if (!(error instanceof RequestError)) console.error("BugGO request failed.", error.code ?? error.name);
      const status = error instanceof RequestError ? error.status : 500;
      if (!response.headersSent) json(response, status, { error: status === 500 ? "Có lỗi máy chủ. Vui lòng thử lại." : error.message });
    }
  });
  let databaseClosed=false;
  server.closeDatabase=async()=>{if(databaseClosed)return;databaseClosed=true;await db?.close();};
  server.on("close", () => { void server.closeDatabase(); });
  return server;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const port = Number(process.env.PORT ?? 4173);
  const host = process.env.HOST || "127.0.0.1";
  createBuggo({ secure: process.env.BUGGO_SECURE_COOKIE === "1" })
    .then(server => server.listen(port, host, () => console.log(`BugGO · http://${host}:${port}`)))
    .catch(error => {
      console.error("Could not start BugGO server.", error);
      process.exitCode = 1;
    });
}
