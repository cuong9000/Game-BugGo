import { action, activeGame, activePath, avatar, avatars, bestScore, card, games, icon, safe, setting } from "./ui.js";

const main = document.querySelector("#main");
const dialog = document.querySelector("#dialog");
const soundButton = document.querySelector("#sound");
const accountLink = document.querySelector("#account-link");
let user = null;
let activeRoute = "";
let cleanupGame;
let cleanupHeroMotion;
let renderId = 0;
let period = "week";
let registering = false;
let muted = setting("tac-ke-bat-ruoi.muted") === "true";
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

soundControl(soundButton);
soundButton.addEventListener("click", () => {
  muted = !muted;
  setting("tac-ke-bat-ruoi.muted", muted);
  soundControl(soundButton);
  window.dispatchEvent(new Event("buggo:sound"));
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
    <li><span>${icon("target")}</span><div><strong>Nhắm vào ruồi</strong><p>Chạm hoặc bấm vào vùng săn để tắc kè phóng lưỡi. Canh trước hướng ruồi đang bay.</p></div></li>
    <li><span>${icon("star")}</span><div><strong>Ruồi hiếm được 30 điểm</strong><p>Ruồi thường được 10 điểm. Từ 100 điểm, ruồi xuất hiện thường xuyên hơn và bay nhanh hơn.</p></div></li>
    <li><span>${icon("clock")}</span><div><strong>Bắt đồng hồ để thêm 5 giây</strong><p>Mỗi lượt bắt đầu với 45 giây. Nhấn Esc trong màn chơi để tạm dừng hoặc chơi tiếp.</p></div></li>
  </ol>`;
}

function gameHero() {
  return `<section class="hero hero--game" data-enter aria-labelledby="hero-title">
    <div class="hero-art"><img src="${activeGame.art}" width="1536" height="1024" alt="Tắc kè xanh phóng lưỡi bắt ruồi trong phòng tắm" fetchpriority="high"></div>
    <div class="hero-copy">
      <p class="hero-tag"><span></span> PHÒNG TẮM <b>·</b> ARCADE</p>
      <h1 id="hero-title">Tắc kè<br> <em>săn mồi</em></h1>
      <p class="hero-description">Ruồi bay khắp phòng tắm. Bắt ruồi ghi điểm và chạm vào đồng hồ để kéo dài lượt săn.</p>
      <div class="actions">${action("Vào màn chơi", activePath + "/play", "primary", "play")}
        <button class="button button-ghost" data-rules type="button">${icon("target")} Cách chơi</button>
      </div>
      <ul class="hero-facts"><li>${icon("clock", 17)} 45 giây ban đầu</li><li>${icon("star", 17)} 10–30 điểm / ruồi</li></ul>
    </div>
  </section>`;
}

function gameList() {
  return `<section class="house" aria-labelledby="house-title">
    <div class="section-heading">
      <div><p class="eyebrow">${icon("home", 17)} BUGGO HOUSE</p>
      <h1 id="house-title">Danh sách trò chơi</h1>
      <p>Chọn một căn phòng để xem trò chơi bên trong.</p></div>
      <span class="room-count">${icon("home", 16)} ${games.length} căn phòng</span>
    </div>
    <div class="room-grid">${games.map(game => card(game)).join("")}</div>
  </section>`;
}

function home() {
  main.innerHTML = `<div class="home-page">
    <section class="world-hero" data-hero-motion aria-labelledby="world-title">
      <div class="wrap world-hero-layout">
        <div class="world-copy">
          <h1 id="world-title">Khám phá <em>ngôi nhà BugGO</em></h1>
          <p>Mỗi căn phòng có một trò chơi. Ghé phòng tắm để thử tài săn ruồi cùng tắc kè!</p>
          <div class="world-actions">
            ${action("Chơi Tắc kè", activePath + "/play", "primary", "play")}
            <button class="button button-ghost" data-explore type="button">${icon("down")} Xem các phòng</button>
          </div>
          <button class="world-rules text-link" data-rules type="button">${icon("target", 18)} Cách chơi</button>
        </div>
        <div class="world-art hero-motion-stage">
          <picture>
            <source srcset="/assets/buggo-hero-characters.webp" type="image/webp">
            <img src="/assets/buggo-hero-characters.png" width="1140" height="760" alt="Sáu nhân vật 3D của BugGO gồm tắc kè, chuột, kiến, ruồi, nhện và gián" fetchpriority="high">
          </picture>
        </div>
      </div>
    </section>
    <section class="wrap world-rooms" aria-labelledby="world-rooms-title">
      <div class="world-rooms-heading">
        <h2 id="world-rooms-title" tabindex="-1">Sáu căn phòng</h2>
        <p>Chọn một căn phòng để xem trò chơi bên trong.</p>
      </div>
      <div class="room-grid">${games.map(game => card(game, `/assets/rooms/${game.id}.webp`)).join("")}</div>
    </section>
  </div>`;
  cleanupHeroMotion = window.BugGOHeroMotion?.mount(main.querySelector("[data-hero-motion]"));
}

function detail() {
  main.innerHTML = `<div class="wrap detail-page">
    <a class="back-link" href="#/games">${icon("back", 18)} Danh sách trò chơi</a>
    ${gameHero()}
    <section class="detail-bottom"><div><h2>Cách chơi</h2>${rules()}</div>
      <aside class="record-panel">${icon("trophy", 33)}<h2>Kỷ lục trên máy</h2>
        <strong>${bestScore()} <small>điểm</small></strong>
        ${action("Xem bảng xếp hạng", "/leaderboard", "quiet", "up")}</aside>
    </section></div>`;
}

function pageIntro(glyph, title, copy) {
  return `<div class="page-intro"><div class="dialog-symbol lime">${icon(glyph, 38)}</div><h1>${title}</h1><p>${copy}</p></div>`;
}

const periods = { week: "Tuần này", month: "Tháng này", all: "Tất cả" };
function rankingRow(entry) {
  return `<li class="ranking-row">
    <span class="rank-number ${entry.rank <= 3 ? "podium-" + entry.rank : ""}">${entry.rank}</span>
    ${avatar(entry.name, entry.avatar)}
    <strong>${safe(entry.name)}${entry.id === user?.id ? ' <small class="tag">Bạn</small>' : ""}</strong>
    <b>${entry.score} <small>điểm</small></b></li>`;
}

async function updateRanking() {
  const target = main.querySelector("#ranking-content");
  const selected = period;
  main.querySelectorAll("[data-period]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.period === selected)));
  target.innerHTML = '<p class="status" role="status">Đang tải bảng xếp hạng…</p>';
  try {
    const { entries, me } = await api("leaderboard?period=" + selected);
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

function leaderboard() {
  main.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("trophy", "Bảng xếp hạng", "Điểm cao của người chơi Tắc kè săn mồi.")}
    <div class="sheet"><div class="segmented" role="group" aria-label="Kỳ xếp hạng">
    ${Object.entries(periods).map(([key, label]) => `<button type="button" data-period="${key}">${label}</button>`).join("")}</div>
    <div id="ranking-content"></div></div></section>`;
  updateRanking();
}

function auth() {
  const label = registering ? "Tạo tài khoản" : "Đăng nhập";
  main.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("user", label, "Lưu điểm và xem lại những lượt săn của bạn.")}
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

async function showHistory() {
  const target = main.querySelector("#history");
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

function profile() {
  if (!user) return auth();
  main.innerHTML = `<section class="wrap narrow page">
    ${pageIntro("user", "Hồ sơ người chơi", "Thông tin và lịch sử săn ruồi của bạn.")}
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
  showHistory();
}

function routePath() {
  return location.hash.startsWith("#/") ? location.hash.slice(1) : (location.pathname.replace(/\/$/, "") || "/");
}

function navigate(path) {
  if (routePath() !== path) location.hash = path;
  else if (activeRoute !== path) render();
}

async function render({ focus = true } = {}) {
  const path = routePath();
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
  cleanupHeroMotion?.();
  cleanupHeroMotion = null;
  cleanupGame?.();
  cleanupGame = null;
  const id = ++renderId;
  activeRoute = path;
  const playing = path === activePath + "/play";
  document.body.classList.toggle("game-route", playing);
  document.querySelectorAll("[data-nav]").forEach(link => {
    const key = path.startsWith("/game/") ? "/games" : path;
    if (link.dataset.nav === key) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (path === "/") home();
  else if (path === "/games") main.innerHTML = `<div class="wrap list-page">${gameList()}</div>`;
  else if (path === activePath) detail();
  else if (path === "/leaderboard") leaderboard();
  else if (path === "/profile") profile();
  else if (playing) {
    main.innerHTML = '<p class="wrap status" role="status">Đang tải màn chơi…</p>';
    try {
      const { mountGame } = await import("./game.js");
      if (id !== renderId) return;
      cleanupGame = mountGame(main, {
        api, openRules, isMuted: () => muted,
        syncSound: () => {
          muted = setting("tac-ke-bat-ruoi.muted") === "true";
          soundControl(soundButton);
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
      });
    } catch {
      if (id === renderId) main.innerHTML = `<div class="wrap narrow page">${pageIntro("target", "Chưa mở được màn chơi", "Tải lại trang để thử lại.")}${action("Về giới thiệu", activePath, "quiet", "back")}</div>`;
    }
  } else {
    main.innerHTML = `<div class="wrap narrow page">${pageIntro("home", "Căn phòng này chưa có", "Chọn một trò chơi trong ngôi nhà BugGO.")}${action("Về ngôi nhà", "/", "primary", "home")}</div>`;
  }
  if (focus && id === renderId) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

main.addEventListener("click", async event => {
  if (event.defaultPrevented) return;
  const target = event.target.closest("button, a");
  if (!target) return;
  const room = games.find(game => game.id === target.dataset.room);
  if (room?.status === "coming_soon" && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    comingSoon(room);
  }
  if (target.hasAttribute("data-rules")) openRules();
  if (target.hasAttribute("data-explore")) {
    const heading = main.querySelector("#world-rooms-title");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  if (target.dataset.period || target.hasAttribute("data-rank-retry")) {
    period = target.dataset.period || period;
    updateRanking();
  }
  if (target.hasAttribute("data-auth-switch")) {
    registering = !registering;
    auth();
    main.querySelector("input").focus();
  }
  if (target.hasAttribute("data-logout") || target.hasAttribute("data-save-score")) {
    const message = main.querySelector("#profile-status");
    target.disabled = true;
    try {
      if (target.hasAttribute("data-logout")) {
        await api("logout", "POST", {});
        user = null;
        registering = false;
        updateAccount();
        if (activeRoute === "/profile") profile();
      } else {
        await savePending();
        if (activeRoute === "/profile") {
          profile();
          main.querySelector("#profile-status").textContent = "Đã lưu điểm vào tài khoản.";
        }
      }
    } catch (error) {
      if (message.isConnected) message.textContent = error.message;
    } finally {
      target.disabled = false;
    }
  }
});

main.addEventListener("submit", async event => {
  const form = event.target;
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
    if (activeRoute === "/profile") {
      profile();
      if (editing) main.querySelector("#profile-status").textContent = "Đã cập nhật hồ sơ.";
    }
    if (!editing && pending) {
      let status;
      try {
        const saved = await savePending();
        status = saved ? `Đã lưu ${saved.score} điểm · Hạng ${saved.rank}.` : "";
      } catch (error) {
        status = error.message;
      }
      if (activeRoute === "/profile" && user?.id === data.user.id) {
        profile();
        main.querySelector("#profile-status").textContent = status;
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
  if (user && activeRoute === "/profile" && !main.querySelector("form:focus-within")) profile();
  if (user && activeRoute === "/leaderboard") updateRanking();
}).catch(() => {});
