import { activePath, icon } from "./ui.js";

export function mountGame(main, options) {
  main.innerHTML = `<section class="wrap game-layout" aria-labelledby="play-title">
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
      <iframe class="playfield arcade-frame" title="Màn chơi Tắc kè săn mồi" src="/classic.html" allow="autoplay"></iframe>
    </div>
  </section>`;
  const game = main.querySelector(".arcade-frame");
  const abort = new AbortController();
  const { signal } = abort;
  const prepareRound = () => options.api("rounds", "POST", {}).catch(() => null);
  const send = message => game.contentWindow?.postMessage(message, location.origin);
  let nextRound = prepareRound();
  let round;
  let finished;
  let generation = 0;

  async function report() {
    const version = generation;
    try {
      const session = await round;
      if (signal.aborted || version !== generation) return;
      const outcome = await options.reportRound(session && finished ? { id: session.id, trace: finished } : null);
      if (!signal.aborted && version === generation) send({ type: "savescore", ...outcome });
    } catch {
      if (!signal.aborted && version === generation) send({ type: "savescore", label: "Chưa lưu được lượt săn.", retry: true });
    }
  }

  window.addEventListener("message", ({ data, origin, source }) => {
    if (origin !== location.origin || source !== game.contentWindow || !data) return;
    switch (data.type) {
      case "ready":
        send({ type: "sound", muted: options.isMuted() });
        break;
      case "sound":
        options.syncSound();
        break;
      case "start":
        generation++;
        round = nextRound;
        finished = null;
        break;
      case "finish":
        finished = data.trace;
        nextRound = prepareRound();
        report();
        break;
      case "retry":
        if (finished) report();
        break;
    }
  }, { signal });
  window.addEventListener("buggo:sound", () => send({ type: "sound", muted: options.isMuted() }), { signal });
  main.querySelector("[data-game-rules]").addEventListener("click", () => {
    send({ type: "pause" });
    options.openRules();
  }, { signal });
  return () => {
    abort.abort();
    game.remove();
  };
}
