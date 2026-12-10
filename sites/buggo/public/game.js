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
      <p>Chạm hoặc bấm vào vùng săn để phóng lưỡi.<br>Bắt ruồi liên tiếp để tăng combo.<br>Bắt nhầm ong khi săn thường sẽ mất 5 giây.</p>
      <div class="aside-facts">
        <span>${icon("clock")} 45 giây ban đầu</span>
        <span>${icon("star")} Ruồi thường 10 điểm · Ruồi hiếm 30 điểm</span>
        <span>${icon("clock")} Đồng hồ cộng 5 giây</span>
      </div>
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
  destroy.pause = () => {const playing=game.contentWindow?.buggoExitSnapshot?.()?.state==='playing';if(playing)connection.pause();return playing;};
  destroy.resume = connection.resume;
  destroy.getExitState = () => {const snapshot=game.contentWindow?.buggoExitSnapshot?.();return {active:['playing','paused','result'].includes(snapshot?.state),guest:!options.getUser?.()?.id};};
  destroy.saveAndExit = () => connection.saveAndExit(game.contentWindow?.buggoExitSnapshot?.());
  return destroy;
}

export function connectClassic(game, options) {
  const abort = new AbortController();
  const { signal } = abort;
  const progressive = options.rules === PROGRESSION_RULES;
  const prepareRound = payload => options.api("rounds", "POST", payload).then(result=>({...result,receivedAt:performance.now()})).catch(() => null);
  const send = message => game.contentWindow?.postMessage(message, location.origin);
  const notify = outcome => options.onOutcome ? options.onOutcome(outcome) : send({ type: "savescore", ...outcome });
  let nextRound = progressive ? null : prepareRound({});
  let round;
  let completed;
  let frameWindow;
  let reports = Promise.resolve();
  let roundOwner=null,exitSave=null;

  function report(result) {
    if (!result || result.reporting) return;
    result.reporting = true;
    // Keep the completed round eligible for saving even after leaving the
    // arena or starting the next round. Only the latest result may update its UI.
    reports = reports.then(async () => {
      try {
        const session = await result.round;
        const outcome = await options.reportRound(session ? { id: session.id, trace: result.trace } : null);
        result.outcome=outcome;
        if (!signal.aborted && result === completed) notify(outcome);
      } catch {
        result.outcome={ label: "Chưa lưu được lượt săn.", retry: true };
        if (!signal.aborted && result === completed) notify(result.outcome);
      } finally {
        result.reporting = false;
      }
    });
  }

  window.addEventListener("message", ({ data, origin, source }) => {
    if (origin !== location.origin || source !== game.contentWindow || !data) return;
    switch (data.type) {
      case "panel":
        if (data.name === "profile" || data.name === "leaderboard") options.onPanel?.(data.name,data.gameId);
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
        roundOwner=options.getUser?.()?.id??null;exitSave=null;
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
    async saveAndExit(snapshot){
      game.contentWindow?.buggoSaveExitLocal?.();
      if(!options.getUser?.()?.id){await reports;return;}
      if(!roundOwner)throw new Error('Lượt này bắt đầu khi chưa đăng nhập nên chỉ lưu trên thiết bị.');
      if(!snapshot?.trace){if(completed?.outcome?.retry)report(completed);await reports;if(completed?.outcome?.retry)throw new Error(completed.outcome.label||'Chưa lưu được kết quả online.');return;}
      if(exitSave)return exitSave;
      const currentRound=round,owner=roundOwner,trace=structuredClone(snapshot.trace),endTick=snapshot.tick;
      exitSave=(async()=>{const session=await currentRound;if(!session?.id)throw new Error('Chưa tạo được phiên online. Hãy thử lại hoặc chơi tiếp.');
        if(signal.aborted||options.getUser?.()?.id!==owner)throw new Error('Tài khoản hoặc lượt chơi đã thay đổi.');
        const remaining=Math.max(0,Math.ceil(endTick*10)-(performance.now()-session.receivedAt));
        if(remaining)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{signal.removeEventListener('abort',cancel);resolve();},remaining);const cancel=()=>{clearTimeout(timer);reject(new Error('Lượt chơi đã đóng.'));};signal.addEventListener('abort',cancel,{once:true});});
        if(signal.aborted||options.getUser?.()?.id!==owner)throw new Error('Tài khoản hoặc lượt chơi đã thay đổi.');
        return options.api('scores','POST',{id:session.id,trace,endTick});
      })().catch(error=>{exitSave=null;throw error;});return exitSave;
    },
    pause: () => send({ type: "pause" }),
    resume: () => send({ type: "resume" }),
    restart: () => send({ type: "restart" }),
    destroy() {
      abort.abort();
      getSiteAudio().detach(frameWindow ?? game.contentWindow);
    }
  };
}
