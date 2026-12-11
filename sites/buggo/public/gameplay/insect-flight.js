import { FLIGHT, RAIN_CONFIG, SHIELD, SIZE_BANDS } from "./insect-config.js";
import { FIELD, TICK_RATE } from "./round-state.js";

const tau = Math.PI * 2;
const spread = (random, [min, max]) => min + (max - min) * random();

export function sampleInsectScale(random) {
  let chance = random();
  for (const band of SIZE_BANDS) {
    chance -= band.weight;
    if (chance < 1e-9) return spread(random, band.range);
  }
  return SIZE_BANDS.at(-1).range[1];
}

export function addShield(target, level, random, odds = SHIELD.odds[level - 1]) {
  const durability = SHIELD.hp[target.kind];
  if (!durability || level < 3 || random() >= odds[Number(target.kind === "rare")]) return;
  target.hasShield = true;
  target.shieldHP = target.maxShieldHP = durability;
}

export function createFlightInsect(random, kind, config, level, { startX, pattern, bonus = false } = {}) {
  const style = FLIGHT.stages.find(stage => level <= stage.through);
  const [dx, dy] = FLIGHT.entries[Math.floor(random() * FLIGHT.entries.length)];
  const middleX = () => spread(random,[52, FIELD.width - 52]);
  const middleY = () => spread(random,[FLIGHT.top + 58, FLIGHT.bottom - 58]);
  const left = () => spread(random,[0, 16]);
  const right = () => FIELD.width - left();
  const top = () => FLIGHT.top + spread(random,[0, 16]);
  const bottom = () => FLIGHT.bottom - spread(random,[0, 16]);
  const x = startX ?? (dx > 0 ? left() : dx < 0 ? right() : middleX());
  const y = startX !== undefined ? middleY() : dy > 0 ? top() : dy < 0 ? bottom() : middleY();
  const endX = dx > 0 ? FIELD.width + FLIGHT.edgeMargin : dx < 0 ? -FLIGHT.edgeMargin : middleX();
  const endY = dy > 0 ? FLIGHT.bottom + FLIGHT.edgeMargin : dy < 0 ? FLIGHT.top - FLIGHT.edgeMargin : middleY();
  const chordX = endX - x;
  const chordY = endY - y;
  const length = Math.hypot(chordX, chordY) || 1;
  const speed = spread(random, kind === "bee" && config.beeSpeed ? config.beeSpeed : config.speed) * (bonus ? spread(random, RAIN_CONFIG.speed) : 1);
  const phase = random() * tau;
  const path = style.paths[Math.floor(random() * style.paths.length)];
  const target = {
    kind, x, y, phase, pattern, age: 0, speed, hidden: false, dodged: false,
    scale: sampleInsectScale(random), heading: Math.atan2(chordY, chordX),
    direction: chordX >= 0 ? 1 : -1, waveSpeed: spread(random,[4, 8]), bonus,
    flight: { x, y, chordX, chordY, length, path, phase, amplitude: spread(random,style.amplitude),
      progress: 0, previousX: x, previousY: y, evade: 0, recoil: 0, duration: length / speed }
  };
  if (bonus) {
    target.lifetime = spread(random, RAIN_CONFIG.lifetime);
  } else {
    target.hasShield = false;
    target.shieldHP = target.maxShieldHP = 0;
    addShield(target, level, random, config.shieldOdds);
    const minimum = target.hasShield ? FLIGHT.shieldMinimumSeconds[kind] : FLIGHT.minimumSeconds;
    target.flight.duration = Math.max(target.flight.duration, minimum);
  }
  return target;
}

function lateralOffset(flight, progress) {
  const { path, phase, amplitude } = flight;
  const t = progress * tau;
  const envelope = Math.sin(Math.PI * progress);
  switch (path) {
    case "curve": return amplitude * envelope * (phase < Math.PI ? -1 : 1);
    case "wave": return amplitude * envelope * Math.sin(1.45 * t + phase);
    case "zigzag": return amplitude * envelope * Math.asin(.88 * Math.sin(2.3 * t + phase));
    case "wander": return amplitude * envelope * (.68 * Math.sin(t + phase) + .42 * Math.sin(2.65 * t - phase));
    default: return 0;
  }
}

export function stepFlight(target) {
  const flight = target.flight;
  target.age += 1 / TICK_RATE;
  const t = flight.progress = Math.min(1, target.age / flight.duration);
  const evade = flight.evade ? Math.sin(Math.PI * flight.evade-- / FLIGHT.dodgeTicks) * FLIGHT.dodgePush : 0;
  const offset = lateralOffset(flight, t) + (target.phase < Math.PI ? evade : -evade);
  const nextX = flight.x + flight.chordX * t - flight.chordY / flight.length * offset;
  const nextY = flight.y + flight.chordY * t + flight.chordX / flight.length * offset;
  const heading = Math.atan2(nextY - flight.previousY, nextX - flight.previousX);
  const delta = heading - target.heading;
  target.heading += Math.atan2(Math.sin(delta), Math.cos(delta)) * FLIGHT.turnResponse;
  target.direction = Math.cos(target.heading) >= 0 ? 1 : -1;
  flight.previousX = nextX;
  flight.previousY = nextY;
  const recoil = flight.recoil ? Math.sin(Math.PI * flight.recoil-- / SHIELD.recoilTicks) * SHIELD.recoilDistance : 0;
  target.x = nextX - Math.cos(target.heading) * recoil;
  target.y = nextY - Math.sin(target.heading) * recoil;
  target.hidden = target.pattern === "hide" && t > .27 && t < .49 && target.x > 127 && target.x < 197;
  return t >= 1 || (target.bonus && target.age >= target.lifetime);
}

export function shieldPoint(target) {
  const offset = SHIELD.contact.ahead * target.scale;
  return {
    x: target.x + Math.cos(target.heading) * offset,
    y: target.y + Math.sin(target.heading) * offset + SHIELD.contact.down * target.scale
  };
}
