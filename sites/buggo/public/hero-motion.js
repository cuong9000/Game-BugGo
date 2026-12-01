(() => {
  "use strict";

  const rest = "translate(0, 0) scale(1)";
  const settle = "cubic-bezier(.22, 1, .36, 1)";

  function mount(hero) {
    const stage = hero?.querySelector(".hero-motion-stage");
    const image = stage?.querySelector("picture > img");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!image || !stage.animate || reduced.matches) return () => {};

    const listeners = new AbortController();
    const { signal } = listeners;
    let state = "waiting";
    let visible = !("IntersectionObserver" in window);
    let observer;
    let animation;

    function stop() {
      if (state === "done") return;
      state = "done";
      listeners.abort();
      observer?.disconnect();
      animation?.cancel();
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
      if (!visible || document.hidden) {
        state = "waiting";
        return;
      }

      const compact = window.matchMedia("(max-width: 760px)").matches;
      state = "running";
      animation = stage.animate([
        { transform: compact ? "translate(0, 7px) scale(.99)" : "translate(18px, 10px) scale(.985)", opacity: .72 },
        { transform: rest, opacity: 1 }
      ], { duration: 620, easing: settle });
      animation.finished.then(stop, stop);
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
