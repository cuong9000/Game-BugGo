import { clamp } from "./arena-layout.js";

export const SWALLOW_MS = 1040;

export function introStep(start, end, value) {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

const mix = (from, to, amount) => from + (to - from) * amount;
const perches = [
  [-.51, -1, 0, -.22, .32],
  [-1, -.12, -.54, 0, .78],
  [1, -.57, .54, 0, -.76],
  [.79, 1, 0, .23, -.32]
];

export function introFlyPose(index, source, viewport, intro, mouth) {
  const { width, height } = viewport;
  const { halfWidth, halfHeight, elapsed, progress } = intro;
  const centerX = intro.centerX ?? width / 2;
  const centerY = intro.centerY ?? height / 2;
  const pixels = clamp(Math.min(width, height) * .077, 18, 56) * (.88 + source.scale * .15);
  const [edgeX, edgeY, offsetX, offsetY, yaw] = perches[index % perches.length];
  const perchX = centerX + edgeX * halfWidth + offsetX * pixels;
  const perchY = centerY + edgeY * halfHeight + offsetY * pixels;
  const glide = introStep(.03 + index * .095, 1.08 + index * .13, elapsed);
  const arc = Math.sin(glide * Math.PI);
  const pull = progress === null ? 0 : introStep(.20 + index * .035, .70 + index * .039, progress);
  const curl = Math.sin(pull * Math.PI);
  return {
    x: mix(mix(source.x, perchX, glide), mouth.x, pull) + curl * Math.sign(perchX - centerX) * pixels * 1.16,
    y: mix(mix(source.y, perchY, glide) + arc * pixels * (index === 3 ? .82 : -.67), mouth.y, pull),
    pixels: pixels * mix(.89, 1, glide),
    scale: 1 - introStep(.13, 1, pull),
    pull,
    yaw: mix(mix(source.direction * .53, yaw, glide), 0, pull),
    pitch: -.08 + .59 * curl,
    roll: curl * yaw * .60,
    flapping: Math.max(1 - introStep(.57, 1, glide), .80 * curl)
  };
}

export function paintIntroCard(card, viewport, mouth, progress, intro = {}) {
  const centerX = intro.centerX ?? viewport.width / 2;
  const centerY = intro.centerY ?? viewport.height / 2;
  const pull = introStep(.23, .79, progress);
  const anticipation = Math.sin(Math.PI * introStep(.04, .24, progress));
  const x = mix(centerX, mouth.x, pull) - Math.sin(pull * Math.PI) * 25;
  const y = mix(centerY, mouth.y, pull) - anticipation * 5;
  const scale = 1 + .035 * anticipation - .99 * pull;
  card.style.transform = "translate(-50%, -50%) translate3d(" + (x - centerX) + "px, " +
    (y - centerY) + "px, 0) rotate(" + (pull * -16 + anticipation * 2) + "deg) scale(" + scale + ")";
  card.style.opacity = 1 - introStep(.59, .79, progress);
  return { x, y, pull };
}

export function createArenaIntro(card, redraw) {
  let openedAt;
  let swallowAt;
  let halfWidth = 0;
  let halfHeight = 0;
  const observer = new ResizeObserver(entries => {
    const box = entries[0].borderBoxSize?.[0];
    halfWidth = (box?.inlineSize ?? card.offsetWidth) / 2;
    halfHeight = (box?.blockSize ?? card.offsetHeight) / 2;
    redraw();
  });
  observer.observe(card);
  return {
    get swallowing() { return swallowAt !== undefined; },
    start(now) {
      openedAt ??= now;
      swallowAt = now;
      card.inert = true;
      card.dataset.swallowing = "";
    },
    finished(now, reduced) {
      return this.swallowing && (reduced || now - swallowAt >= SWALLOW_MS);
    },
    sample(now, reduced) {
      openedAt ??= now;
      return {
        card,
        centerX: card.offsetLeft,
        centerY: card.offsetTop,
        halfWidth: halfWidth || card.offsetWidth / 2,
        halfHeight: halfHeight || card.offsetHeight / 2,
        elapsed: reduced ? Infinity : Math.max(0, ((swallowAt ?? now) - openedAt) / 1000),
        progress: this.swallowing ? clamp((now - swallowAt) / SWALLOW_MS, 0, 1) : null
      };
    },
    destroy() { observer.disconnect(); }
  };
}
