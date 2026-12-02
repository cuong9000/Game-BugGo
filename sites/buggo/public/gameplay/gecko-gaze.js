export function createGazePointer() {
  const position = { x: 0, y: 0 };
  let expires = -Infinity;
  return {
    track(event) {
      if (!event.isPrimary) return false;
      position.x = event.clientX;
      position.y = event.clientY;
      expires = event.pointerType === "touch" ? performance.now() + 900 : Infinity;
      return true;
    },
    read(now) { return now < expires ? position : null; },
    clear() { expires = -Infinity; }
  };
}

export function createGeckoGaze() {
  const direction = { x: 0, y: 0 };
  let previous;
  return {
    direction,
    reset() {
      direction.x = direction.y = 0;
      previous = undefined;
    },
    sample(target, center, width, height, now, reduced) {
      const x = target ? (target.x - center.x) / Math.max(52, width * .30) : 0;
      const y = target ? (target.y - center.y) / Math.max(60, height * .40) : 0;
      const magnitude = Math.max(1, Math.hypot(x, y));
      const elapsed = previous === undefined ? 1000 / 60 : Math.max(0, now - previous);
      const mix = reduced ? 1 : 1 - Math.exp(-elapsed / 64);
      direction.x += (x / magnitude - direction.x) * mix;
      direction.y += (y / magnitude - direction.y) * mix;
      previous = now;
      return direction;
    }
  };
}
