import {skinForestPanel} from './framework/forest-panels.js';
// Both modes reuse the original canvas and round controls. The progression
// simulation replaces only the classic update and input functions.
import { createProgression } from "./gameplay/progression.js";
import { getSiteAudio } from "./audio/audio-manager.js";
import { GAME_OVER, TICK_RATE } from "./gameplay/round-state.js";
import { createProgressionHud, progressionHudMarkup } from "./gameplay/hud.js";
import {SharedGameHUD,createSharedGameHUD} from './framework/shared-game-hud.js';
import { createEvolutionSprites } from "./gameplay/evolution-2d.js";
import { createGazePointer } from "./gameplay/gecko-gaze.js";
import { BONUS_FREEZE, LEVEL_TRANSITION } from "./gameplay/insect-rain.js";
import { createInsectRainEffects, insectRainMarkup } from "./gameplay/insect-rain-effects.js";
import { drawInsectShield } from "./gameplay/shield-2d.js";
import { createLevelBadge, levelBadgeMarkup } from "./gameplay/level-badge.js";
import { createArenaIntro, introFlyPose, introStep, paintIntroCard } from "./house/arena-intro.js";
import {createForestResult} from './framework/forest-game-over.js';

const host = window.parent;
const origin = location.origin;
const send = message => host.postMessage(message, origin);
const query = new URLSearchParams(location.search);
const inArena = query.get("arena") === "1";
const inHub = query.get("hub") === "1";
const progressive = query.get("progression") === "1";
// Same-origin House exit adapter; reading/saving a snapshot never ends or advances the round.
window.buggoExitSnapshot=()=>({state,score,tick:round?.tick??0,trace:trace?{ticks:round?.tick??trace.ticks,shots:structuredClone(trace.shots??[])}:null});
window.buggoSaveExitLocal=()=>{best=Math.max(best,score);saveSetting(RECORD_KEY,best);};
const siteAudio = progressive ? getSiteAudio() : null;
const gameAudio = siteAudio?.connectGame(window);
if (siteAudio) {
  siteAudio.preload();
  siteAudio.bindGestures(document);
  // The original SFX keep their own envelopes and use the shared audio bus.
  prepareAudio = () => { audio = gameAudio.facade; };
}
const status = document.querySelector("#save-status");
const account = document.querySelector("#game-account");
const retry = document.querySelector("#retry-score");
const rank = document.querySelector("#rank-result");
const classicHudHost=document.querySelector('[data-classic-hud]');
classicHudHost.innerHTML=SharedGameHUD({score:0,timer:{timeRemaining:ROUND_SECONDS,waveDuration:ROUND_SECONDS}});
classicHudHost.querySelector('.buggo-game-hud-primary').append(document.querySelector('.hud-controls'));
const classicGameHud=createSharedGameHUD(classicHudHost.querySelector('[data-shared-game-hud]'),{reducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches});
const originalHudUpdate=updateHud;
updateHud=()=>{originalHudUpdate();if(score===0&&remaining===ROUND_SECONDS)classicGameHud.reset({score:0});classicGameHud.update({score,timeRemaining:remaining,waveDuration:Math.max(ROUND_SECONDS,remaining)},performance.now());};
const startButton = document.querySelector("#start");
const restartButton = document.querySelector("#restart");
const resumeButton = document.querySelector("#resume");
const maxLevelKey = "buggo.max-level";
const reportPhase = () => { if (inHub && progressive && !inArena) send({ type: "game-phase", phase: state }); };
let trace = null;
let resultSnapshot = null;
let round;
let frameFraction = 0;
let announcedLevel = 1;
let lastShieldSound;
let fallbackResult=null;
if(!inArena){
 for(const[id,mode]of [['menu','ready'],['paused','paused']]){const overlay=document.getElementById(id);skinForestPanel(overlay.querySelector('.game-panel'),overlay,{gameKey:'gecko',mode});}
 const root=document.querySelector('#result'),legacy=root.querySelector('.game-panel'),card=document.createElement('div'),resultAbort=new AbortController();
 legacy.hidden=true;legacy.style.display='none';root.append(card);
 fallbackResult=createForestResult({root,card,overlay:root,gameKey:'gecko',signal:resultAbort.signal,reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,onRestart:()=>restartButton.click(),onExit:()=>{if(inHub)send({type:'home'});else location.assign('/#/');},onRanking:()=>{if(inHub)send({type:'panel',name:'leaderboard',gameId:'hungry-gecko'});else location.assign('/#/leaderboard');},onExtra:()=>{if(inHub)send({type:'panel',name:'leaderboard'});else location.assign('/#/leaderboard');}});
 window.addEventListener('pagehide',()=>resultAbort.abort(),{once:true});
}

function syncAudio() {
  gameAudio?.update(state, round?.insectRain ?? null, round?.level ?? 1);
}

const finishOriginal = finish;
finish = () => {
  if (state !== "playing") return;
  resultSnapshot = { score, newRecord: score > best };
  finishOriginal();
  fallbackResult?.show({score,metricText:'CẤP '+(round?.level??1),extra:{text:'XẾP HẠNG',icon:'trophy'}});
  syncAudio();
  reportPhase();
  status.textContent = host === window ? "" : "Đang kiểm tra lượt săn…";
  account.hidden = true;
  retry.hidden = true;
  rank.hidden = true;
  const completed = trace;
  trace = null;
  if (completed) send({ type: "finish", trace: completed });
};

function paintSound() {
  soundButton.textContent = muted ? "♪̸" : "♪";
  soundButton.title = soundButton.getAttribute("aria-label");
}
paintSound();
soundButton.addEventListener("click", event => {
  siteAudio?.setMuted(muted);
  if (!muted) siteAudio?.unlock(event);
  send({ type: "sound" });
});

if (inHub) {
  if (progressive) document.querySelector(".hud-controls").hidden = true;
  for (const [path, message] of [
    ["/#/", { type: "home" }],
    ["/#/leaderboard", { type: "panel", name: "leaderboard" }],
    ["/#/profile", { type: "panel", name: "profile" }]
  ]) {
    document.querySelector('a[href="' + path + '"]')?.addEventListener("click", event => {
      event.preventDefault();
      send(message);
    });
  }
}
retry.addEventListener("click", () => {
  retry.hidden = true;
  status.textContent = "Đang kiểm tra lượt săn…";
  send({ type: "retry" });
});

window.addEventListener("message", ({ data, origin: senderOrigin, source }) => {
  if (source !== host || senderOrigin !== origin || !data) return;
  if (data.type === "pause") pause();
  if (progressive && state === "paused") {
    if (data.type === "resume") resume();
    if (data.type === "restart") start();
  }
  if (data.type === "sound") {
    muted = data.muted === true;
    updateSoundButton();
    paintSound();
  }
  if (data.type === "savescore" && state === "result") {
    status.textContent = data.label;
    account.hidden = !data.guest;
    retry.hidden = !data.retry;
    if (data.result?.rank) {
      rank.textContent = "Hạng " + data.result.rank + " · Tất cả thời gian";
      rank.hidden = false;
    }
  }
});

function celebrate() {
  if (muted || audio?.state !== "running") return;
  for (const [index, frequency] of [523, 659, 784].entries()) {
    const from = audio.currentTime + index * .065;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, from);
    gain.gain.setValueAtTime(.08, from);
    gain.gain.exponentialRampToValueAtTime(.001, from + .18);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(from);
    oscillator.stop(from + .18);
  }
}

function playShieldImpact(broken) {
  if (muted || audio?.state !== "running") return;
  const now = audio.currentTime;
  for (const frequency of broken ? [620, 1220, 1810] : [830, 1390]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(frequency, now);
    tone.frequency.exponentialRampToValueAtTime(frequency * .6, now + .105);
    volume.gain.setValueAtTime(.035, now);
    volume.gain.exponentialRampToValueAtTime(.001, now + .13);
    tone.connect(volume).connect(audio.destination);
    tone.start(now);
    tone.stop(now + .14);
  }
}

function syncProgression() {
  ({ score, remaining, elapsed, targets, effects, shot } = round);
  updateHud();
  if (round.state === GAME_OVER) {
    trace.ticks = round.tick;
    finish();
    return;
  }
  syncAudio();
  const shield = effects.findLast(effect => effect.shield);
  if (shield && shield !== lastShieldSound) {
    lastShieldSound = shield;
    gameAudio?.duck();
    playShieldImpact(shield.broken);
  }
  if (round.level > announcedLevel) {
    announcedLevel = round.level;
    if (round.level > (Number(readSetting(maxLevelKey)) || 1)) saveSetting(maxLevelKey, round.level);
    gameAudio?.duck();
    celebrate();
  }
}

function aimProgression(x, y) {
  const fired = round?.aim(x, y);
  if (!fired) return;
  trace.shots.push([fired.tick, fired.x, fired.y]);
  syncProgression();
  if (round.state === GAME_OVER) return;
  gameAudio?.tongue();
  if (!fired.levelUp && fired.kind !== "miss" && fired.kind !== "shield") {
    if (fired.kind !== "normal") gameAudio?.duck();
    playCatch(fired.kind);
  }
}

function installProgression() {
  const originalStart = start;
  const originalPause = pause;
  const originalResume = resume;
  const originalDraw = drawTarget;
  let paintHud;
  let levelBadge;
  let enterRound;
  const sprites = inArena ? null : createEvolutionSprites();
  if (!inArena) {
    hud.insertAdjacentHTML("afterend", progressionHudMarkup() + levelBadgeMarkup());
    paintHud = createProgressionHud(document.querySelector("[data-progression]"));
    levelBadge = createLevelBadge(document.querySelector("[data-evolution-badge]"));
    levelBadge.paint(1, true);
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const refreshHud = () => {
    paintHud?.(round, Boolean(round && state !== "result"));
    levelBadge?.paint(round?.level ?? 1, state !== "result");
  };

  startButton.removeEventListener("click", originalStart);
  restartButton.removeEventListener("click", originalStart);
  resumeButton.removeEventListener("click", originalResume);
  pauseButton.removeEventListener("click", originalPause);
  canvas.removeEventListener("pointerdown", attempt);

  start = () => {
    if (state !== "menu" && state !== "result" && state !== "paused") return;
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    resultSnapshot = null;
    trace = { ticks: 0, shots: [] };
    round = createProgression(seed);
    sprites?.reset();
    if (!(Number(readSetting(maxLevelKey)) >= 1)) saveSetting(maxLevelKey, 1);
    frameFraction = 0;
    announcedLevel = 1;
    lastShieldSound = null;
    send({ type: "start", seed });
    originalStart();
    gameAudio?.reset();
    reportPhase();
    syncProgression();
    refreshHud();
  };
  pause = () => {
    round?.pause();
    originalPause();
    if (inHub && !inArena) paused.hidden = true;
    syncAudio();
    reportPhase();
    refreshHud();
  };
  resume = () => {
    round?.resume();
    originalResume();
    syncAudio();
    reportPhase();
    refreshHud();
  };
  startButton.addEventListener("click", () => enterRound ? enterRound() : start());
  restartButton.addEventListener("click", start);
  resumeButton.addEventListener("click", resume);
  pauseButton.addEventListener("click", pause);
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || state !== "playing") return;
    const rect = canvas.getBoundingClientRect();
    aimProgression((event.clientX - rect.left) * WIDTH / rect.width, (event.clientY - rect.top) * HEIGHT / rect.height);
    if (state === "result") refreshHud();
  });
  update = delta => {
    if (!round?.active || !Number.isFinite(delta) || delta < 0) return;
    frameFraction += delta * TICK_RATE;
    const elapsedTicks = Math.floor(frameFraction + 1e-7);
    if (!elapsedTicks) return;
    frameFraction -= elapsedTicks;
    round.step(elapsedTicks);
    syncProgression();
    refreshHud();
  };

  if (sprites) {
    const drawOriginalGecko = drawChameleon;
    const drawOriginalShot = drawShot;
    const pointerGaze = createGazePointer();
    let gazeUntil = 0;
    let mouthAnchor;
    let measuredHeight = 0;
    let feetY = HEIGHT - 64;
    drawChameleon = opening => {
      if (canvas.clientHeight && canvas.clientHeight !== measuredHeight) {
        measuredHeight = canvas.clientHeight;
        feetY = levelBadge.feetY(canvas, 10) * HEIGHT / measuredHeight;
      }
      const pointer = pointerGaze.read(performance.now());
      let target = shot?.impact;
      if (!target && pointer) {
        const bounds = canvas.getBoundingClientRect();
        if (bounds.width && bounds.height) target = {
          x: (pointer.x - bounds.left) * WIDTH / bounds.width,
          y: (pointer.y - bounds.top) * HEIGHT / bounds.height
        };
      }
      mouthAnchor = state === "result" ? null : sprites.paint(ctx, round, opening, WIDTH, HEIGHT, reduced.matches, feetY, target);
      if (!mouthAnchor) drawOriginalGecko(opening);
    };
    drawShot = progress => {
      if (!shot || !mouthAnchor) return drawOriginalShot(progress);
      const { x, y } = MOUTH;
      const endX = shot.x;
      const endY = shot.y;
      MOUTH.x = mouthAnchor.x;
      MOUTH.y = mouthAnchor.y;
      if (!shot.impact) {
        shot.x += mouthAnchor.x - x;
        shot.y += mouthAnchor.y - y;
      }
      try {
        drawOriginalShot(progress);
      } finally {
        MOUTH.x = x;
        MOUTH.y = y;
        shot.x = endX;
        shot.y = endY;
      }
    };
    function drawPrey(target, x, y) {
      if (target.hidden) return;
      if (target.kind !== "bee") originalDraw(target, x, y);
      drawInsectShield(ctx, target, x, y, elapsed, reduced.matches);
      if (target.kind !== "bee" && target.kind !== "boss") return;
      ctx.save();
      ctx.translate(x, y);
      if (target.kind === "boss") {
        ctx.fillStyle = "#f5bc3b";
        ctx.beginPath();
        ctx.moveTo(-16, -44);
        ctx.lineTo(-19, -63);
        ctx.lineTo(-7, -54);
        ctx.lineTo(0, -65);
        ctx.lineTo(7, -54);
        ctx.lineTo(19, -63);
        ctx.lineTo(16, -44);
        ctx.closePath();
        ctx.fill();
        for (let index = 0; index < target.hitsLeft; index++) ellipse(index * 10 - 10, 44, 3.3, 3.3, "#db5e4b");
      } else {
        ctx.scale(target.scale / .98, target.scale / .98);
        const spread = 12 + Math.sin(elapsed * 48 + target.phase) * 4;
        ellipse(-10, -12, 7, spread, "#fff6d8c9", -.38);
        ellipse(8, -13, 7, spread, "#fff6d8c9", .38);
        ellipse(0, 2, 23, 13, "#f5ac32");
        for (const stripe of [-9, 2]) ellipse(stripe, 2, 3, 12, "#69422a", .10);
        const face = target.direction * 16;
        ellipse(face, 1, 10, 10, "#fac448");
        ellipse(face + target.direction * 1.5, -2, 4, 5, "#fffdf3");
        ellipse(face + target.direction * 3, -2, 2, 3, "#34251a");
      }
      ctx.restore();
    }
    drawTarget = (target, x = target.x, y = target.y) => {
      const rain = round?.insectRain;
      const frozen = rain?.phase === BONUS_FREEZE;
      const fading = target.bonus && rain?.phase === LEVEL_TRANSITION;
      if (!frozen && !fading && !target.flight) return drawPrey(target, x, y);
      const time = elapsed;
      if (frozen) elapsed = rain.frozenAt;
      ctx.save();
      if (fading) ctx.globalAlpha *= rain.opacity;
      try {
        if (target.flight) {
          ctx.translate(x, y);
          ctx.rotate(target.heading);
          drawPrey({ ...target, direction: 1 }, 0, 0);
        } else drawPrey(target, x, y);
      }
      finally {
        ctx.restore();
        elapsed = time;
      }
    };
    const panel = menu.querySelector(".game-panel");
    menu.classList.add("classic-intro");
    const renderRound = render;
    canvas.insertAdjacentHTML("afterend", insectRainMarkup());
    const paintRain = createInsectRainEffects(canvas.parentElement);
    let introFrame = 0;
    const intro = createArenaIntro(panel, queueIntro);
    function queueIntro() {
      if (!introFrame && state === "menu") introFrame = requestAnimationFrame(paintMenu);
    }
    function requestMenuGaze() {
      gazeUntil = performance.now() + 230;
      queueIntro();
    }
    function trackGaze(event) {
      if ((state !== "menu" && state !== "playing") || (event.pointerType === "touch" && state !== "playing")) return;
      if (pointerGaze.track(event) && state === "menu") requestMenuGaze();
    }
    function clearGaze() {
      pointerGaze.clear();
      if (state === "menu") requestMenuGaze();
    }
    canvas.addEventListener("pointermove", trackGaze, { passive: true });
    canvas.addEventListener("pointerdown", trackGaze, { passive: true });
    canvas.addEventListener("pointerleave", event => {
      if (event.isPrimary && event.pointerType !== "touch") clearGaze();
    });
    canvas.addEventListener("pointercancel", clearGaze);
    window.addEventListener("blur", clearGaze);

    function enterPlay() {
      intro.destroy();
      reduced.removeEventListener("change", queueIntro);
      start();
    }
    function paintMenu(now) {
      introFrame = 0;
      if (state !== "menu") return;
      if (intro.finished(now, reduced.matches)) return enterPlay();
      const welcome = intro.sample(now, reduced.matches);
      const viewport = { width: canvas.clientWidth, height: canvas.clientHeight };
      if (!viewport.width || !viewport.height) return;
      const unitX = viewport.width / WIDTH;
      const unitY = viewport.height / HEIGHT;
      const progress = welcome.progress ?? 0;
      const gape = introStep(.06, .26, progress) * (1 - introStep(.74, .91, progress));
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      drawChameleon(Math.max(.26, gape));
      const anchor = mouthAnchor ?? MOUTH;
      const mouth = { x: anchor.x * unitX, y: anchor.y * unitY };
      if (welcome.progress !== null) paintIntroCard(panel, viewport, mouth, progress);
      for (const [index, fly] of menuFlies.entries()) {
        const source = { x: fly.x * unitX, y: fly.y * unitY, scale: fly.scale, direction: fly.direction };
        const pose = introFlyPose(index, source, viewport, welcome, mouth);
        if (pose.scale < .04) continue;
        const phase = pose.flapping ? now * .041 : index * .6;
        const scale = pose.pixels * pose.scale / (58 * unitX);
        originalDraw({ ...fly, scale, phase, direction: Math.sign(pose.yaw) || fly.direction },
          pose.x / unitX, pose.y / unitY);
      }
      if (!reduced.matches && (intro.swallowing || welcome.elapsed < 1.5 || now < gazeUntil)) queueIntro();
    }
    enterRound = () => {
      if (state !== "menu" || intro.swallowing) return;
      if (reduced.matches) return enterPlay();
      prepareAudio();
      gameAudio?.update("playing");
      intro.start(performance.now());
      queueIntro();
    };
    render = () => {
      if (state === "menu") return queueIntro();
      renderRound();
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      paintRain(round?.insectRain, targets, effects, elapsed, { width, height, visualScale: width / WIDTH,
        toScreenX: x => x * width / WIDTH, toScreenY: y => y * height / HEIGHT }, reduced.matches);
    };
    reduced.addEventListener("change", queueIntro);
    flyImage.addEventListener("load", queueIntro, { once: true });
    return sprites.ready.then(queueIntro);
  }
}

function installClassicTrace() {
  const random = Math.random;
  Math.random = () => {
    const roll = random();
    if (trace) trace.rolls.push(roll);
    return roll;
  };
  const originalUpdate = update;
  update = dt => {
    if (trace) trace.frames.push(dt);
    originalUpdate(dt);
  };
  document.addEventListener("click", event => {
    if (!event.target.closest("#start, #restart")) return;
    resultSnapshot = null;
    trace = { frames: [], rolls: [], shots: [] };
    send({ type: "start" });
  }, true);
  canvas.addEventListener("pointerdown", event => {
    if (!trace || state !== "playing" || remaining <= 0 || shot || !event.isPrimary || event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    trace.shots.push([trace.frames.length, event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height]);
  }, true);
}

if (progressive) await installProgression();
else installClassicTrace();

if (inArena) {
  const field = { left: 0, top: 0, width: WIDTH, height: HEIGHT };
  canvas.getBoundingClientRect = () => field;
  render = () => {};
  window.buggoArena = {
    width: WIDTH, height: HEIGHT, mouth: MOUTH,
    get state() { return state === "result" ? GAME_OVER : state; },
    get result() { return resultSnapshot; },
    get score() { return score; },
    get best() { return best; },
    get remaining() { return remaining; },
    get elapsed() { return elapsed; },
    get level() { return round?.level ?? 1; },
    get progress() { return round?.progress ?? { percent: 0, next: 100 }; },
    get combo() { return round?.combo ?? 0; },
    get levelUp() { return round?.levelUp ?? null; },
    get insectRain() { return round?.insectRain ?? null; },
    get targets() { return state === "menu" ? menuFlies : targets; },
    get effects() { return effects; },
    get shot() { return shot; },
    get shotProgress() { return shot ? (elapsed - shot.start) / SHOT_SECONDS : 0; },
    tongueTiming: [TONGUE_LAUNCH, TONGUE_REACH, TONGUE_RETRACTED],
    start() {
      if (state === "menu") startButton.click();
      else if (state === "result") restartButton.click();
      else if (progressive && state === "paused") start();
    },
    pause() { pause(); },
    resume() { resume(); },
    primeAudio() {
      prepareAudio();
      gameAudio?.update("playing");
    },
    setMuted(value) {
      muted = value;
      if (!value && state === "playing") prepareAudio();
    },
    advance(delta) { if (state === "playing") update(delta); },
    aim(x, y) {
      if (state !== "playing") return;
      if (progressive) aimProgression(x, y);
      else canvas.dispatchEvent(new PointerEvent("pointerdown", {
        clientX: x, clientY: y, isPrimary: true, button: 0
      }));
    }
  };
}
startButton.disabled = false;
send({ type: "ready" });
