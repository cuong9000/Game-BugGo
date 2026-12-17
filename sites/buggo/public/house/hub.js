import { getSiteAudio } from "../audio/audio-manager.js";
import { games, icon, setting } from "../ui.js";
import { houseRooms } from "./rooms.js";
import { houseState as state } from "./states.js";
import {preloadGame} from '../framework/game-preload.js';
import {gameLoading} from '../framework/game-loading.js';
import {createExitConfirm} from '../framework/exit-confirm.js';

const rooms = houseRooms.map(room => ({ ...room, game: games.find(game => game.id === room.id) }));
const byId = new Map(rooms.map(room => [room.id, room]));
const playable = rooms.find(room => room.id === "hungry-gecko" && room.game.status === "active")
  ?? rooms.find(room => room.game.status === "active");
const ambientKey = "buggo.house.ambient";
const themeKey = "buggo.house.theme";
const moonIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 2a10 10 0 1 0 11 12.2A8.4 8.4 0 0 1 11 2Z"/><path d="m17 1 1.2 3.7L22 6l-3.8 1.3L17 11l-1.3-3.7L12 6l3.7-1.3Z"/></svg>`;
const sunIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2.6M12 20.4V23M1 12h2.6M20.4 12H23M4.2 4.2l1.9 1.9m11.8 11.8 1.9 1.9m0-15.6-1.9 1.9M6.1 17.9l-1.9 1.9" stroke="currentColor" stroke-linecap="round"/></svg>`;
let passedWelcome = false;
const gear = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 2-.6 2.9-1.8 1-2.8-.9-2 3.4L5 10.5v2L2.8 15l2 3.4 2.8-.9 1.8 1 .6 3h4l.6-3 1.8-1 2.8.9 2-3.4-2.2-2.5v-2l2.2-2.1-2-3.4-2.8.9-1.8-1L14 2Z"/><circle cx="12" cy="12" r="3"/></svg>`;

function tool(command, label, glyph, extra = "") {
  return `<button type="button" class="hub-tool ${extra}" data-hud="${command}" aria-label="${label}" title="${label}">${glyph}</button>`;
}

function content() {
  return `<section class="hub-stage" data-house-state="${state.loading}" aria-label="Thế giới 3D BugGO">
    <div class="hub-surface" data-house-surface tabindex="0" role="group" aria-label="Chọn phòng trong ngôi nhà 3D" aria-describedby="hub-keys"></div>
    <span id="hub-keys" class="sr-only">Dùng các phím mũi tên để đổi phòng, Enter để vào phòng, dấu cộng và dấu trừ để thu phóng.</span>
    <div class="hub-room-label" data-house-label hidden aria-hidden="true"><span></span><strong></strong></div>
    <div class="hub-hud">
      <img class="hub-logo" src="/assets/buggo-logo.png" width="180" height="60" alt="BugGO">
      <div class="hub-tools" role="group" aria-label="Tiện ích">
        ${tool("theme", "Chế độ ban đêm", moonIcon)}
        ${tool("sound", "Tắt âm thanh", icon("sound", 22))}
        ${tool("leaderboard", "Bảng xếp hạng", icon("trophy", 23))}
        ${tool("profile", "Tài khoản", icon("user", 22))}
        ${tool("settings", "Cài đặt", gear)}
      </div>
    </div>
    ${tool("home", "Về toàn cảnh ngôi nhà", icon("home", 23), "hub-home")}
    <button type="button" class="hub-tool hub-game-pause" data-hud="pause" aria-label="Tạm dừng" title="Tạm dừng" hidden>${icon("pause", 23)}</button>
    <div class="hub-game-screen" data-hub-game hidden>
      <div class="hub-game-slot" data-hub-game-host></div>
    </div>
    <div class="hub-notice" data-house-notice role="status">
      <span class="hub-spinner" aria-hidden="true"></span><p>Đang mở ngôi nhà 3D…</p>
    </div>
    <div class="sr-only" role="status" data-house-feedback></div>
    <dialog class="hub-room-popup" data-room-popup aria-labelledby="hub-popup-title" aria-describedby="hub-popup-status"></dialog>
    <dialog class="hub-settings" data-hub-settings aria-labelledby="hub-settings-title">
      <h2 id="hub-settings-title" class="platform-title-art"><img src="/assets/platform-titles/settings-v1.webp" alt="Cài đặt" width="1080" height="360"></h2>
      <button class="hub-setting" type="button" role="switch" aria-checked="true" data-hud="ambient">
        <span>Chuyển động môi trường</span><span class="hub-switch" aria-hidden="true"></span>
      </button>
      <h3>Điều khiển</h3>
      <p>Kéo để xoay, cuộn hoặc chụm hai ngón tay để thu phóng. Trên điện thoại, chạm phòng rồi chạm nút tam giác để chơi.</p>
      <p>Dùng phím mũi tên để chọn phòng và Enter để mở.</p>
      <footer class="platform-popup-footer"><button type="button" class="button platform-exit" data-hud="close-settings">${icon('exit',22)}<span>Thoát</span></button></footer>
    </dialog>
  </section>`;
}

export function mountHub(container, { startGame, openPanel, paintSound, toggleSound, directPlay = false, onReturnHub, onHousePhase }) {
  container.innerHTML = content();
  const stage = container.firstElementChild;
  const surface = stage.querySelector("[data-house-surface]");
  const keys = stage.querySelector("#hub-keys");
  const notice = stage.querySelector("[data-house-notice]");
  const feedback = stage.querySelector("[data-house-feedback]");
  const label = stage.querySelector("[data-house-label]");
  const sound = stage.querySelector('[data-hud="sound"]');
  const theme = stage.querySelector('[data-hud="theme"]');
  const returnButton = stage.querySelector('[data-hud="home"]');
  const pauseButton = stage.querySelector('[data-hud="pause"]');
  const gameScreen = stage.querySelector("[data-hub-game]");
  const host = stage.querySelector("[data-hub-game-host]");
  const popup = stage.querySelector("[data-room-popup]");
  const settings = stage.querySelector("[data-hub-settings]");
  const ambientSwitch = settings.querySelector('[data-hud="ambient"]');
  const abort = new AbortController();
  const { signal } = abort;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointers = new Set();
  let phase = state.loading;
  let ambient = setting(ambientKey) !== "false";
  let night = setting(themeKey) === "night";
  let dragging;
  let chosen;
  let interiorReady = false;
  let highlighted;
  let keyboardRoom = playable;
  let view;
  let stopGame;
  let gameSession;
  let fallback = false;
  let ignoreSelectionUntil=0;
  let exitPaused=false;
  const exitConfirm=createExitConfirm(stage,{signal,
    onContinue(){if(exitPaused)stopGame?.resume?.();exitPaused=false;},
    async onSave(){if(stopGame?.getExitState?.()?.active)await stopGame?.saveAndExit?.();if(!signal.aborted){exitPaused=false;home();}}
  });
  function requestHome(){
    if(phase!==state.gameplay){home();return;}
    if(exitConfirm.open)return;
    const info=stopGame?.getExitState?.()??{active:false};
    exitPaused=Boolean(stopGame?.pause?.());exitConfirm.show({guest:info.guest});
  }

  function setPhase(value, announcement = "") {
    phase = value;
    if(value===state.gate||value===state.enteringGate||value===state.overview){
      if(!navigator.connection?.saveData)for(const game of games)void preloadGame(game).catch(()=>{});
    }

    stage.dataset.houseState = value;
    onHousePhase?.(value);
    if (value !== state.gameplay) pauseButton.hidden = true;
    returnButton.hidden = value === state.gameplay && chosen?.game.id === 'crazy-fly';
    const atGate = value === state.gate;
    theme.hidden = fallback || !(atGate || value === state.overview);
    surface.tabIndex = (atGate || value === state.overview) && !fallback ? 0 : -1;
    surface.setAttribute("aria-label", atGate ? "Mở cổng chào BugGO" : "Chọn phòng trong ngôi nhà 3D");
    keys.textContent = atGate
      ? "Nhấn Enter hoặc phím cách để mở cổng."
      : "Dùng các phím mũi tên để đổi phòng, Enter để vào phòng, dấu cộng và dấu trừ để thu phóng.";
    const moving = value === state.enteringGate || value === state.focus || value === state.returning ||
      (value === state.interior && !interiorReady);
    returnButton.title = value===state.overview ? "Về cửa chính" : "Về toàn cảnh ngôi nhà";
    returnButton.setAttribute("aria-label",returnButton.title);
    returnButton.disabled = value === state.loading || moving;
    for (const button of stage.querySelectorAll(".hub-tools button:not([data-hud=sound])")) button.disabled = moving;
    if (value !== state.overview) label.hidden = true;
    if (announcement) feedback.textContent = announcement;
  }

  function gateHit(event) {
    return view?.pickGate(event.clientX, event.clientY);
  }

  function markGate(active) {
    surface.toggleAttribute("data-gate-hit", active);
    view?.setGateHover(active);
  }

  function openWelcome() {
    if (signal.aborted || phase !== state.gate) return;
    markGate(false);
    setPhase(state.enteringGate, "Đang mở cổng chào BugGO");
    view.enterWelcome(() => {
      if (signal.aborted) return;
      passedWelcome = true;
      setPhase(state.overview, "Toàn cảnh ngôi nhà BugGO");
      if (surface.matches(":focus-visible")) highlight(keyboardRoom, true);
    });
  }

  function highlight(room, announce = false) {
    if (phase !== state.overview || highlighted === room) return;
    highlighted = room;
    view?.highlight(room);
    label.hidden = !room;
    if (!room) return;
    getSiteAudio().roomCue();
    label.querySelector("span").textContent = room.game.room;
    label.querySelector("strong").textContent = room.game.name;
    if (announce) feedback.textContent = room.game.room + ". " + room.game.name;
  }

  function pick(event) {
    return byId.get(view?.pick(event.clientX, event.clientY)?.id);
  }

  function projectLabel(point) {
    if (!highlighted || phase !== state.overview) return;
    label.hidden = !point;
    if (!point) return;
    const half = label.offsetWidth / 2;
    const left = Math.max(half + 10, Math.min(point.x, stage.clientWidth - half - 10));
    const top = Math.max(label.offsetHeight + 72, Math.min(point.y, stage.clientHeight - 26));
    label.style.transform = `translate(${left}px, ${top}px) translate(-50%, -100%)`;
    return { x:left, y:top-label.offsetHeight/2, width:half*2, height:label.offsetHeight };
  }

  function updateAmbient() {
    ambientSwitch.setAttribute("aria-checked", String(ambient && !reduced.matches));
    ambientSwitch.disabled = reduced.matches;
    view?.setAmbient(ambient);
  }

  function pauseFrame() {
    stopGame?.pause?.();
  }

  function showPanel(name, gameId) {
    pauseFrame();
    openPanel(name, () => {
      if (phase === state.overview) select(playable);
    }, gameId);
  }

  async function play() {
    if (signal.aborted || phase !== state.interior) return;
    setPhase(state.gameplay, chosen.game.name);
    const session = new AbortController();
    gameSession = session;
    gameScreen.classList.toggle("hub-game-fallback", !view);
    gameScreen.hidden = false;
    if (!returnButton.hidden) returnButton.focus({ preventScroll: true });
    const slot = document.createElement("div");
    slot.className = "hub-game-slot";
    slot.innerHTML = gameLoading();
    host.replaceChildren(slot);
    try {
      const onGamePhase = value => {
        if (session.signal.aborted || phase !== state.gameplay) return;
        returnButton.hidden = (chosen.game.id === 'crazy-fly' && value !== 'playing') || ['ready','menu','paused','starting','ended','GAME_OVER','over','lost','result'].includes(value);
        // Muỗi đột kích uses the same external House pause control as the
        // other games. Its in-game HUD remains compact and does not duplicate
        // the control.
        pauseButton.hidden = value !== "playing" && value !== "paused";
        pauseButton.disabled = pauseButton.hidden || value !== "playing";
        if (view && !pauseButton.hidden && value === "playing" && !document.querySelector("dialog[open]")) {
          pauseButton.focus({ preventScroll: true });
        }
      };
      const cleanup = await startGame(slot, view, requestHome, showPanel, session.signal, reduced, onGamePhase, chosen.game.id);
      if (signal.aborted || session.signal.aborted || phase !== state.gameplay || !slot.isConnected) cleanup?.();
      else stopGame = cleanup;
    } catch {
      if (!session.signal.aborted && slot.isConnected) slot.innerHTML = '<p role="status">Chưa mở được màn chơi. Hãy về ngôi nhà rồi thử lại.</p>';
    }
  }

  function arrive() {
    if (signal.aborted || phase !== state.interior) return;
    interiorReady = true;
    if (chosen.game.status === "active") {
      void play();
      return;
    }
    setPhase(state.interior);
    const { room, name, icon: glyph } = chosen.game;
    popup.innerHTML = `<span class="hub-popup-icon" style="--room-tint:${chosen.color}">${icon(glyph, 30)}</span>
      <p class="hub-popup-place">${room}</p>
      <h2 id="hub-popup-title">${name}</h2>
      <p class="hub-popup-status" id="hub-popup-status">Trò chơi đang được phát triển.</p>
      <button class="button button-primary" type="button" data-hud="home" autofocus>${icon("exit", 19)} Thoát ra</button>`;
    popup.showModal();
  }

  function select(room) {
    if (phase !== state.overview || !room || performance.now()<ignoreSelectionUntil) return;
    chosen = room;
    void preloadGame(room.game).catch(()=>{});
    interiorReady = false;
    keyboardRoom = room;
    surface.removeAttribute("data-room-hit");
    highlight(null);
    notice.hidden = true;
    setPhase(state.focus, "Đang vào " + room.game.room.toLocaleLowerCase("vi"));
    if (view) {
      view.enter(room, () => setPhase(state.interior), arrive);
    } else {
      setPhase(state.interior);
      arrive();
    }
  }

  function home() {
    if (phase === state.overview) {
      if (view) {
        highlight(null);
        setPhase(state.returning);
        view.enterWelcome(() => {
          passedWelcome = false;
          setPhase(state.gate,"Cửa chính BugGO");
        }, true);
      }
      return;
    }
    if ((phase !== state.interior || !interiorReady) && phase !== state.gameplay) return;
    setPhase(state.returning, "Đang về toàn cảnh ngôi nhà");
    if (popup.open) popup.close();
    gameSession?.abort();
    stopGame?.();
    stopGame = null;
    host.replaceChildren();
    gameScreen.hidden = true;
    const finish = () => {
      if (signal.aborted) return;
      // A fast second tap on Save & Exit must not fall through to a room once
      // reduced-motion navigation has already returned to the House.
      ignoreSelectionUntil=performance.now()+250;
      chosen = null;
      setPhase(state.overview, "Toàn cảnh ngôi nhà BugGO");
      if (directPlay) {
        directPlay = false;
        onReturnHub?.();
      }
      if (fallback) showFallback();
      else if (document.activeElement === returnButton || document.activeElement === document.body) {
        surface.focus({ preventScroll: true });
      }
    };
    if (view) view.leave(finish);
    else finish();
  }

  function showFallback() {
    const wasPlaying = phase === state.gameplay;
    if (wasPlaying) {
      gameSession?.abort();
      stopGame?.();
      stopGame = null;
    }
    view?.destroy();
    view = null;
    fallback = true;
    if (signal.aborted || popup.open) return;
    if (wasPlaying || directPlay) {
      setPhase(state.overview);
      select(playable);
      return;
    }
    notice.classList.add("hub-fallback");
    notice.innerHTML = `<p>Chưa mở được ngôi nhà 3D.</p>
      <button type="button" class="button button-primary" data-hud="fallback-play">${icon("play", 19)} Chơi Tắc kè</button>
      <button type="button" class="button button-quiet" data-hud="retry">Thử lại</button>`;
    notice.hidden = false;
    setPhase(state.overview);
  }

  async function loadScene() {
    fallback = false;
    notice.classList.remove("hub-fallback");
    notice.innerHTML = '<span class="hub-spinner" aria-hidden="true"></span><p>Đang mở ngôi nhà 3D…</p>';
    notice.hidden = false;
    setPhase(state.loading);
    try {
      const { createHouseView } = await import("./view.js");
      if (signal.aborted) return;
      const startAtGate = !passedWelcome && !directPlay;
      view = await createHouseView(surface, { signal, reduced, onLoss: showFallback, projectLabel, startAtGate, night });
      if (signal.aborted || !view) return;
      notice.hidden = true;
      setPhase(startAtGate ? state.gate : state.overview,
        startAtGate ? "Cổng chào BugGO. Chạm nút tam giác hoặc nhấn Enter để mở." : "Toàn cảnh ngôi nhà BugGO");
      updateAmbient();
      if (directPlay) {
        passedWelcome = true;
        select(playable);
      }
    } catch (error) {
      console.error(error);
      showFallback();
    }
  }

  function moveKeyboard(direction) {
    const index = rooms.indexOf(keyboardRoom);
    const column = index % 3;
    const row = Math.floor(index / 3);
    const shifts = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const [dx, dy] = shifts[direction];
    keyboardRoom = rooms[Math.min(1, Math.max(0, row + dy)) * 3 + (column + dx + 3) % 3];
    highlight(keyboardRoom, true);
  }

  function paintTheme() {
    theme.innerHTML = night ? sunIcon : moonIcon;
    theme.setAttribute("aria-pressed", String(night));
    theme.title = night ? "Chuyển sang ban ngày" : "Chuyển sang ban đêm";
  }

  stage.addEventListener("click", event => {
    const action = event.target.closest("[data-hud]")?.dataset.hud;
    if (action === "home") requestHome();
    else if (action === "pause") pauseFrame();
    else if (action === "sound") toggleSound(event);
    else if (action === "theme" && view && (phase === state.gate || phase === state.overview)) {
      night = !night;
      setting(themeKey, night ? "night" : "day");
      paintTheme();
      view.setNight(night);
    }
    else if (action === "leaderboard" || action === "profile") showPanel(action);
    else if (action === "settings") {
      pauseFrame();
      settings.showModal();
    } else if (action === "close-settings") settings.close();
    else if (action === "ambient") {
      ambient = !ambient;
      setting(ambientKey, ambient);
      updateAmbient();
    } else if (action === "fallback-play") select(playable);
    else if (action === "retry") void loadScene();
  }, { signal });

  window.addEventListener("buggo:sound", () => paintSound(sound), { signal });
  reduced.addEventListener("change", updateAmbient, { signal });
  popup.addEventListener("close", () => {
    if (phase === state.interior && chosen !== playable) home();
  }, { signal });

  surface.addEventListener("focus", () => {
    if (!surface.matches(":focus-visible")) return;
    if (phase === state.gate) markGate(true);
    else highlight(keyboardRoom, true);
  }, { signal });
  surface.addEventListener("blur", () => {
    highlight(null);
    if (phase === state.gate) markGate(false);
  }, { signal });
  surface.addEventListener("keydown", event => {
    if (phase === state.gate && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openWelcome();
      return;
    }
    if (phase !== state.overview || !view) return;
    if (event.key.startsWith("Arrow")) moveKeyboard(event.key);
    else if (event.key === "Enter" || event.key === " ") select(keyboardRoom);
    else if (event.key === "+" || event.key === "=") view.zoom(.88);
    else if (event.key === "-") view.zoom(1.14);
    else return;
    event.preventDefault();
  }, { signal });

  surface.addEventListener("pointerdown", event => {
    if ((phase !== state.overview && phase !== state.gate) || event.button !== 0) return;
    pointers.add(event.pointerId);
    if (pointers.size === 1) dragging = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    else if (dragging) dragging.moved = true;
    if (phase === state.gate) {
      markGate(Boolean(gateHit(event)));
      view.pressGate(Boolean(gateHit(event)));
    }
  }, { signal });
  surface.addEventListener("pointermove", event => {
    if (phase !== state.overview && phase !== state.gate) return;
    if (dragging && Math.hypot(event.clientX - dragging.x, event.clientY - dragging.y) > 7) dragging.moved = true;
    if (phase === state.gate) {
      if (event.pointerType !== "touch" || pointers.size) markGate(Boolean(gateHit(event)));
      return;
    }
    if (!pointers.size && event.pointerType !== "touch") {
      const room = pick(event);
      surface.toggleAttribute("data-room-hit", Boolean(room));
      highlight(room);
    }
  }, { signal });
  surface.addEventListener("pointerleave", event => {
    markGate(false);
    surface.removeAttribute("data-room-hit");
    if (!surface.matches(":focus-visible") && event.pointerType!=="touch") highlight(null);
  }, { signal });
  window.addEventListener("pointerup", event => {
    if (!pointers.delete(event.pointerId) || dragging?.id !== event.pointerId) return;
    const selectRoom = !dragging.moved && surface.contains(event.target);
    dragging = null;
    if (phase === state.gate) {
      view.pressGate(false);
      if (selectRoom && gateHit(event)) openWelcome();
      else markGate(false);
    } else if (selectRoom && phase===state.overview) {
      const room=pick(event);
      if (event.pointerType!=="touch" || (highlighted && view.hitPlay(event.clientX,event.clientY))) select(room);
      else highlight(room);
    }
  }, { signal });
  window.addEventListener("pointercancel", event => {
    pointers.delete(event.pointerId);
    if (dragging?.id === event.pointerId) dragging = null;
    if (phase === state.gate) {view.pressGate(false);markGate(false);}
  }, { signal });

  paintSound(sound);
  paintTheme();
  updateAmbient();
  void loadScene();

  return () => {

    abort.abort();
    if (popup.open) popup.close();
    if (settings.open) settings.close();
    gameSession?.abort();
    stopGame?.();
  };
}
