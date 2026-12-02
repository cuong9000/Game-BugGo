export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function arenaLayout(width, height, fieldWidth, fieldHeight) {
  const landscape = width / height > 1.05;
  const xScale = Math.min(width * (landscape ? .87 : .88), height * 1.52) / fieldWidth;
  // Use the same normalized motion and hit areas on every screen. Rendering uses
  // a uniform scale for the models, independently of the flight area's aspect.
  const compact = landscape && width < 790 && height < 490;
  const minFlightY = landscape ? (width <= 565 ? 183 : compact ? 163 : 109) : 180;
  const start = Math.min(height * .60, Math.max(minFlightY, height * (landscape ? .211 : .261)));
  const end = height * (landscape ? .70 : .71);
  const yScale = (end - start) / (607 - 154);
  const left = (width - fieldWidth * xScale) / 2;
  const top = start - 154 * yScale;
  return {
    width, height, xScale, yScale,
    visualScale: Math.sqrt(xScale * yScale),
    toScreenX: x => left + x * xScale,
    toScreenY: y => top + y * yScale,
    toGameX: x => clamp((x - left) / xScale, 0, fieldWidth),
    toGameY: y => clamp((y - top) / yScale, 0, fieldHeight)
  };
}
