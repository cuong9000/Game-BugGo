export function progressionHudMarkup() {
  return `<div class="progression-hud" data-progression hidden>
    <span class="progression-combo" data-combo>Combo ×0</span>
  </div>`;
}

export function createProgressionHud(root) {
  const label = root.querySelector("[data-combo]");
  let previousCombo;

  return (engine, visible) => {
    if (root.hidden === visible) root.hidden = !visible;
    if (!visible || engine.combo === previousCombo) return;
    previousCombo = engine.combo;
    label.textContent = "Combo ×" + engine.combo;
    root.classList.toggle("has-combo", engine.combo > 1);
  };
}
