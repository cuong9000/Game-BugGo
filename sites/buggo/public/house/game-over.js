import { activePath, icon } from "../ui.js";

export const GAME_OVER = "GAME_OVER";

const confetti = [
  [-148,-66,21,5], [-133,40,24,64], [-115,-106,44,107], [-95,76,205,122],
  [-78,-133,25,131], [-54,102,70,57], [-38,-112,139,91], [-15,110,43,118],
  [18,-127,185,25], [42,106,14,133], [61,-101,60,57], [79,78,186,114],
  [97,-126,25,84], [112,57,55,16], [126,-83,170,62], [141,32,28,98]
];
const palette = ["#f8b531", "#6baf53", "#ef8d67", "#4ba6a5", "#f2cb55"];

export function gameOverMarkup() {
  const particles = confetti.map(([x, y, spin, delay], index) =>
    `<i style="--x:${x}px;--y:${y}px;--spin:${spin}deg;--delay:${delay}ms;--color:${palette[index % palette.length]}"></i>`
  ).join("");
  return `<dialog class="arena-over" data-game-over aria-labelledby="game-over-title" aria-describedby="game-over-description game-over-summary">
    <div class="arena-over-score" aria-hidden="true">
      ${icon("star", 18)}<div><strong data-final-value>0</strong><span>ĐIỂM</span></div>${icon("star", 18)}
    </div>
    <span class="sr-only" id="game-over-summary"></span>
    <div class="arena-over-record" data-new-record hidden>${icon("trophy", 16)} Kỷ lục mới!</div>
    <div class="arena-over-art" aria-hidden="true">
      <div class="arena-over-portrait" data-result-portrait></div>
      <div class="arena-over-confetti" hidden>${particles}</div>
    </div>
    <h2 id="game-over-title">Ôi không! Hết giờ rồi!</h2>
    <p id="game-over-description">Tắc kè vẫn còn đói bụng! Thử lại và phá kỷ lục nhé!</p>
    <div class="arena-over-actions">
      <button type="button" class="icon-button arena-over-side" data-arena-action="home" aria-label="Về BugGO House" title="Về BugGO House">${icon("home", 23)}</button>
      <button type="button" class="button arena-over-replay" data-arena-action="restart" autofocus>${icon("play", 18)} Chơi lại</button>
      <button type="button" class="icon-button arena-over-side" data-arena-action="share" aria-label="Chia sẻ kết quả" title="Chia sẻ kết quả">${icon("share", 23)}</button>
    </div>
    <p class="arena-over-shared" role="status" hidden></p>
    <input class="arena-over-copy" type="text" aria-label="Nội dung để sao chép" readonly hidden>
    <div class="sr-only" data-round-save-status role="status"></div>
  </dialog>`;
}

export function createGameOver(root, createPortrait, signal) {
  const score = root.querySelector("[data-final-value]");
  const summary = root.querySelector("#game-over-summary");
  const newRecord = root.querySelector("[data-new-record]");
  const confetti = root.querySelector(".arena-over-confetti");
  const portraitHost = root.querySelector("[data-result-portrait]");
  const shareStatus = root.querySelector(".arena-over-shared");
  const copyField = root.querySelector(".arena-over-copy");
  const saveStatus = root.querySelector("[data-round-save-status]");
  let result;
  let started;
  let portrait;

  root.addEventListener("cancel", event => event.preventDefault(), { signal });

  function clearShare() {
    shareStatus.hidden = true;
    shareStatus.textContent = "";
    copyField.hidden = true;
  }

  return {
    show(snapshot, now) {
      if (root.open) return;
      result = snapshot;
      started = now;
      score.textContent = "0";
      summary.textContent = snapshot.score + " điểm" + (snapshot.newRecord ? ". Kỷ lục mới!" : "");
      newRecord.hidden = confetti.hidden = !snapshot.newRecord;
      root.toggleAttribute("data-record", snapshot.newRecord);
      clearShare();
      saveStatus.textContent = "";
      root.showModal();
      if (!portrait && !portraitHost.hasChildNodes()) {
        portrait = createPortrait(portraitHost);
        if (!portrait) {
          const fallback = document.createElement("img");
          fallback.src = "/assets/tac-ke.png";
          fallback.alt = "";
          portraitHost.append(fallback);
        }
      }
      portrait?.reset(snapshot.newRecord);
    },
    hide() {
      result = null;
      if (root.open) root.close();
    },
    paint(now, reduced) {
      if (!result || !root.open) return false;
      const elapsed = Math.max(0, now - started);
      const fraction = reduced ? 1 : Math.min(elapsed / 760, 1);
      const count = String(Math.round(result.score * (1 - (1 - fraction) ** 3)));
      if (score.textContent !== count) score.textContent = count;
      portrait?.paint(elapsed, reduced);
      return !reduced && (fraction < 1 || Boolean(portrait));
    },
    announceSave(outcome) {
      if (root.open) saveStatus.textContent = outcome.label;
    },
    async share() {
      const selected = result;
      if (!selected) return;
      const title = "Tắc kè săn mồi · BugGO";
      const text = "Mình vừa ghi " + selected.score + " điểm trong Tắc kè săn mồi!";
      const url = new URL("/#" + activePath + "/play", location.origin).href;
      if (navigator.share) {
        try {
          await navigator.share({ title, text, url });
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }

      const payload = text + " " + url;
      try {
        await navigator.clipboard.writeText(payload);
        if (selected !== result) return;
        shareStatus.textContent = "Đã sao chép kết quả";
        shareStatus.hidden = false;
        copyField.hidden = true;
      } catch {
        if (selected !== result) return;
        shareStatus.hidden = true;
        copyField.value = payload;
        copyField.hidden = false;
        copyField.select();
      }
    },
    destroy() {
      this.hide();
      portrait?.destroy();
    }
  };
}
