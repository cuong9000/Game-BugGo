import { BONUS_FREEZE, BONUS_EXPLOSION, BONUS_RAIN, LEVEL_TRANSITION } from "./insect-rain.js";
import { SHIELD } from "./insect-config.js";
import { FIELD, TICK_RATE } from "./round-state.js";

const colors = {
  normal: ["#318b8c", "#6dd9c3", "#fff1bc"],
  rare: ["#e88727", "#ffc84b", "#fff3ce"],
  bee: ["#f6ba3d", "#8a562d", "#ffec9b"]
};
const shieldColors = { normal: ["#7cb3c9", "#e2f8ff", "#6a91ab"], rare: ["#e0a832", "#fff4b2", "#b87f19"] };

export function insectRainMarkup() {
  return `<canvas class="insect-rain-fx" data-rain-fx aria-hidden="true" hidden></canvas>
    <div class="insect-rain-notice" data-rain-notice role="status" hidden>BONUS TIME! <span data-rain-seconds>5s</span></div>`;
}

export function createInsectRainEffects(root) {
  const canvas = root.querySelector("[data-rain-fx]");
  const notice = root.querySelector("[data-rain-notice]");
  const countdown = notice.querySelector("[data-rain-seconds]");
  const ctx = canvas.getContext("2d");
  const hits = new WeakMap();
  let particles;
  let width = 0;
  let height = 0;

  function paintFreeze(stage, targets, layout, reduced) {
    const warning = stage.age / stage.freezeTicks;
    const pulse = reduced ? .12 : .13 + .12 * Math.sin(warning * (warning + 1) * 10.5);
    ctx.globalAlpha = .14 + .39 * warning + pulse;
    for (const target of targets) {
      const palette = colors[target.kind];
      if (!palette || target.hidden || target.x < 0 || target.x > FIELD.width) continue;
      const x = layout.toScreenX(target.x);
      const y = layout.toScreenY(target.y);
      const radius = Math.max(9, target.scale * layout.visualScale * 22);
      ctx.fillStyle = palette[2];
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * .67, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function pieces(item, palette, count, reduced, shards = false) {
    return Array.from({length:count}, (_, index) => {
      const angle = Math.PI * 2 * (index + Math.random()) / count;
      const reach = (12 + Math.random() * 30) * (reduced ? .36 : 1);
      return { x:item.x, y:item.y, vx:Math.cos(angle) * reach, vy:Math.sin(angle) * reach - 10,
        color:palette[index % palette.length], size:item.scale * (2.8 + Math.random() * 5.6),
        spin:(Math.random() - .5) * 9, angle, shards };
    });
  }

  function paintPieces(items, age, layout, reduced) {
    const zoom = Math.min(1.5, Math.max(.8, layout.visualScale));
    ctx.globalAlpha = (1 - age) ** .78;
    for (const { x, y, vx, vy, color, size, spin, angle, shards } of items) {
      ctx.save();
      ctx.translate(layout.toScreenX(x) + vx * age * zoom,
        layout.toScreenY(y) + (vy * age + age * age * 25) * zoom);
      ctx.rotate(angle + (reduced ? 0 : spin * age));
      ctx.fillStyle = color;
      const edge = size * zoom / 2;
      if (shards) {
        ctx.beginPath();
        ctx.moveTo(-edge, edge);
        ctx.lineTo(0, -edge);
        ctx.lineTo(edge, edge * .36);
        ctx.closePath();
        ctx.fill();
      } else ctx.fillRect(-edge, -edge, edge * 2, edge * 1.34);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  return (stage, targets, effects, elapsed, layout, reduced) => {
    const phase = stage?.phase;
    const freeze = phase === BONUS_FREEZE;
    const burst = phase === BONUS_EXPLOSION;
    const announce = phase === BONUS_RAIN || phase === LEVEL_TRANSITION;
    if (notice.hidden === announce) notice.hidden = !announce;
    if (announce) {
      const time = phase === BONUS_RAIN ? Math.ceil((stage.rainTicks - stage.age) / TICK_RATE) : 0;
      const label = time + "s";
      if (countdown.textContent !== label) countdown.textContent = label;
    }
    if (!burst) particles = null;
    const duration = SHIELD.effectTicks / TICK_RATE;
    const hasShieldImpact = effects.some(effect => effect.shield && elapsed - effect.start < duration);
    if (!ctx || (!freeze && !burst && !hasShieldImpact) || !layout.width || !layout.height) {
      if (!canvas.hidden) {
        canvas.hidden = true;
        canvas.width = canvas.height = width = height = 0;
      }
      return;
    }
    canvas.hidden = false;
    if (layout.width !== width || layout.height !== height) {
      width = layout.width;
      height = layout.height;
      const density = Math.min(devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    }
    ctx.clearRect(0, 0, width, height);
    if (freeze) paintFreeze(stage, targets, layout, reduced);
    if (burst) {
      const count = reduced ? 3 : width < 700 ? 5 : 7;
      particles ??= stage.bursts.flatMap(item => {
        const body = pieces(item, colors[item.kind] ?? colors.normal, count, reduced);
        if (item.shield) body.push(...pieces(item, shieldColors[item.kind], reduced ? 2 : 4, reduced, true));
        return body;
      });
      paintPieces(particles, stage.age / stage.explosionTicks, layout, reduced);
    }
    for (const effect of effects) {
      const age = (elapsed - effect.start) / duration;
      if (!effect.shield || age < 0 || age >= 1) continue;
      let fragments = hits.get(effect);
      if (!fragments) {
        fragments = pieces(effect, shieldColors[effect.kind], effect.broken ? 7 : 4, reduced, effect.broken);
        hits.set(effect, fragments);
      }
      paintPieces(fragments, age, layout, reduced);
    }
  };
}

