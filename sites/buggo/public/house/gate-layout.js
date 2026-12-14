export const gateLayout = Object.freeze({
  x: 3.52,
  y: -1.04,
  z: 36.4,
  opening: 1.16,
  spring: 3.35
});

export function trailX(z) {
  const index = (z - 5.42) / .91;
  if (index <= 15) return .91 + .16 * index + Math.sin(index * .36) * .4;
  const progress = Math.min(1, (z - 19.07) / (gateLayout.z - 19.07));
  return 3.001 + (gateLayout.x - 3.001) * progress + Math.sin(progress * Math.PI) * .45;
}
