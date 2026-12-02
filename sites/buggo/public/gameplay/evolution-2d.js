import { createEvolutionTimeline, EVOLUTION_STAGES } from "./evolution-stages.js";
import { atlas } from "./evolution-atlas.js";
import { createGeckoGaze } from "./gecko-gaze.js";

export function createEvolutionSprites() {
  const texture = new Image();
  texture.src = "/assets/house/gecko-evolution.webp?v=gaze";
  const ready = texture.decode().catch(() => {});
  const timeline = createEvolutionTimeline();
  const gaze = createGeckoGaze();
  const anchor = { x: 0, y: 0 };
  const scale = .64;
  const [footX, footY] = atlas.foot;
  const { side } = atlas;

  function tile(ctx, level, open, x, y, weight) {
    if (weight <= 0) return;
    const index = level - 1;
    const col = index % 5;
    const row = 2 * Math.floor(index / 5) + open;
    ctx.globalAlpha = weight;
    ctx.drawImage(texture, col * side, row * side, side, side, x, y, side * scale, side * scale);
  }

  function paintPupils(ctx, level, x, y, weight, direction) {
    if (weight <= 0) return;
    const index = level - 1;
    const column = (index % 5) * side;
    const row = (4 + Math.floor(index / 5)) * side;
    ctx.globalAlpha = weight;
    for (const [cx, cy, rx, ry, tilt] of atlas.eyes[index]) {
      const left = Math.floor(cx - rx);
      const top = Math.floor(cy - ry);
      const width = Math.ceil(cx + rx) - left;
      const height = Math.ceil(cy + ry) - top;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x + cx * scale, y + cy * scale, rx * scale * .97, ry * scale * .97, tilt, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(texture, column + left, row + top, width, height,
        x + (left + direction.x * rx * .43) * scale, y + (top + direction.y * ry * .37) * scale,
        width * scale, height * scale);
      ctx.restore();
    }
  }

  return {
    ready,
    reset() {
      timeline.reset();
      gaze.reset();
    },
    paint(ctx, round, opening, width, height, reduced, feetY, target) {
      if (!texture.naturalWidth) return null;
      const { age, progress } = timeline.update(round?.level ?? 1, round?.elapsed ?? 0, reduced);
      const from = Math.floor(age);
      const to = Math.min(EVOLUTION_STAGES.length, from + 1);
      const blend = age - from;
      const bounce = Math.sin(Math.PI * Math.min(1, Math.max(0, (progress - .08) / .79)));
      const x = width * .49 - footX * scale;
      const ground = feetY ?? height - 64;
      const y = ground - footY * scale - bounce * 6;
      const smile = Math.max(opening, progress < 1 ? Math.sin(Math.PI * Math.max(0, (progress - .39) / .61)) * .7 : 0);
      ctx.save();
      const growing = progress > 0 && progress < 1;
      const golden = Math.max(0, age - 9);
      const strength = (age - 1) / (EVOLUTION_STAGES.length - 1);
      const accent = EVOLUTION_STAGES[Math.round(age) - 1].accent;
      ctx.save();
      ctx.translate(width * .49, ground + 1);
      ctx.scale(1, .29);
      const ringRadius = 36 + strength * 20;
      const ring = ctx.createRadialGradient(0, 0, 5, 0, 0, ringRadius);
      ring.addColorStop(0, accent + "00");
      ring.addColorStop(.56, accent + "12");
      ring.addColorStop(.74, "#fff9dcdf");
      ring.addColorStop(.81, accent + "ab");
      ring.addColorStop(1, accent + "00");
      ctx.fillStyle = ring;
      ctx.fillRect(-ringRadius, -ringRadius, ringRadius * 2, ringRadius * 2);
      ctx.restore();
      if (growing || golden > 0) {
        const centerX = width * .49;
        const centerY = ground - 33 - bounce * 6;
        const radius = 42 + strength * 17;
        const halo = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, radius);
        const hue = golden ? "#FFD700" : accent;
        halo.addColorStop(0, hue + "DD");
        halo.addColorStop(1, hue + "00");
        ctx.fillStyle = halo;
        ctx.globalAlpha = Math.max(golden * .66, growing ? Math.sin(Math.PI * progress) * (.48 + strength * .40) : 0);
        ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
        for (let index = 0; growing && index < 6 + strength * 9; index++) {
          const angle = index * 2.4 + progress;
          const distance = 22 + progress * 26;
          ctx.fillStyle = index % 2 ? accent : "#fffcdb";
          ctx.beginPath();
          ctx.arc(centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance * .68,
            1.4 + index % 3 * .5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      tile(ctx, from, 0, x, y, (1 - blend) * (1 - smile));
      tile(ctx, from, 1, x, y, (1 - blend) * smile);
      if (to !== from) {
        tile(ctx, to, 0, x, y, blend * (1 - smile));
        tile(ctx, to, 1, x, y, blend * smile);
      }
      const [leftEye, rightEye] = atlas.eyes[from - 1];
      const center = {
        x: x + (leftEye[0] + rightEye[0]) / 2 * scale,
        y: y + (leftEye[1] + rightEye[1]) / 2 * scale
      };
      const direction = round?.state === "paused" ? gaze.direction
        : gaze.sample(target, center, width, height, performance.now(), reduced);
      paintPupils(ctx, from, x, y, 1 - blend, direction);
      if (from !== to) paintPupils(ctx, to, x, y, blend, direction);
      ctx.restore();
      const [left, top] = atlas.anchors[from - 1];
      const [right, bottom] = atlas.anchors[to - 1];
      anchor.x = x + (left + (right - left) * blend) * scale;
      anchor.y = y + (top + (bottom - top) * blend) * scale;
      return anchor;
    }
  };
}
