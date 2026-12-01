(() => {
  "use strict";

  const rest = "translate(0, 0) scale(1)";
  const settle = "cubic-bezier(.22, 1, .36, 1)";
  const arc = "ease-in-out";

  function mount(hero) {
    const stage = hero?.querySelector(".hero-motion-stage");
    const image = stage?.querySelector("picture > img");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!image?.animate || reduced.matches) return () => {};

    const listeners = new AbortController();
    const { signal } = listeners;
    const canSplit = CSS.supports("clip-path", "polygon(evenodd, 0 0, 100% 0, 0 100%)");
    let state = "waiting";
    let visible = !("IntersectionObserver" in window);
    let observer;
    let fly;
    const animations = [];

    function stop() {
      if (state === "done") return;
      state = "done";
      listeners.abort();
      observer?.disconnect();
      for (const animation of animations) animation.cancel();
      stage.classList.remove("hero-motion-running", "hero-motion-split");
      fly?.remove();
    }

    async function prepareFly() {
      if (!canSplit) return null;
      const copy = new Image();
      copy.alt = "";
      copy.width = image.naturalWidth;
      copy.height = image.naturalHeight;
      copy.src = image.currentSrc || image.src;
      try {
        await copy.decode();
      } catch {
        return null;
      }
      const layer = document.createElement("div");
      layer.className = "hero-motion-fly";
      layer.setAttribute("aria-hidden", "true");
      layer.append(copy);
      return layer;
    }

    async function start() {
      if (state !== "waiting" || !visible || document.hidden) return;
      state = "loading";
      try {
        await image.decode();
      } catch {
        stop();
        return;
      }
      if (signal.aborted) return;
      const layer = await prepareFly();
      if (signal.aborted) return;
      if (!visible || document.hidden) {
        state = "waiting";
        return;
      }

      const compact = window.matchMedia("(max-width: 760px)").matches;
      state = "running";
      stage.classList.add("hero-motion-running");
      if (layer) {
        fly = layer;
        stage.append(fly);
        stage.classList.add("hero-motion-split");
      }

      animations.push(stage.animate([
        { transform: compact ? "translate(0, 7px) scale(.99)" : "translate(18px, 10px) scale(.985)", opacity: .72 },
        { transform: rest, opacity: 1 }
      ], { duration: 620, easing: settle }));

      if (fly) {
        const up = compact ? "translate(-6px, -7px) rotate(-1.5deg)" : "translate(-13px, -14px) rotate(-2deg)";
        const over = compact ? "translate(4px, -3px)" : "translate(8px, -5px)";
        animations.push(fly.animate([
          { transform: "none", offset: 0, easing: arc },
          { transform: up, offset: .38, easing: arc },
          { transform: over, offset: .73, easing: arc },
          { transform: "none", offset: 1 }
        ], { delay: 140, duration: 800 }));
      }
      Promise.all(animations.map(animation => animation.finished)).then(stop, stop);
    }

    if ("IntersectionObserver" in window) {
      // Observe the art itself so a heading above an offscreen image does not trigger it.
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible && state === "running") stop();
        else if (visible) void start();
      });
      observer.observe(stage);
    }

    reduced.addEventListener("change", () => {
      if (reduced.matches) stop();
    }, { signal });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && state === "running") stop();
      else void start();
    }, { signal });
    void start();
    return stop;
  }

  window.BugGOHeroMotion = { mount };
})();

(() => {
  "use strict";

  const hero = document.querySelector("[data-hero-motion]");
  const dialog = document.querySelector("#dialog");
  const rooms = document.querySelector("#world-rooms-title");
  let dispose = window.BugGOHeroMotion.mount(hero);

  function show(template, label) {
    dialog.replaceChildren(document.querySelector(template).content.cloneNode(true));
    if (label) dialog.querySelector(".eyebrow").textContent = label;
    dialog.showModal();
  }

  document.querySelector("[data-replay-motion]").addEventListener("click", () => {
    dispose();
    window.scrollTo({ top: 0, behavior: "instant" });
    dispose = window.BugGOHeroMotion.mount(hero);
  });

  document.addEventListener("click", event => {
    if (event.target.closest("[data-explore]")) {
      rooms.focus({ preventScroll: true });
      rooms.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
    if (event.target.closest("[data-rules]")) show("#preview-rules");
    if (event.target.closest("[data-close]")) dialog.close();

    const room = event.target.closest(".room-card");
    if (!room || room.dataset.room === "hungry-gecko") return;
    event.preventDefault();
    const label = room.querySelector(".room-name").textContent + " · " + room.querySelector("strong").textContent;
    show("#preview-coming-soon", label);
  });
})();
