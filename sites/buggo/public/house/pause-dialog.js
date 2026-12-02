import { icon } from "../ui.js";

export function pauseDialogMarkup() {
  return `<dialog class="arena-pause-card" data-pause-dialog aria-labelledby="arena-paused">
    <h2 id="arena-paused">Tạm dừng</h2>
    <div class="arena-pause-actions">
      <button type="button" class="button button-primary" data-pause-action="resume" autofocus>${icon("play", 18)} Chơi tiếp</button>
      <button type="button" class="button button-quiet" data-pause-action="restart">${icon("replay", 18)} Chơi lại</button>
    </div>
  </dialog>`;
}

export function bindPauseDialog(dialog, { resume, restart }, signal) {
  dialog.addEventListener("click", event => {
    const action = event.target.closest("[data-pause-action]")?.dataset.pauseAction;
    if (!dialog.open) return;
    if (action === "resume") resume();
    else if (action === "restart") restart();
  }, { signal });
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape" && event.repeat) event.preventDefault();
  }, { signal });
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    resume();
  }, { signal });

  return paused => {
    if (paused && !dialog.open) dialog.showModal();
    else if (!paused && dialog.open) dialog.close();
  };
}
