import { SHIELD } from "./insect-config.js";
import { TICK_RATE } from "./round-state.js";

export function drawInsectShield(ctx, target, x, y, time, reduced) {
  if (!target.hasShield) return;
  const gold = target.kind === "rare";
  const age = (time - (target.shieldTime ?? -1)) * TICK_RATE;
  ctx.save();
  ctx.translate(x + SHIELD.contact.ahead * target.scale, y + SHIELD.contact.down * target.scale);
  ctx.scale(target.scale, target.scale);
  if (!reduced && age >= 0 && age < SHIELD.shakeTicks) {
    ctx.rotate(Math.sin(age * .73) * .20 * (1 - age / SHIELD.shakeTicks));
  }
  ctx.beginPath();
  ctx.moveTo(-11,-10);
  ctx.quadraticCurveTo(0,-14,11,-10);
  ctx.lineTo(9,2);
  ctx.quadraticCurveTo(7,8,0,12);
  ctx.quadraticCurveTo(-7,8,-9,2);
  ctx.closePath();
  ctx.fillStyle = gold ? "#ffd253" : "#bdebf7";
  ctx.strokeStyle = gold ? "#b97720" : "#537e94";
  ctx.lineWidth = 2.3;
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gold ? "#fffaac" : "#eefcff";
  ctx.fillRect(-7,-8,3,3);
  ctx.fillRect(4,-8,3,3);
  if (target.shieldHP < target.maxShieldHP) {
    ctx.beginPath();
    ctx.moveTo(-3,-10); ctx.lineTo(1,-4); ctx.lineTo(-2,1); ctx.lineTo(3,10);
    ctx.strokeStyle = gold ? "#81531e" : "#365c6c";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}
