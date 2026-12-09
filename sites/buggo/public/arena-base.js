"use strict";
if (new URLSearchParams(location.search).get("arena") === "1") {
  // The house runs one frame loop for both the simulation and WebGL.
  window.requestAnimationFrame = () => 0;
}

"use strict";

const WIDTH = 375;
const HEIGHT = 812;
const ROUND_SECONDS = 45;
const CHAMELEON = { x: 146, y: 692 };
const MOUTH = { x: CHAMELEON.x + 17, y: CHAMELEON.y + 40 };
const SHOT_SECONDS = 0.24;
const TONGUE_LAUNCH = .13;
const TONGUE_REACH = .38;
const TONGUE_RETRACTED = .86;
const RECORD_KEY = "tac-ke-bat-ruoi.record";
const SOUND_KEY = "tac-ke-bat-ruoi.muted";

const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const chameleonImage = new Image();
const flyImage = new Image();
const hud = document.querySelector(".hud");
const scoreDisplay = document.querySelector(".score");
const timerDisplay = document.querySelector(".timer");
const menu = document.querySelector("#menu");
const paused = document.querySelector("#paused");
const result = document.querySelector("#result");
const soundButton = document.querySelector("#sound");
const pauseButton = document.querySelector("#pause");

let state = "menu";
let score = 0;
let remaining = ROUND_SECONDS;
let elapsed = 0;
let spawnIn = 0;
let clockIn = 14;
let targets = [];
let effects = [];
let shot = null;
let lastFrame = 0;
let best = Number(readSetting(RECORD_KEY)) || 0;
let muted = readSetting(SOUND_KEY) === "true";
let audio = null;

function readSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Keep playing if storage is disabled.
  }
}

function prepareAudio() {
  if (muted) return;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  try {
    audio ??= new AudioEngine();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {
    audio = null;
  }
}

function playCatch(kind) {
  if (muted || audio?.state !== "running") return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(kind === "normal" ? 480 : 660, now);
  oscillator.frequency.exponentialRampToValueAtTime(kind === "normal" ? 710 : 930, now + .10);
  gain.gain.setValueAtTime(.14, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .16);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + .17);
}

function updateSoundButton() {
  soundButton.setAttribute("aria-pressed", String(muted));
  soundButton.setAttribute("aria-label", muted ? "Bật âm thanh" : "Tắt âm thanh");
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function makeTarget(kind, x) {
  const direction = Math.random() < .5 ? 1 : -1;
  const baseY = randomBetween(195, 566);
  const scale = kind === "normal" ? randomBetween(.74, 1.02) : .83;
  return {
    kind,
    x: x ?? (direction > 0 ? -40 : WIDTH + 40),
    y: baseY,
    baseY,
    scale,
    direction,
    speed: randomBetween(56, 104),
    amplitude: randomBetween(12, 41),
    phase: randomBetween(0, Math.PI * 2),
    waveSpeed: randomBetween(2, 4),
    age: 0
  };
}

function start() {
  prepareAudio();
  state = "playing";
  score = 0;
  remaining = ROUND_SECONDS;
  elapsed = 0;
  spawnIn = .55;
  clockIn = 14;
  targets = Array.from({ length: 4 }, (_, i) => makeTarget("normal", 62 + i * 78));
  effects = [];
  shot = null;
  lastFrame = performance.now();
  menu.hidden = true;
  paused.hidden = true;
  result.hidden = true;
  hud.hidden = false;
  hud.inert = false;
  updateHud();
}

function pause() {
  if (state !== "playing") return;
  state = "paused";
  hud.inert = true;
  paused.hidden = false;
  document.querySelector("#resume").focus();
}

function resume() {
  if (state !== "paused") return;
  prepareAudio();
  lastFrame = performance.now();
  state = "playing";
  paused.hidden = true;
  hud.inert = false;
  pauseButton.focus();
}

function finish() {
  state = "result";
  if (score > best) {
    best = score;
    saveSetting(RECORD_KEY, best);
  }
  hud.inert = true;
  shot = null;
  document.querySelector("#final-score").textContent = score;
  document.querySelector("#best-score").textContent = best;
  result.hidden = false;
  document.querySelector("#restart").focus();
}

function updateHud() {
  const label = Math.ceil(remaining) + "s";
  if (scoreDisplay.textContent !== String(score)) scoreDisplay.textContent = score;
  if (timerDisplay.value !== label) timerDisplay.value = label;
  timerDisplay.classList.toggle("urgent", remaining <= 8);
}

function update(dt) {
  elapsed += dt;
  remaining = Math.max(0, remaining - dt);
  updateHud();
  if (remaining === 0) {
    finish();
    return;
  }

  spawnIn -= dt;
  if (spawnIn <= 0) {
    targets.push(makeTarget(Math.random() < .13 ? "rare" : "normal"));
    spawnIn = score >= 100 ? .64 : .83;
  }
  if (elapsed >= clockIn) {
    targets.push(makeTarget("clock"));
    clockIn += 15;
  }

  const speedMultiplier = score >= 100 ? 1.38 : 1;
  for (const target of targets) {
    target.age += dt;
    target.x += target.speed * target.direction * dt * speedMultiplier;
    target.y = target.baseY + Math.sin(target.age * target.waveSpeed + target.phase) * target.amplitude;
  }
  targets = targets.filter(target => target.x >= -43 && target.x <= WIDTH + 43);
  if (shot && elapsed - shot.start >= SHOT_SECONDS) shot = null;
  effects = effects.filter(effect => elapsed - effect.start < .62);
}

function attempt(event) {
  if (state !== "playing" || remaining <= 0 || shot || !event.isPrimary || event.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * WIDTH / rect.width;
  const y = (event.clientY - rect.top) * HEIGHT / rect.height;
  let caught = null;
  let nearest = Infinity;
  for (const target of targets) {
    const distance = Math.hypot(target.x - x, target.y - y);
    if (distance <= Math.max(25, 32 * target.scale) && distance < nearest) {
      caught = target;
      nearest = distance;
    }
  }
  if (!caught) {
    const distance = Math.hypot(x - MOUTH.x, y - MOUTH.y) || 1;
    const reach = Math.min(1, 90 / distance);
    shot = { x: MOUTH.x + (x - MOUTH.x) * reach, y: MOUTH.y + (y - MOUTH.y) * reach, start: elapsed };
    return;
  }
  targets = targets.filter(target => target !== caught);
  const { x: targetX, y: targetY, kind } = caught;
  let label;
  if (kind === "clock") {
    remaining += 5;
    label = "+5s";
  } else {
    const points = kind === "rare" ? 30 : 10;
    score += points;
    label = "+" + points;
  }
  shot = { x: targetX, y: targetY, start: elapsed, target: caught };
  effects.push({ x: targetX, y: targetY, kind, label, start: elapsed });
  updateHud();
  playCatch(kind);
}

function ellipse(x, y, rx, ry, color, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawChameleon(mouthOpening) {
  if (chameleonImage.naturalWidth === 0) return;
  ctx.drawImage(chameleonImage, CHAMELEON.x, CHAMELEON.y);
  if (mouthOpening <= 0) return;

  // Follow the smile in the PNG, moving the lower jaw around the cheek.
  const depth = 15 * mouthOpening;
  ctx.save();
  ctx.translate(CHAMELEON.x, CHAMELEON.y);
  ctx.beginPath();
  ctx.moveTo(5, 34);
  ctx.bezierCurveTo(15, 38, 29, 37, 37, 32);
  ctx.bezierCurveTo(36, 38 + depth * .3, 31, 37 + depth, 23, 38 + depth);
  ctx.bezierCurveTo(13, 37 + depth, 7, 36 + depth * .65, 5, 34);
  ctx.closePath();
  ctx.fillStyle = "#351e23";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(6, 35 + depth * .22);
  ctx.bezierCurveTo(11, 37 + depth * .90, 27, 40 + depth, 34, 35 + depth * .48);
  ctx.strokeStyle = "#79a54e";
  ctx.lineWidth = 2.8 * mouthOpening;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

function drawFly(target, x = target.x, y = target.y) {
  if (flyImage.naturalWidth === 0) return;
  const scale = target.scale * .90;
  const tilt = Math.cos((target.age ?? 0) * (target.waveSpeed ?? 3) + target.phase);
  const wingBeat = elapsed * Math.PI * 20 + target.phase;
  ctx.save();
  ctx.translate(x, y);

  if (target.kind === "rare") {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 38 * target.scale);
    glow.addColorStop(0, "#ffcb56b8");
    glow.addColorStop(.66, "#ffe38c93");
    glow.addColorStop(1, "#ffe38c00");
    ellipse(0, 0, 38 * target.scale, 38 * target.scale, glow);
    ellipse(-22 * target.scale, -17 * target.scale, 2.7 + tilt, 2.7 + tilt, "#ffdf66");
  }

  ctx.rotate(tilt * .15 * target.direction);
  ctx.scale(scale * target.direction, scale);
  // The upper 27 pixels of the PNG contain the two wings. Each flaps around its base.
  const wingHeight = 27;
  const wingBase = -17;
  const leftWing = wingHeight * (.75 + .25 * Math.sin(wingBeat));
  const rightWing = wingHeight * (.75 + .25 * Math.sin(wingBeat + .7));
  ctx.drawImage(flyImage, 0, 0, 27, wingHeight, -35, wingBase - leftWing, 27, leftWing);
  ctx.drawImage(flyImage, 27, 0, 42, wingHeight, -8, wingBase - rightWing, 42, rightWing);
  ctx.drawImage(flyImage, 0, wingHeight, 69, 48, -35, wingBase, 69, 48);
  ctx.restore();
}

function drawClock(target, x = target.x, y = target.y) {
  ellipse(x, y + 3, 20, 20, "#5b401f35");
  ellipse(x, y, 20, 20, "#b87642");
  ellipse(x, y, 17, 17, "#ffcd60");
  ellipse(x, y, 13, 13, "#fff9d9");
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#835637";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 6, y + 3);
  ctx.stroke();
}

function drawTarget(target, x = target.x, y = target.y) {
  if (target.kind === "clock") drawClock(target, x, y);
  else drawFly(target, x, y);
}

function drawShot(progress) {
  if (!shot) return;
  const extending = (progress - TONGUE_LAUNCH) / (TONGUE_REACH - TONGUE_LAUNCH);
  const retracting = (TONGUE_RETRACTED - progress) / (TONGUE_RETRACTED - TONGUE_REACH);
  const extension = Math.max(0, Math.min(extending, retracting));
  const endX = MOUTH.x + (shot.x - MOUTH.x) * extension;
  const endY = MOUTH.y + (shot.y - MOUTH.y) * extension;
  if (extension > 0) {
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(MOUTH.x, MOUTH.y);
    ctx.quadraticCurveTo((MOUTH.x + endX) / 2 - 6 * extension, (MOUTH.y + endY) / 2, endX, endY);
    ctx.lineWidth = 11;
    ctx.strokeStyle = "#8c4e48";
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#e78b87";
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#f7b4a6";
    ctx.stroke();
  }
  if (!shot.target || progress >= TONGUE_RETRACTED) return;
  if (progress < TONGUE_REACH) {
    drawTarget(shot.target, shot.x, shot.y);
  } else {
    const swallowScale = Math.min(1, extension / .25);
    ctx.save();
    ctx.translate(endX, endY);
    ctx.scale(swallowScale, swallowScale);
    drawTarget(shot.target, 0, 0);
    ctx.restore();
  }
}

const menuFlies = [
  { x: 141, y: 276, scale: 1, direction: 1 },
  { x: 51, y: 363, scale: .55, direction: 1 },
  { x: 277, y: 343, scale: .57, direction: -1 },
  { x: 94, y: 447, scale: .83, direction: 1 }
].map(fly => ({ ...fly, kind: "normal", phase: 0 }));

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  for (const target of state === "menu" ? menuFlies : targets) drawTarget(target);
  const progress = shot ? (elapsed - shot.start) / SHOT_SECONDS : 0;
  const mouthOpening = Math.min(1, progress / TONGUE_LAUNCH, (1 - progress) / (1 - TONGUE_RETRACTED));
  drawChameleon(mouthOpening);
  drawShot(progress);
  for (const effect of effects) {
    const age = elapsed - effect.start;
    ctx.globalAlpha = Math.max(0, 1 - age / .62);
    if (effect.kind !== "clock" && age < .36) {
      const radius = 12 + age * 65;
      const color = effect.kind === "rare" ? "#edab39" : "#fff6be";
      for (let i = 0; i < 5; i++) {
        const angle = i * Math.PI * .4 - Math.PI / 2;
        const size = 2.6 - age * 5;
        ellipse(effect.x + Math.cos(angle) * radius, effect.y + Math.sin(angle) * radius,
          size, size, color);
      }
    }
    ctx.font = '900 21px "Trebuchet MS", sans-serif';
    ctx.textAlign = "center";
    ctx.fillStyle = "#275039";
    ctx.strokeStyle = "#fff7df";
    ctx.lineWidth = 4;
    const y = effect.y - 18 - age * 40;
    ctx.strokeText(effect.label, effect.x, y);
    ctx.fillText(effect.label, effect.x, y);
  }
  ctx.globalAlpha = 1;
}

function resizeCanvas() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(WIDTH * pixelRatio);
  canvas.height = Math.round(HEIGHT * pixelRatio);
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  render();
}

function frame(now) {
  if (state === "playing") {
    update(Math.max(0, (now - lastFrame) / 1000));
    render();
  }
  lastFrame = now;
  requestAnimationFrame(frame);
}

canvas.addEventListener("pointerdown", attempt);
document.querySelector("#start").addEventListener("click", start);
document.querySelector("#restart").addEventListener("click", start);
document.querySelector("#resume").addEventListener("click", resume);
pauseButton.addEventListener("click", pause);
soundButton.addEventListener("click", () => {
  muted = !muted;
  saveSetting(SOUND_KEY, muted);
  updateSoundButton();
  prepareAudio();
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || event.repeat) return;
  if (state === "playing") pause();
  else if (state === "paused") resume();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("resize", resizeCanvas);
chameleonImage.addEventListener("load", render);
chameleonImage.src = "assets/tac-ke.png";
flyImage.addEventListener("load", render);
flyImage.src = "assets/ruoi.png";
updateSoundButton();
resizeCanvas();
requestAnimationFrame(frame);
