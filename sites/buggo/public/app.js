import { action, activeGame, activePath, avatar, avatars, bestScore, games, icon, safe, setting } from "./ui.js";
import { mountHub } from "./house/hub.js";
import { houseState } from "./house/states.js";
import { AUDIO_STATE, getSiteAudio, SOUND_KEY } from "./audio/audio-manager.js";
import { PROGRESSION_RULES } from "./gameplay/levels.js";
import { BEE_PENALTY_SECONDS, BONUS_BEE_PENALTY } from "./gameplay/round-state.js";

const main = document.querySelector("#main");
const dialog = document.querySelector("#dialog");
const soundButton = document.querySelector("#sound");
const accountLink = document.querySelector("#account-link");
let user = null;
let activeRoute = "";
let cleanupHub;
let period = "week";
let registering = false;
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
  const options = { method, signal: AbortSignal.timeout(5000) };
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
  accountLink.textContent = user ? "Hồ sơ" : "Đăng nhập";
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
  if (!pending || !user) return null;
  const submitting = pending;
  const result = await api("scores", "POST", submitting);
  if (pending === submitting) setPending(null);
  return result;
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
    if (!round) return { label: "Lượt ngoại tuyến · Điểm được lưu trên thiết bị." };
    setPending(round);
    if (!user) return { label: "Đăng nhập để lưu lượt săn vào bảng xếp hạng.", guest: true };
    try {
      return { label: "Đã lưu điểm vào tài khoản.", result: await savePending() };
    } catch (error) {
      return { label: error.message, retry: true };
    }
  }
};

function openHubPanel(name, play) {
  openDialog(closeButton() + '<div data-hub-panel="' + name + '"></div>');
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
    startGame: async (container, view, onReturnHome, onPanel, signal, reduced, onGamePhase) => {
      const options = { ...gameOptions, inHub: true, onReturnHome, onPanel, signal, reduced, onGamePhase };
      if (view) {
        const { mountArena } = await import("./house/arena.js");
        if (container.isConnected && !signal.aborted) return mountArena(container, view, options);
      } else {
        const { mountGame } = await import("./game.js");
        if (container.isConnected && !signal.aborted) return mountGame(container, options);
      }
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
  return `<div class="page-intro"><div class="dialog-symbol lime">${icon(glyph, 38)}</div><h1${panel ? ' id="dialog-title"' : ""}>${title}</h1><p>${copy}</p></div>`;
}

const periods = { week: "Tuần này", month: "Tháng này", all: "Tất cả" };
function rankingRow(entry) {
  return `<li class="ranking-row">
    <span class="rank-number ${entry.rank <= 3 ? "podium-" + entry.rank : ""}">${entry.rank}</span>
    ${avatar(entry.name, entry.avatar)}
    <strong>${safe(entry.name)}${entry.id === user?.id ? ' <small class="tag">Bạn</small>' : ""}</strong>
    <b>${entry.score} <small>điểm</small></b></li>`;
}

async function updateRanking(root = main) {
  const target = root.querySelector("#ranking-content");
  const selected = period;
  root.querySelectorAll("[data-period]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.period === selected)));
  target.innerHTML = '<p class="status" role="status">Đang tải bảng xếp hạng…</p>';
  try {
    const { entries, me } = await api("leaderboard?period=" + selected + "&rules=" + PROGRESSION_RULES);
    if (!target.isConnected || selected !== period) return;
    target.innerHTML = entries.length ? `<ol class="ranking-list">${entries.map(rankingRow).join("")}</ol>
      ${me && me.rank > 25 ? `<h2 class="your-rank">Vị trí của bạn</h2><ol class="ranking-list">${rankingRow(me)}</ol>` : ""}` :
      `<div class="empty">${icon("trophy", 38)}<h2>Chưa có điểm trong kỳ này</h2>
      <p>Đăng nhập rồi chơi một lượt để ghi tên trên bảng xếp hạng.</p>${action("Chơi Tắc kè săn mồi", activePath, "primary", "play")}</div>`;
  } catch (error) {
    if (target.isConnected && selected === period) target.innerHTML = `<p class="status" role="status">${safe(error.message)}</p>
      <button class="button button-quiet" type="button" data-rank-retry>Thử lại</button>`;
  }
}

function leaderboard(root = main) {
  root.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("trophy", "Bảng xếp hạng", "Điểm cao của người chơi Tắc kè săn mồi.", root !== main)}
    <div class="sheet"><div class="segmented" role="group" aria-label="Kỳ xếp hạng">
    ${Object.entries(periods).map(([key, label]) => `<button type="button" data-period="${key}">${label}</button>`).join("")}</div>
    <div id="ranking-content"></div></div></section>`;
  updateRanking(root);
}

function auth(root = main) {
  const label = registering ? "Tạo tài khoản" : "Đăng nhập";
  root.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("user", label, "Lưu điểm và xem lại những lượt săn của bạn.", root !== main)}
    <div class="sheet form-sheet">
      ${pending ? '<p class="notice">Bạn có một lượt săn đang chờ lưu điểm.</p>' : ""}
      <form data-auth>
        ${registering ? '<label>Tên hiển thị<input name="name" autocomplete="nickname" minlength="2" maxlength="28" required></label>' : ""}
        <label>Tên đăng nhập<input name="handle" autocomplete="username" minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}" autocapitalize="none" required></label>
        <label>Mật khẩu<input name="password" type="password" autocomplete="${registering ? "new-password" : "current-password"}" minlength="8" maxlength="128" required></label>
        <p class="form-status" role="status"></p>
        <button class="button button-primary" type="submit">${label} ${icon("arrow", 17)}</button>
      </form>
      <button type="button" class="button button-quiet auth-switch" data-auth-switch>${registering ? "Đăng nhập với tài khoản đã có" : "Tạo tài khoản mới"}</button>
      <a class="text-link" href="#${activePath}">Chơi với tư cách khách</a>
    </div></section>`;
}

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

async function showHistory(root = main) {
  const target = root.querySelector("#history");
  try {
    const { entries, best } = await api("history");
    if (!target.isConnected) return;
    target.innerHTML = `<p class="notice">Kỷ lục tài khoản <b>${best} điểm</b></p>` + (entries.length ?
      `<ul class="history-list">${entries.map(entry => `<li><span>${dateFormat.format(entry.playedAt)}${entry.rules === "mvp" ? ' <small class="tag">Luật 60 giây</small>' : ""}</span><span>${entry.caught} ruồi</span><strong>${entry.score} điểm</strong></li>`).join("")}</ul>` :
      `<div class="empty"><h3>Chưa có lượt chơi đã lưu</h3>${action("Chơi Tắc kè săn mồi", activePath, "quiet", "play")}</div>`);
  } catch (error) {
    if (target.isConnected) target.textContent = error.message;
  }
}

function profile(root = main) {
  if (!user) return auth(root);
  root.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("user", "Hồ sơ người chơi", "Thông tin và lịch sử săn ruồi của bạn.", root !== main)}
    <div class="sheet form-sheet profile">
      <div class="profile-head">${avatar(user.name, user.avatar)}<div><h2>${safe(user.name)}</h2><p>@${safe(user.handle)}</p></div></div>
      <form data-profile>
        <label>Tên hiển thị<input name="name" autocomplete="nickname" minlength="2" maxlength="28" value="${safe(user.name)}" required></label>
        <label>Ảnh đại diện<select name="avatar">${Object.entries(avatars).map(([key, label]) => `<option value="${key}" ${key === user.avatar ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <p class="form-status" role="status"></p>
        <button class="button button-primary" type="submit">Lưu hồ sơ</button>
      </form>
      <div class="actions">
        ${pending ? '<button type="button" class="button button-quiet" data-save-score>Lưu điểm lượt gần nhất</button>' : ""}
        <button type="button" class="button button-quiet" data-logout>Đăng xuất</button>
      </div>
      <p id="profile-status" class="form-status" role="status"></p>
    </div>
    <section class="sheet history"><h2>Lịch sử chơi</h2><div id="history" role="status">Đang tải lịch sử…</div></section>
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
  else if (path === "/profile") profile();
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
  const root = eventRoot(event.target);
  if (!root) return;
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.hasAttribute("data-rules")) openRules();
  if (target.dataset.period || target.hasAttribute("data-rank-retry")) {
    period = target.dataset.period || period;
    updateRanking(root);
  }
  if (target.hasAttribute("data-auth-switch")) {
    registering = !registering;
    auth(root);
    root.querySelector("input").focus();
  }
  if (target.hasAttribute("data-logout") || target.hasAttribute("data-save-score")) {
    const message = root.querySelector("#profile-status");
    target.disabled = true;
    try {
      if (target.hasAttribute("data-logout")) {
        await api("logout", "POST", {});
        user = null;
        registering = false;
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

document.addEventListener("submit", async event => {
  const form = event.target;
  const root = eventRoot(form);
  if (!root) return;
  if (!form.matches("[data-auth], [data-profile]")) return;
  event.preventDefault();
  const message = form.querySelector(".form-status");
  const submit = form.querySelector("[type=submit]");
  const editing = form.hasAttribute("data-profile");
  submit.disabled = true;
  message.textContent = editing ? "Đang lưu hồ sơ…" : "Đang kết nối…";
  try {
    const path = editing ? "profile" : registering ? "register" : "login";
    const data = await api(path, editing ? "PATCH" : "POST", Object.fromEntries(new FormData(form)));
    user = data.user;
    updateAccount();
    if (visiblePage("profile") === root) {
      profile(root);
      if (editing) root.querySelector("#profile-status").textContent = "Đã cập nhật hồ sơ.";
    }
    if (!editing && pending) {
      let status;
      try {
        const saved = await savePending();
        status = saved ? `Đã lưu ${saved.score} điểm · Hạng ${saved.rank}.` : "";
      } catch (error) {
        status = error.message;
      }
      if (visiblePage("profile") === root && user?.id === data.user.id) {
        profile(root);
        root.querySelector("#profile-status").textContent = status;
      }
    }
  } catch (error) {
    if (message.isConnected) message.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

window.addEventListener("hashchange", () => {
  if (location.hash === "#main") {
    history.replaceState(null, "", "#"+(activeRoute || "/"));
    main.focus();
  } else render();
});

render({ focus: false });
api("me").then(data => {
  if (user) return;
  user = data.user;
  updateAccount();
  const account = visiblePage("profile");
  if (user && account && !account.querySelector("form:focus-within")) profile(account);
  const ranking = visiblePage("leaderboard");
  if (user && ranking) updateRanking(ranking);
}).catch(() => {});
