import { TICK_RATE } from "./round-state.js";

export const INSECT_KINDS = new Set(["normal", "rare", "bee"]);
export const SIZE_BANDS = [
  { weight: .10, range: [.65, .80] },
  { weight: .20, range: [.80, .95] },
  { weight: .35, range: [.95, 1.10] },
  { weight: .25, range: [1.10, 1.30] },
  { weight: .10, range: [1.30, 1.50] }
];

export const FLIGHT = {
  top: 154, bottom: 607, edgeMargin: 14,
  entries: [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],
  stages: [
    { through: 2, paths: ["straight", "straight", "curve", "wave"], amplitude: [12, 27] },
    { through: 5, paths: ["straight", "curve", "wave", "zigzag"], amplitude: [17, 35] },
    { through: 7, paths: ["curve", "wave", "zigzag", "wander"], amplitude: [21, 43] },
    { through: 10, paths: ["straight", "curve", "wave", "zigzag", "wander", "wander"], amplitude: [25, 51] }
  ],
  minimumSeconds: 1.85,
  shieldMinimumSeconds: { normal: 2.7, rare: 3.15 },
  turnResponse: .22, dodgeTicks: 35, dodgePush: 25,
  hitbox: { radius: 32, minimum: 20 }
};

export const SHIELD = {
  hp: { normal: 1, rare: 2 },
  odds: [[0,0],[0,0],[.10,.05],[.15,.10],[.20,.15],[.25,.20],[.30,.25],[.35,.30],[.40,.35],[.45,.40]],
  level3GoldenShare: .12,
  contact: { ahead: 12, down: 5, radius: 21, minimum: 14 },
  effectTicks: 42, recoilTicks: 18, recoilDistance: 11, shakeTicks: 22
};

export const RAIN_CONFIG = {
  freeze: TICK_RATE * 2, explosion: 40, rain: TICK_RATE * 5, fade: 18,
  count: [50, 70], gap: [7, 10], capacity: 25,
  share: { rare: .30, bee: .10 }, speed: [1.2, 2], lifetime: [1.28, 1.92]
};

export const LEGACY_RAIN_CONFIG = {
  ...RAIN_CONFIG, freeze: 100, rain: 200, count: [22, 25], gap: [8, 8], capacity: 16, lifetime: [.86, 1.37]
};
