import { action, activeGame, activePath, avatar, bestScore, games, icon, safe, setting } from "./ui.js";
import { spiderRankingRow } from "./spider/leaderboard-row.js";
import { mountHub } from "./house/hub.js";
import { houseState } from "./house/states.js";
import { AUDIO_STATE, getSiteAudio, SOUND_KEY } from "./audio/audio-manager.js";
import { PROGRESSION_RULES } from "./gameplay/levels.js";
import { BEE_PENALTY_SECONDS, BONUS_BEE_PENALTY } from "./gameplay/round-state.js";
import { gameForRoom, gameForScore } from "./framework/registry.js";
import { mountRegisteredGame } from "./framework/session.js";
import { withRestoredAccount } from "./framework/account-ready.js";
import {BugGoGameTabs,updateGameTabs} from './framework/buggo-game-tabs.js';
import {createGoogleLogin} from './framework/google-login.js';

const main = document.querySelector("#main");
const dialog = document.querySelector("#dialog");
const soundButton = document.querySelector("#sound");
const accountLink = document.querySelector("#account-link");
let user = null;
let googleEnabled = null;
let googleFailed = new URLSearchParams(location.search).get("auth") === "google";
let activeRoute = "";
let cleanupHub;
let rankingGameId = activeGame.gameId;
let rankingRequest = 0;
let muted = setting(SOUND_KEY) === "true";
const siteAudio = getSiteAudio();
siteAudio.preload();
siteAudio.bindGestures(document);
let pending;
try {
  pending = JSON.parse(sessionStorage.getItem("buggo.classic.pending") || "null");
} catch {
  pending = null;
}

async function api(path, method = "GET", payload) {
  const options = { method, signal: AbortSignal.timeout(20000) };
  if (payload !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(payload);
  }
  let response;
  try {
    response = await fetch("/api/" + path, options);
    if (!response.headers.get("content-type")?.includes("application/json")) throw Error();
  } catch {
    throw new Error("Chưa kết nối được máy chủ BugGO. Hãy thử lại.");
  }
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
  return data;
}

function updateAccount() {
  accountLink.title = user?.name ?? "Tài khoản";
}

function setPending(value) {
  pending = value;
  try {
    if (value) sessionStorage.setItem("buggo.classic.pending", JSON.stringify(value));
    else sessionStorage.removeItem("buggo.classic.pending");
  } catch {
    // A restricted browser can still retain the result in memory.
  }
}

async function savePending() {
  if (!pending || pending.ownerId !== user?.id) return null;
  const submitting = pending;
  try {
    const { id, trace } = submitting;
    const result = await api("scores", "POST", { id, trace });
    if (pending === submitting) setPending(null);
    const ranking = visiblePage("leaderboard");
    if (ranking) void updateRanking(ranking);
    return result;
  } catch (error) {
    if ([401, 403, 422].includes(error.status) && pending === submitting) setPending(null);
    throw error;
  }
}

function soundControl(button) {
  button.innerHTML = icon(muted ? "mute" : "sound");
  button.setAttribute("aria-pressed", String(muted));
  button.setAttribute("aria-label", muted ? "Bật âm thanh" : "Tắt âm thanh");
  button.title = muted ? "Bật âm thanh" : "Tắt âm thanh";
}

function refreshSound() {
  siteAudio.setMuted(muted);
  soundControl(soundButton);
  window.dispatchEvent(new Event("buggo:sound"));
}

function toggleSound(event) {
  muted = !muted;
  setting(SOUND_KEY, muted);
  refreshSound();
  if (!muted) siteAudio.unlock(event);
}

soundControl(soundButton);
soundButton.addEventListener("click", toggleSound);
window.addEventListener("storage", event => {
  if (event.key !== SOUND_KEY && event.key !== null) return;
  muted = setting(SOUND_KEY) === "true";
  refreshSound();
});

function openDialog(content, focusSelector = "[data-close]") {
  if (dialog.open) dialog.close();
  dialog.innerHTML = content;
  dialog.showModal();
  dialog.querySelector(focusSelector)?.focus();
}

function closeButton() {
  return `<button class="icon-button dialog-close" data-close type="button" aria-label="Đóng">${icon("close")}</button>`;
}

function comingSoon(game) {
  openDialog(`${closeButton()}<div class="dialog-symbol ${game.tone}">${icon(game.icon, 40)}</div>
    <p class="eyebrow">${game.room} · ${game.name}</p>
    <h2 id="dialog-title">Game đang được phát triển</h2>
    <p>Trò chơi này sẽ sớm có mặt trên BugGO. Hãy trải nghiệm Tắc kè săn mồi trong thời gian này nhé!</p>
    <div class="actions">${action("Chơi Tắc kè săn mồi", activePath, "primary", "play")}
    <button class="button button-quiet" data-close type="button">Đóng</button></div>`);
  dialog.querySelector("a").addEventListener("click", event => {
    event.preventDefault();
    dialog.close();
    navigate(activePath);
  });
}

dialog.addEventListener("click", event => {
  if (event.target.closest("[data-close]")) dialog.close();
  if (event.target === dialog) {
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  }
});

function openRules() {
  openDialog(`${closeButton()}<div class="dialog-symbol lime">${icon("target", 37)}</div>
    <h2 id="dialog-title">Cách chơi</h2>${rules()}
    <button class="button button-primary" data-close type="button">Đã hiểu</button>`);
}

function rules() {
  return `<ol class="rules">
    <li><span>${icon("target")}</span><div><strong>Nhắm vào ruồi</strong><p>Chạm hoặc bấm vào vùng săn để phóng lưỡi. Bắt ruồi liên tiếp để tăng combo. Bắt nhầm ong khi săn thường sẽ mất ${BEE_PENALTY_SECONDS} giây.</p></div></li>
    <li><span>${icon("star")}</span><div><strong>Tự động tăng cấp</strong><p>Bắt ruồi thường được 10 điểm, ruồi vàng được 30 điểm. Mỗi mốc điểm mở một cấp khó hơn và cộng thêm thời gian.</p></div></li>
    <li><span>${icon("target")}</span><div><strong>Ruồi cầm khiên từ cấp 3</strong><p>Ruồi thường có khiên cần 2 lần trúng, ruồi vàng có khiên cần 3 lần. Điểm được cộng khi bắt thành công.</p></div></li>
    <li><span>${icon("down")}</span><div><strong>Mưa côn trùng</strong><p>Khi hoàn thành cấp 5 hoặc 9, đồng hồ tạm dừng. Bắt ruồi trong 5 giây để cộng điểm Bonus vào tổng điểm. Bắt ong trừ tối đa ${BONUS_BEE_PENALTY} điểm Bonus của đợt. Mốc lên cấp tính theo điểm săn thường.</p></div></li>
    <li><span>${icon("clock")}</span><div><strong>Bắt đồng hồ để thêm 5 giây</strong><p>Mỗi lượt bắt đầu với 45 giây và đồng hồ tối đa 60 giây. Nhấn Esc để tạm dừng hoặc chơi tiếp.</p></div></li>
  </ol>`;
}

function gameHero() {
  return `<section class="hero hero--game" data-enter aria-labelledby="hero-title">
    <div class="hero-art"><img src="${activeGame.art}" width="1536" height="1024" alt="Tắc kè xanh phóng lưỡi bắt ruồi trong phòng tắm" fetchpriority="high"></div>
    <div class="hero-copy">
      <p class="hero-tag"><span></span> PHÒNG KHÁCH <b>·</b> ARCADE</p>
      <h1 id="hero-title">Tắc kè<br> <em>săn mồi</em></h1>
      <p class="hero-description">Ruồi bay khắp phòng tắm. Bắt ruồi ghi điểm và chạm vào đồng hồ để kéo dài lượt săn.</p>
      <div class="actions">${action("Vào màn chơi", activePath + "/play", "primary", "play")}
        <button class="button button-ghost" data-rules type="button">${icon("target")} Cách chơi</button>
      </div>
      <ul class="hero-facts"><li>${icon("clock", 17)} 45 giây ban đầu</li><li>${icon("star", 17)} 10–30 điểm / ruồi</li></ul>
    </div>
  </section>`;
}

const gameOptions = {
  api,
  openRules,
  isMuted: () => muted,
  syncSound: () => {
    muted = setting(SOUND_KEY) === "true";
    refreshSound();
  },
  reportRound: async round => {
    await initialAccount;
    if (!round || !user) return { label: "Điểm lượt này được lưu trên thiết bị." };
    setPending({ ...round, ownerId: user.id });
    try {
      return { label: "Đã lưu điểm vào tài khoản.", result: await savePending() };
    } catch (error) {
      return { label: error.message, retry: Boolean(pending) };
    }
  }
};

function openHubPanel(name, play, gameId) {
  if(name==='leaderboard'&&games.some(game=>game.gameId===gameId))rankingGameId=gameId;
  openDialog('<div data-hub-panel="' + name + '"></div><footer class="platform-popup-footer"><button type="button" class="button platform-exit" data-close>' + icon('exit',22) + '<span>Thoát</span></button></footer>');
  const panel = dialog.querySelector("[data-hub-panel]");
  (name === "leaderboard" ? leaderboard : profile)(panel);
  panel.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link?.getAttribute("href") !== "#" + activePath) return;
    event.preventDefault();
    dialog.close();
    play();
  });
}

function visiblePage(section) {
  if (activeRoute === "/" + section) return main;
  if (!dialog.open) return null;
  return dialog.querySelector('[data-hub-panel="' + section + '"]');
}

function home(directPlay = false) {
  document.body.classList.add("hub-route");
  cleanupHub = mountHub(main, {
    paintSound: soundControl,
    toggleSound,
    openPanel: openHubPanel,
    directPlay,
    onHousePhase: phase => siteAudio.setArea(
      phase === houseState.focus || phase === houseState.interior || phase === houseState.gameplay
        ? AUDIO_STATE.room : AUDIO_STATE.home),
    onReturnHub: () => {
      history.replaceState(null, "", "/#/");
      activeRoute = "/";
    },
    startGame: async (container, view, onReturnHome, onPanel, signal, reduced, onGamePhase, gameId) => {
      return withRestoredAccount(initialAccount, signal, () =>
        mountRegisteredGame(gameForRoom(gameId),{container,view,onReturnHome,onPanel,signal,reduced,
          onGamePhase,gameOptions,api,getUser:()=>user}));
    }
  });
}

function detail() {
  main.innerHTML = `<div class="wrap detail-page">
    <a class="back-link" href="#/">${icon("back", 18)} Về ngôi nhà</a>
    ${gameHero()}
    <section class="detail-bottom"><div><h2>Cách chơi</h2>${rules()}</div>
      <aside class="record-panel">${icon("trophy", 33)}<h2>Kỷ lục trên máy</h2>
        <strong>${bestScore()} <small>điểm</small></strong>
        ${action("Xem bảng xếp hạng", "/leaderboard", "quiet", "up")}</aside>
    </section></div>`;
}

function pageIntro(glyph, title, copy, panel = false) {
  const art=panel?({trophy:'leaderboard',user:'account'})[glyph]:null;
  if(art)return `<div class="page-intro platform-art-intro"><h1 id="dialog-title" class="platform-title-art"><img src="/assets/platform-titles/${art}-v1.webp" alt="${safe(title)}" width="1080" height="360"></h1>${copy?`<p>${copy}</p>`:''}</div>`;
  return `<div class="page-intro"><div class="dialog-symbol lime">${icon(glyph, 38)}</div><h1${panel ? ' id="dialog-title"' : ""}>${title}</h1><p>${copy}</p></div>`;
}

// These are the currently server-validated rule groups for online scores.
const rankingRules = Object.freeze({
  "hungry-gecko": PROGRESSION_RULES,
  "ant-colony": "ant-colony-v1",
  "cockroach-survival": "cockroach-runner-v2",
  "home-defender": "home-defender-v6",
  "cheese-heist": "cheese-racing-v2",
  "spider-web-master": "spider-web-master-v2"
});
function rankingRow(entry, gameId) {
  if(gameId === "spider-web-master")return spiderRankingRow(entry,user?.id);
  return `<li class="ranking-row">
    <span class="rank-number ${entry.rank <= 3 ? "podium-" + entry.rank : ""}">${entry.rank}</span>
    ${avatar(entry.name, entry.avatar, entry.avatarUrl)}
    <strong>${safe(entry.name)}${entry.id === user?.id ? ' <small class="tag">Bạn</small>' : ""}</strong>
    <b class="ranking-score ranking-score--points" aria-label="${entry.score} điểm"><span>${entry.score}</span>${icon('star',17)}</b></li>`;
}

async function updateRanking(root = main) {
  const target = root.querySelector("#ranking-content");
  if (!target) return;
  const request = ++rankingRequest;
  const game = games.find(item => item.gameId === rankingGameId) ?? activeGame;
  const rules = rankingRules[game.gameId];
  const popup = root !== main;
  const show = content => {
    target.innerHTML = popup
      ? `<div class="ranking-view"><h2 class="ranking-game-title">${safe(game.name)}</h2>${content}</div>`
      : content;
  };
  target.setAttribute("aria-labelledby", "ranking-tab-" + game.id);
  updateGameTabs(root,game.gameId);
  if (!rules) {
    show(`<div class="empty">${icon("trophy", 38)}${popup ? "" : `<h2>${safe(game.name)}</h2>`}
      <p>Game này chưa hỗ trợ bảng xếp hạng trực tuyến. Thành tích vẫn được lưu trên thiết bị.</p></div>`);
    return;
  }
  show('<p class="status" role="status">Đang tải bảng xếp hạng…</p>');
  try {
    const query = new URLSearchParams({ period: "all", game: game.gameId, rules });
    const { entries, me } = await api("leaderboard?" + query);
    if (!target.isConnected || request !== rankingRequest) return;
    show(entries.length ? `<ol class="ranking-list">${entries.map(entry => rankingRow(entry, game.gameId)).join("")}</ol>
      ${me && me.rank > 25 ? `<h2 class="your-rank">Vị trí của bạn</h2><ol class="ranking-list">${rankingRow(me, game.gameId)}</ol>` : ""}` :
      `<div class="empty">${icon("trophy", 38)}<h2>Chưa có điểm online${popup ? "" : ` cho ${safe(game.name)}`}</h2>
      <p>Đăng nhập rồi chơi một lượt để ghi tên trên bảng xếp hạng.</p></div>`);
  } catch (error) {
    if (target.isConnected && request === rankingRequest) show(`<p class="status" role="status">${safe(error.message)}</p>
      <button class="button button-quiet" type="button" data-rank-retry>Thử lại</button>`);
  }
}

function leaderboard(root = main) {
  const popup = root !== main;
  root.innerHTML = `<section class="wrap narrow page${popup ? " ranking-popup-page" : ""}">
    ${pageIntro("trophy", "Bảng xếp hạng", "Kỷ lục trực tuyến riêng cho từng game BugGO.", root !== main)}
    <div class="sheet">${BugGoGameTabs({games,activeTab:rankingGameId})}
    <div id="ranking-content" role="tabpanel"></div></div></section>`;
  void updateRanking(root);
}

function auth(root) {
  const content = `
    <span class="auth-option-mark google-mark" aria-hidden="true">G</span>
    <span class="auth-option-copy">
      <strong>Đăng nhập với Google</strong>
      <span>Lưu điểm vào tài khoản BugGO.</span>
    </span>
    <span class="auth-option-arrow" aria-hidden="true">${icon("arrow", 18)}</span>`;
  const notification = googleFailed ? "Đăng nhập Google chưa hoàn tất. Hãy thử lại." :
    googleEnabled === null ? "Đang kiểm tra kết nối…" :
    googleEnabled === false ? "Đăng nhập Google chưa được cấu hình." : "";
  root.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("user", "Tài khoản", "Chơi ngay với tư cách khách hoặc dùng Google để lưu thành tích.", true)}
    <div class="sheet form-sheet">
      <p class="form-status" role="status"${notification ? "" : " hidden"}>${notification}</p>
      <div class="auth-options">
        ${googleEnabled
          ? `<a class="auth-option auth-option-google" href="/api/auth/google" data-google-login aria-describedby="ranking-privacy">${content}</a>`
          : `<button class="auth-option auth-option-google" type="button" disabled>${content}</button>`}
        <p class="ranking-privacy" id="ranking-privacy">Tên và ảnh đại diện Google sẽ hiển thị công khai trên bảng xếp hạng khi bạn có điểm đã lưu.</p>
        <a class="auth-option auth-option-guest" href="#${activePath}/play">
          <span class="auth-option-mark guest-mark" aria-hidden="true">${icon("play", 20)}</span>
          <span class="auth-option-copy">
            <strong>Chơi với tư cách khách</strong>
            <span>Điểm chỉ lưu trên thiết bị này.</span>
          </span>
          <span class="auth-option-arrow" aria-hidden="true">${icon("arrow", 18)}</span>
        </a>
      </div>
    </div></section>`;
}

const historyTimeFormat = new Intl.DateTimeFormat("vi-VN", {hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Ho_Chi_Minh'});
const historyDateFormat = new Intl.DateTimeFormat("vi-VN", {day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'});

function historyRow(entry){
  const game=gameForScore(entry.gameId)??gameForRoom(entry.gameId);
  return `<tr><td><span class="history-game">${game?`<img src="/assets/ranking-characters/${safe(game.id)}.webp" width="28" height="28" alt="" loading="lazy">`:''}<span>${safe(game?.name??entry.gameId??'Trò chơi')}</span></span></td><td><time datetime="${new Date(entry.playedAt).toISOString()}"><span>${historyTimeFormat.format(entry.playedAt)}</span><span class="history-date">${historyDateFormat.format(entry.playedAt)}</span></time></td><td>${safe(entry.score)}</td></tr>`;
}

async function showHistory(root = main) {
  const target = root.querySelector("#history");
  try {
    const { entries } = await api("history");
    if (!target.isConnected) return;
    target.innerHTML = entries.length ?
      `<div class="history-scroll" role="region" aria-label="Lịch sử chơi đã lưu" tabindex="0"><table class="account-history-table"><colgroup><col class="history-game-column"><col class="history-time-column"><col class="history-score-column"></colgroup><thead><tr><th scope="col">Tên game</th><th scope="col">Thời gian</th><th scope="col">Điểm</th></tr></thead><tbody>${entries.map(historyRow).join('')}</tbody></table></div>` :
      `<div class="empty"><h3>Chưa có lượt chơi đã lưu</h3>${action("Chơi Tắc kè săn mồi", activePath, "quiet", "play")}</div>`;
  } catch (error) {
    if (target.isConnected) target.textContent = error.message;
  }
}

function profile(root) {
  if (!user) return auth(root);
  root.innerHTML = `<section class="wrap narrow page account-page">
    ${pageIntro("user", "Tài khoản", "", root !== main)}
    <div class="sheet form-sheet profile account-profile">
      <div class="profile-head account-summary-row">${avatar(user.name, user.avatar, user.avatarUrl)}<h2 title="${safe(user.name)}">${safe(user.name)}</h2><button type="button" class="button button-quiet" data-logout>${icon('exit',16)}<span>Đăng xuất</span></button></div>
      ${pending ? '<div class="actions profile-pending-actions"><button type="button" class="button button-quiet" data-save-score>Lưu điểm lượt gần nhất</button></div>' : ""}
      <p id="profile-status" class="form-status" role="status"></p>
    </div>
    <section class="sheet history account-history"><h2>${icon('clock',18)}<span>Lịch sử chơi</span></h2><div id="history" role="status">Đang tải lịch sử…</div></section>
    </section>`;
  showHistory(root);
}

function routePath() {
  return location.hash.startsWith("#/") ? location.hash.slice(1) : (location.pathname.replace(/\/$/, "") || "/");
}

function navigate(path) {
  if (routePath() !== path) location.hash = path;
  else if (activeRoute !== path) render();
}

function render({ focus = true } = {}) {
  const requested = routePath();
  if (requested === "/profile") {
    history.replaceState(null, "", "/#/");
    if (activeRoute !== "/") render({ focus: false });
    openHubPanel("profile", () => navigate(activePath + "/play"));
    return;
  }
  const path = requested === "/games" ? "/" : requested;
  const parts = path.split("/");
  const game = parts[1] === "game" ? games.find(item => item.id === parts[2]) : null;
  if (game?.status === "coming_soon") {
    const previous = activeRoute || "/";
    history.replaceState(null, "", "/#" + previous);
    if (!activeRoute) {
      activeRoute = previous;
      home();
    }
    comingSoon(game);
    document.querySelector('[data-nav="/"]')?.setAttribute("aria-current", previous === "/" ? "page" : "false");
    return;
  }
  if (path === activeRoute && focus) return;
  if (dialog.open) dialog.close();
  cleanupHub?.();
  cleanupHub = null;
  activeRoute = path;
  siteAudio.setArea(AUDIO_STATE.home);
  const playing = path === activePath + "/play";
  document.body.classList.toggle("hub-route", path === "/" || playing);
  document.querySelectorAll("[data-nav]").forEach(link => {
    const key = path.startsWith("/game/") ? "/" : path;
    if (link.dataset.nav === key) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (path === "/") home();
  else if (path === activePath) detail();
  else if (path === "/leaderboard") leaderboard();
  else if (playing) home(true);
  else {
    main.innerHTML = `<div class="wrap narrow page">${pageIntro("home", "Căn phòng này chưa có", "Chọn một trò chơi trong ngôi nhà BugGO.")}${action("Về ngôi nhà", "/", "primary", "home")}</div>`;
  }
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function eventRoot(target) {
  return target.closest("[data-hub-panel]") ?? (main.contains(target) ? main : null);
}

document.addEventListener("click", async event => {
  if (event.defaultPrevented) return;
  if(event.target.closest('[data-google-login]')){event.preventDefault();googleLogin.start();return;}
  const root = eventRoot(event.target);
  if (!root) return;
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.hasAttribute("data-rules")) openRules();
  if (target.hasAttribute("data-ranking-game") || target.hasAttribute("data-rank-retry")) {
    rankingGameId = target.dataset.rankingGame || rankingGameId;
    void updateRanking(root);
  }
  if (target.hasAttribute("data-logout") || target.hasAttribute("data-save-score")) {
    const message = root.querySelector("#profile-status");
    target.disabled = true;
    try {
      if (target.hasAttribute("data-logout")) {
        await api("logout", "POST", {});
        user = null;
        googleFailed = false;
        setPending(null);
        updateAccount();
        if (visiblePage("profile") === root) profile(root);
      } else {
        await savePending();
        if (visiblePage("profile") === root) {
          profile(root);
          root.querySelector("#profile-status").textContent = "Đã lưu điểm vào tài khoản.";
        }
      }
    } catch (error) {
      if (message.isConnected) message.textContent = error.message;
    } finally {
      target.disabled = false;
    }
  }
});

document.addEventListener("keydown", event => {
  const tab = event.target.closest?.("[data-ranking-game]");
  if (!tab || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
  const root = eventRoot(tab);
  if (!root) return;
  const tabs = [...root.querySelectorAll("[data-ranking-game]")];
  const index = tabs.indexOf(tab);
  const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 :
    (index + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) + tabs.length) % tabs.length;
  event.preventDefault();
  rankingGameId = tabs[next].dataset.rankingGame;
  tabs[next].focus();
  void updateRanking(root);
});

accountLink.addEventListener("click", event => {
  event.preventDefault();
  openHubPanel("profile", () => navigate(activePath + "/play"));
});

document.addEventListener("error", event => {
  if (event.target.matches?.("img[data-google-avatar]")) event.target.remove();
}, true);

window.addEventListener("hashchange", () => {
  if (location.hash === "#main") {
    history.replaceState(null, "", "#"+(activeRoute || "/"));
    main.focus();
  } else render();
});

function applyAccount(data){
  user = data.user;
  googleEnabled = data.googleEnabled === true;
  if (pending?.ownerId !== user?.id) setPending(null);
  updateAccount();
  const ranking = visiblePage("leaderboard");
  if (user && ranking) void updateRanking(ranking);
  if (user && pending?.ownerId === user.id) {
    void savePending().catch(()=>{}); // Score retry must not block entering a game after identity is restored.
  }
}
const googleLogin=createGoogleLogin({getAccount:()=>api('me'),onSuccess(data){googleFailed=false;applyAccount(data);const account=visiblePage('profile');if(account)profile(account);},onStatus(message){const status=visiblePage('profile')?.querySelector('.form-status');if(status){status.textContent=message;status.hidden=!message;}}});
window.addEventListener('pagehide',()=>googleLogin.destroy());
render({ focus: false });
const initialAccount = api("me").then(applyAccount).catch(() => {
  googleEnabled = false;
}).finally(() => {
  const account = visiblePage("profile");
  if (account) profile(account);
});
