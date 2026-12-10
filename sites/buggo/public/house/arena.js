import {skinForestPanel} from '../framework/forest-panels.js';
import { connectClassic } from "../game.js";
import { icon } from "../ui.js";
import { PROGRESSION_RULES } from "../gameplay/levels.js";
import { createProgressionHud, progressionHudMarkup } from "../gameplay/hud.js";
import {SharedGameHUD,createSharedGameHUD} from '../framework/shared-game-hud.js';
import {START_SECONDS} from '../gameplay/round-state.js';
import { createLevelBadge, levelBadgeMarkup } from "../gameplay/level-badge.js";
import { createGazePointer } from "../gameplay/gecko-gaze.js";
import { createInsectRainEffects, insectRainMarkup } from "../gameplay/insect-rain-effects.js";
import { arenaLayout } from "./arena-layout.js";
import { createArenaIntro } from "./arena-intro.js";
import { bindPauseDialog, pauseDialogMarkup } from "./pause-dialog.js";
import { createGameOver, GAME_OVER, gameOverMarkup } from "./game-over.js";

function interfaceMarkup() {
  return `<div class="forest-panel-backdrop" aria-hidden="true"></div><div class="arena-fx" aria-hidden="true">${'<span hidden></span>'.repeat(6)}</div>
    ${SharedGameHUD({score:0,timer:{timeRemaining:START_SECONDS,waveDuration:START_SECONDS},actions:progressionHudMarkup(),className:'arena-hud',hidden:true})}
    <section class="arena-card arena-intro" data-arena-screen="menu" aria-labelledby="arena-title">
      <h1 id="arena-title">Tắc kè <em>săn mồi</em></h1>
      <p>Chạm hoặc bấm vào vùng săn để phóng lưỡi.<br>Bắt ruồi liên tiếp để tăng combo.<br>Bắt nhầm ong khi săn thường sẽ mất 5 giây.</p>
      <button type="button" class="button button-primary" data-arena-action="start" disabled>${icon("play", 18)} Chơi ngay</button>
    </section>
    ${insectRainMarkup()}
    ${pauseDialogMarkup()}
    ${levelBadgeMarkup()}
    ${gameOverMarkup()}`;
}

export async function mountArena(host, view, options) {
  host.innerHTML = interfaceMarkup();
  const abort = new AbortController();
  const { signal } = abort;
  const stage = host.closest(".hub-stage");
  const pointerGaze = createGazePointer();
  const hud = host.querySelector(".arena-hud");
  const gameHud=createSharedGameHUD(hud,{reducedMotion:()=>options.reduced.matches});
  const paintProgression = createProgressionHud(host.querySelector("[data-progression]"));
  const paintRain = createInsectRainEffects(host);
  const levelBadge = createLevelBadge(host.querySelector("[data-evolution-badge]"));
  const gameOver = createGameOver(host.querySelector("[data-game-over]"), view.createResultPortrait, signal, {restart:()=>start('restart'),exit:options.onReturnHome,ranking:()=>options.onPanel?.('leaderboard','hungry-gecko')});
  const introCard = host.querySelector(".arena-intro");
  skinForestPanel(introCard,null,{gameKey:'gecko',mode:'ready'});
  const intro = createArenaIntro(introCard, view.redrawArena);
  const showPause = bindPauseDialog(host.querySelector("[data-pause-dialog]"), {
    resume: () => start("resume"),
    restart: () => start("restart")
  }, signal);
  const effects = [...host.querySelectorAll(".arena-fx span")];
  const button = key => host.querySelector('[data-arena-action="' + key + '"]');
  const frame = document.createElement("iframe");
  frame.src = "/arena-engine.html?arena=1&progression=1";
  frame.title = "Bộ điều khiển Tắc kè săn mồi";
  frame.hidden = true;
  frame.tabIndex = -1;

  let engine;
  let last = 0;
  let phase;
  let layout;
  let worldTime = 0;
  let reduceDecor = options.reduced.matches;

  const rounds = connectClassic(frame, { ...options, rules: PROGRESSION_RULES, onOutcome: gameOver.announceSave });
  const engineReady = new Promise(resolve => {
    window.addEventListener('message',event=>{
      if(event.origin===location.origin&&event.source===frame.contentWindow&&event.data?.type==='ready'&&frame.contentWindow.buggoArena)resolve(frame.contentWindow.buggoArena);
    },{signal});
    frame.addEventListener("load", () => resolve(frame.contentWindow.buggoArena), { once: true });
  });
  host.append(frame);

  function setPhase(now = performance.now()) {
    if (phase === engine.state) return false;
    const wasOver = phase === GAME_OVER;
    phase = engine.state;
    if (phase === "paused" || phase === GAME_OVER) pointerGaze.clear();
    host.dataset.arenaState = phase;
    introCard.hidden = phase !== "menu";
    showPause(phase === "paused");
    hud.hidden = phase === "menu" || phase === GAME_OVER;
    levelBadge.paint(engine.level, phase !== GAME_OVER);
    if (layout && phase !== GAME_OVER) layout.feetY = levelBadge.feetY(host);
    options.onGamePhase?.(phase);
    if (phase === GAME_OVER) {
      last = 0;
      gameOver.show({...engine.result,level:engine.level}, now);
    } else {
      if (wasOver) gameOver.hide();
      if (phase === "menu" && !document.querySelector("dialog[open]")) button("start").focus({ preventScroll: true });
    }
    return true;
  }

  function paintHud() {
    gameHud.update({score:engine.score,timeRemaining:engine.remaining,waveDuration:Math.max(START_SECONDS,engine.remaining)},performance.now());
    paintProgression(engine, phase === "playing" || phase === "paused");
    levelBadge.paint(engine.level, phase !== GAME_OVER);
  }

  function paintEffects() {
    const active = phase === GAME_OVER ? [] : engine.effects;
    for (const [index, node] of effects.entries()) {
      const effect = active[index];
      if (!effect) {
        if (!node.hidden) node.hidden = true;
        continue;
      }
      const fraction = Math.max(0, (engine.elapsed - effect.start) / .62);
      if (node.textContent !== effect.label) node.textContent = effect.label;
      if (node.hidden) node.hidden = false;
      const drift = options.reduced.matches ? 0 : fraction * 29;
      node.style.transform = "translate3d(" + layout.toScreenX(effect.x) + "px," + (layout.toScreenY(effect.y) - drift) + "px,0) translate(-50%,-110%)";
      node.style.opacity = Math.max(0, 1 - fraction);
    }
  }

  const pause = () => {
    if (engine?.state !== "playing") return false;
    engine.pause();
    last = 0;
    setPhase();
    paintHud();
    view.redrawArena();
    return true;
  };

  function start(command, now = performance.now()) {
    const allowed = { start: ["menu"], restart: [GAME_OVER, "paused"], resume: ["paused"] }[command];
    if (!allowed.includes(engine.state)) return;
    if (command === "resume") engine.resume();
    else{engine.start();gameHud.reset({score:0});}
    if (command === "start") intro.destroy();
    last = now;
    setPhase(now);
    paintHud();
    view.redrawArena();
  }

  const cancelLoad = () => frame.remove();
  options.signal.addEventListener("abort", cancelLoad, { once: true });
  try {
    engine = await Promise.race([
      engineReady,
      new Promise((_, reject) => {
        const timeout = setTimeout(() => reject(new Error("Arena engine timeout")), 6000);
        engineReady.then(() => clearTimeout(timeout));
        options.signal.addEventListener("abort", () => {
          clearTimeout(timeout);
          reject(options.signal.reason);
        }, { once: true });
      })
    ]);
    if (!engine || options.signal.aborted) throw new Error("Arena engine unavailable");

    function sound() { engine.setMuted(options.isMuted()); }
    sound();
    window.addEventListener("buggo:sound", sound, { signal });
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }, { signal });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || event.repeat || event.defaultPrevented ||
          engine.state !== "playing" || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      pause();
    }, { signal });

    host.addEventListener("click", event => {
      const command = event.target.closest("[data-arena-action]")?.dataset.arenaAction;
      if (command === "start") {
        if (engine.state !== "menu" || intro.swallowing) return;
        if (reduceDecor || options.reduced.matches) start("start");
        else {
          engine.primeAudio();
          intro.start(performance.now());
          view.redrawArena();
        }
      } else if (command === "restart") start(command);
      else if (command === "home") options.onReturnHome();
      else if (command === "rules") options.openRules();
      else if (command === "share") void gameOver.share();
    }, { signal });

    function clearPointerGaze() {
      pointerGaze.clear();
      if (engine.state === "menu") view.redrawArena();
    }
    stage.addEventListener("pointermove", event => {
      if ((engine.state !== "menu" && engine.state !== "playing") || event.target.closest("dialog") ||
          (event.pointerType === "touch" && engine.state !== "playing")) return;
      if (pointerGaze.track(event) && engine.state === "menu") view.redrawArena();
    }, { passive: true, signal });
    stage.addEventListener("pointerleave", event => {
      if (event.isPrimary && event.pointerType !== "touch") clearPointerGaze();
    }, { signal });
    stage.addEventListener("pointercancel", event => { if (event.isPrimary) clearPointerGaze(); }, { signal });
    window.addEventListener("blur", clearPointerGaze, { signal });

    stage.addEventListener("pointerdown", event => {
      if (engine.state !== "playing" || !event.isPrimary || event.button !== 0 ||
          event.target.closest("button, a, [data-arena-screen], dialog")) return;
      const { left, top, width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      pointerGaze.track(event);
      const scale = arenaLayout(width, height, engine.width, engine.height);
      engine.aim(scale.toGameX(event.clientX - left), scale.toGameY(event.clientY - top));
      view.redrawArena();
    }, { signal });

    await view.beginArena({
      frame(now, width, height, reduced) {
        reduceDecor = reduced;
        if (!layout || layout.width !== width || layout.height !== height) {
          layout = arenaLayout(width, height, engine.width, engine.height);
          layout.feetY = levelBadge.feetY(host);
        }
        if (engine.state === "menu" && intro.finished(now, reduced)) start("start", now);
        if (engine.state === "playing") {
          if (last) engine.advance(Math.max(0, (now - last) / 1000));
          last = now;
        }
        const changed = setPhase(now);
        const ended = phase === GAME_OVER;
        if (!ended) worldTime = now / 1000;
        paintEffects();
        paintRain(engine.insectRain, engine.targets, engine.effects, engine.elapsed, layout, reduced);
        paintHud();
        const animated = phase === "playing" || (phase === "menu" && !reduced);
        const welcome = phase === "menu" ? intro.sample(now, reduced) : null;
        const gazeTarget = pointerGaze.read(now);
        return { engine, layout, changed, animated, ended, worldTime, welcome, gazeTarget, presenting: gameOver.paint(now, reduced) };
      }
    }, options.signal);
    button("start").disabled = false;
    setPhase();
  } catch (error) {
    abort.abort();
    gameHud.dispose();
    gameOver.destroy();
    intro.destroy();
    rounds.destroy();
    frame.remove();
    throw error;
  } finally {
    options.signal.removeEventListener("abort", cancelLoad);
  }

  const destroy = () => {
    showPause(false);
    abort.abort();
    gameHud.dispose();
    gameOver.destroy();
    intro.destroy();
    rounds.destroy();
    view.endArena();
    frame.remove();
  };
  destroy.pause = pause;
  destroy.resume = () => {if(engine?.state==='paused')start('resume');};
  destroy.getExitState = () => ({active:['playing','paused','GAME_OVER'].includes(engine?.state),guest:!options.getUser?.()?.id});
  destroy.saveAndExit = () => rounds.saveAndExit(frame.contentWindow?.buggoExitSnapshot?.());
  return destroy;
}
