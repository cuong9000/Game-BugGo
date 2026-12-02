export const GROWTH_SECONDS = .86;

// Stature, trunk width/height/depth, head height and size, eye size and
// roundness, arm length, leg length and spread, tail length and height,
// and shoulder/snout posture. Each stage starts with its skin and marking accents.
const profiles = [
  ["Sơ sinh", "#A8D5BA", "#F3CD83", .86, .72, .67, .79, 1.07, 1.07, 1.17, 1.05, .56, .60, .73, .31, .49, .24, -.09],
  ["Tắc kè con", "#66BB6A", "#EAC888", .88, .76, .73, .82, 1.13, 1.05, 1.14, 1.03, .65, .67, .78, .42, .60, .20, -.07],
  ["Tắc kè nhi đồng", "#2E7D32", "#D6E78C", .90, .81, .79, .87, 1.20, 1.03, 1.10, 1.02, .73, .74, .84, .54, .70, .15, -.05],
  ["Tắc kè thiếu niên", "#26C6DA", "#ADECE7", .92, .86, .85, .91, 1.27, 1.01, 1.06, 1, .81, .82, .90, .67, .80, .10, -.03],
  ["Tắc kè đang trưởng thành", "#2196F3", "#A8DBFF", .95, .93, .92, .96, 1.38, .99, 1.02, .98, .91, .91, .96, .83, .90, .06, -.01],
  ["Tắc kè trưởng thành", "#FBC02D", "#FFF2AC", .98, .99, .99, 1, 1.48, .98, 1, .96, .99, .99, 1.01, .99, 1, .02, .01],
  ["Tắc kè săn mồi", "#FB8C00", "#FFDA7E", 1.00, 1.04, 1.04, 1.04, 1.53, .96, .98, .93, 1.06, 1.04, 1.06, 1.08, 1.06, -.03, .05],
  ["Tắc kè săn mồi tinh nhuệ", "#E53935", "#FFC77C", 1.025, 1.09, 1.08, 1.08, 1.58, .96, .96, .91, 1.12, 1.09, 1.09, 1.16, 1.11, -.06, .07],
  ["Tắc kè cấp cao", "#8E44AD", "#E3B9FF", 1.045, 1.14, 1.12, 1.11, 1.62, .97, .97, .90, 1.18, 1.13, 1.12, 1.24, 1.17, -.09, .08],
  ["Vua tắc kè", "#FFD700", "#FFF5A4", 1.06, 1.19, 1.15, 1.14, 1.66, .99, .99, .89, 1.24, 1.16, 1.15, 1.32, 1.22, -.11, .09]
];

const fields = [
  "stature", "torsoWidth", "torsoHeight", "torsoDepth", "headHeight", "headSize", "eyeSize", "eyeRoundness",
  "armLength", "legLength", "stance", "tailLength", "tailHeight", "armPitch", "headPitch"
];

export const EVOLUTION_STAGES = Object.freeze(profiles.map(([name, accent, markings, ...values], index) =>
  Object.freeze({ level: index + 1, name, accent, markings, ...Object.fromEntries(fields.map((field, i) => [field, values[i]])) })
));

export function stagePose(age, output = {}) {
  const value = Math.min(EVOLUTION_STAGES.length, Math.max(1, age));
  const start = Math.floor(value) - 1;
  const from = EVOLUTION_STAGES[start];
  const to = EVOLUTION_STAGES[Math.min(start + 1, EVOLUTION_STAGES.length - 1)];
  const ratio = value - start - 1;
  for (const field of fields) output[field] = from[field] + (to[field] - from[field]) * ratio;
  return output;
}

export function createEvolutionTimeline() {
  let from = 1;
  let target = 1;
  let start = 0;
  const sample = { age: 1, progress: 1 };

  function reset(level = 1) {
    from = target = level;
    sample.age = level;
    sample.progress = 1;
    return sample;
  }

  return {
    reset,
    update(level, elapsed, reduced) {
      if (reduced || level < target) return reset(level);
      if (level !== target) {
        from = sample.age;
        target = level;
        start = elapsed;
      }
      if (from === target) return sample;
      const ratio = Math.min(1, Math.max(0, (elapsed - start) / GROWTH_SECONDS));
      const ease = ratio * ratio * (3 - 2 * ratio);
      sample.age = from + (target - from) * ease;
      sample.progress = ratio;
      if (ratio === 1) from = target;
      return sample;
    }
  };
}
