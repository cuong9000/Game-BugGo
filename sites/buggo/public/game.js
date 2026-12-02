import { activePath, icon } from "./ui.js";
import { PROGRESSION_RULES } from "./gameplay/levels.js";
import { bindPauseDialog, pauseDialogMarkup } from "./house/pause-dialog.js";
import { getSiteAudio } from "./audio/audio-manager.js";

export function mountGame(main, options) {
  const playfield = `<iframe class="playfield arcade-frame" title="Màn chơi Tắc kè săn mồi" src="/classic.html?progression=1${options.inHub ? "&hub=1" : ""}" allow="autoplay"></iframe>`;
  main.innerHTML = options.inHub
    ? `<div class="hub-embedded-game">${playfield}</div>`
    : `<section class="wrap game-layout" aria-labelledby="play-title">
    <aside class="game-aside">
      <a class="back-link" href="#${activePath}">${icon("back", 18)} Giới thiệu game</a>
      <p class="eyebrow">${icon("bath", 19)} PHÒNG TẮM</p>
      <h1 id="play-title">Tắc kè<br>săn mồi</h1>
      <p>Chạm hoặc bấm vào ruồi đang bay để bắt.</p>
      <div class="aside-facts">
        <span>${icon("clock")} 45 giây ban đầu</span>
        <span>${icon("star")} Ruồi thường 10 điểm · Ruồi hiếm 30 điểm</span>
        <span>${icon("clock")} Đồng hồ cộng 5 giây</span>
      </div>
      <button class="button button-quiet" type="button" data-game-rules>${icon("target")} Cách chơi</button>
    </aside>
    <div class="arcade">
      <div class="arcade-top"><a class="back-link" href="#${activePath}">${icon("back", 18)} Giới thiệu game</a><strong>Tắc kè săn mồi</strong></div>
      ${playfield}
    </div>
  </section>`;
  main.insertAdjacentHTML("beforeend", pauseDialogMarkup());
  const game = main.querySelector(".arcade-frame");
  const connection = connectClassic(game, {
    ...options,
    rules: PROGRESSION_RULES,
    onGamePhase(phase) {
      showPause(phase === "paused");
      options.onGamePhase?.(phase);
    }
  });
  const showPause = bindPauseDialog(main.querySelector("[data-pause-dialog]"), connection, connection.signal);
  const compactHud = matchMedia("(max-width: 600px), (max-height: 500px) and (orientation: landscape)");
  const syncHudLayout = () => game.contentDocument?.body?.classList.toggle("compact-game-hud", compactHud.matches);
  game.addEventListener("load", syncHudLayout, { signal: connection.signal });
  compactHud.addEventListener("change", syncHudLayout, { signal: connection.signal });
  main.querySelector("[data-game-rules]")?.addEventListener("click", () => {
    connection.pause();
    options.openRules();
  }, { signal: connection.signal });
  const destroy = () => {
    showPause(false);
    connection.destroy();
    game.remove();
  };
  destroy.pause = connection.pause;
  return destroy;
}

export function connectClassic(game, options) {
  const abort = new AbortController();
  const { signal } = abort;
  const progressive = options.rules === PROGRESSION_RULES;
  const prepareRound = payload => options.api("rounds", "POST", payload).catch(() => null);
  const send = message => game.contentWindow?.postMessage(message, location.origin);
  const notify = outcome => options.onOutcome ? options.onOutcome(outcome) : send({ type: "savescore", ...outcome });
  let nextRound = progressive ? null : prepareRound({});
  let round;
  let completed;
  let frameWindow;
  let reports = Promise.resolve();

  function report(result) {
    if (!result || result.reporting) return;
    result.reporting = true;
    // Keep the completed round eligible for saving even after leaving the
    // arena or starting the next round. Only the latest result may update its UI.
    reports = reports.then(async () => {
      try {
        const session = await result.round;
        const outcome = await options.reportRound(session ? { id: session.id, trace: result.trace } : null);
        if (!signal.aborted && result === completed) notify(outcome);
      } catch {
        if (!signal.aborted && result === completed) notify({ label: "Chưa lưu được lượt săn.", retry: true });
      } finally {
        result.reporting = false;
      }
    });
  }

  window.addEventListener("message", ({ data, origin, source }) => {
    if (origin !== location.origin || source !== game.contentWindow || !data) return;
    switch (data.type) {
      case "panel":
        if (data.name === "profile" || data.name === "leaderboard") options.onPanel?.(data.name);
        break;
      case "home":
        options.onReturnHome?.();
        break;
      case "ready":
        frameWindow = source;
        send({ type: "sound", muted: options.isMuted() });
        break;
      case "sound":
        options.syncSound();
        break;
      case "game-phase":
        options.onGamePhase?.(data.phase);
        break;
      case "start":
        round = progressive ? prepareRound({ rules: PROGRESSION_RULES, seed: data.seed }) : nextRound;
        completed = null;
        break;
      case "finish":
        if (!round || completed || !data.trace) break;
        completed = { round, trace: data.trace, reporting: false };
        if (!progressive) nextRound = prepareRound({});
        report(completed);
        break;
      case "retry":
        report(completed);
        break;
    }
  }, { signal });
  window.addEventListener("buggo:sound", () => send({ type: "sound", muted: options.isMuted() }), { signal });
  return {
    signal,
    pause: () => send({ type: "pause" }),
    resume: () => send({ type: "resume" }),
    restart: () => send({ type: "restart" }),
    destroy() {
      abort.abort();
      getSiteAudio().detach(frameWindow ?? game.contentWindow);
    }
  };
}
