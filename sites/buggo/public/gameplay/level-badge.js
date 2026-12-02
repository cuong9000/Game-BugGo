import { EVOLUTION_STAGES } from "./evolution-stages.js";

export function levelBadgeMarkup() {
  const foliage = '<i></i>'.repeat(4);
  return `<div class="evolution-badge" data-evolution-badge hidden role="status">
    <span class="evolution-badge-crown" aria-hidden="true"></span>
    <span class="evolution-badge-laurel" aria-hidden="true">${foliage}</span>
    <strong data-evolution-label>Lv.1</strong>
    <span class="evolution-badge-laurel" aria-hidden="true">${foliage}</span>
  </div>`;
}

export function createLevelBadge(element) {
  const label = element.querySelector("[data-evolution-label]");
  let previous;
  return {
    paint(level, visible) {
      if (element.hidden === visible) element.hidden = !visible;
      if (!visible || level === previous) return;
      const stage = EVOLUTION_STAGES[level - 1];
      label.textContent = "Lv." + level;
      element.setAttribute("aria-label", "Cấp " + level + " · " + stage.name);
      element.style.setProperty("--level-accent", stage.accent);
      element.toggleAttribute("data-royal", level === EVOLUTION_STAGES.length);
      previous = level;
    },
    feetY(field, gap = 22) {
      const bounds = field.getBoundingClientRect();
      const badge = element.getBoundingClientRect();
      return badge.height ? Math.max(bounds.height * .6, badge.top - bounds.top - gap) : bounds.height * .93;
    }
  };
}
