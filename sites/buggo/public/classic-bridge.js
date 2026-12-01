// This script observes the original game's inputs for BugGO without changing its rules.
(() => {
  const host = window.parent;
  const origin = location.origin;
  const send = message => host.postMessage(message, origin);
  const status = document.querySelector("#save-status");
  const account = document.querySelector("#game-account");
  const retry = document.querySelector("#retry-score");
  const rank = document.querySelector("#rank-result");
  let trace = null;

  const random = Math.random;
  Math.random = () => {
    const roll = random();
    if (trace) trace.rolls.push(roll);
    return roll;
  };

  const updateOriginal = update;
  update = dt => {
    if (trace) trace.frames.push(dt);
    updateOriginal(dt);
  };

  const finishOriginal = finish;
  finish = () => {
    finishOriginal();
    status.textContent = host === window ? "" : "Đang kiểm tra lượt săn…";
    account.hidden = true;
    retry.hidden = true;
    rank.hidden = true;
    const finished = trace;
    trace = null;
    send({ type: "finish", trace: finished });
  };

  document.addEventListener("click", event => {
    if (!event.target.closest("#start, #restart")) return;
    trace = { frames: [], rolls: [], shots: [] };
    send({ type: "start" });
  }, true);

  canvas.addEventListener("pointerdown", event => {
    if (!trace || state !== "playing" || remaining <= 0 || shot || !event.isPrimary || event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    trace.shots.push([trace.frames.length, event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height]);
  }, true);

  function paintSound() {
    soundButton.textContent = muted ? "♪̸" : "♪";
    soundButton.title = soundButton.getAttribute("aria-label");
  }
  paintSound();
  soundButton.addEventListener("click", () => {
    paintSound();
    send({ type: "sound" });
  });
  retry.addEventListener("click", () => {
    retry.hidden = true;
    status.textContent = "Đang kiểm tra lượt săn…";
    send({ type: "retry" });
  });

  window.addEventListener("message", ({ data, origin: senderOrigin, source }) => {
    if (source !== host || senderOrigin !== origin || !data) return;
    if (data.type === "pause") pause();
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
        rank.textContent = `Hạng ${data.result.rank} · Tất cả thời gian`;
        rank.hidden = false;
      }
    }
  });
  send({ type: "ready" });
})();
