export const PREVIOUS_PROGRESSION_RULES = "progression-v1";
export const RAIN_PROGRESSION_RULES = "progression-v2";
export const PRE_HARD_PROGRESSION_RULES = "progression-v3";
export const PROGRESSION_RULES = "progression-v4";
export const PROGRESSION_VERSIONS = [PREVIOUS_PROGRESSION_RULES, RAIN_PROGRESSION_RULES, PRE_HARD_PROGRESSION_RULES, PROGRESSION_RULES];
export const isProgressionRules = rules => PROGRESSION_VERSIONS.includes(rules);

export const LEVELS = Object.freeze([
  { score: 0, seconds: 0, interval: 62, limit: 7, speed: [46, 78], size: [.79, 1.02], rare: 0, bee: 0, pattern: "calm" },
  { score: 100, seconds: 10, interval: 53, limit: 8, speed: [59, 93], size: [.77, 1], rare: 0, bee: 0, pattern: "wave" },
  { score: 250, seconds: 10, interval: 46, limit: 9, speed: [89, 129], size: [.76, .98], rare: 0, bee: 0, pattern: "fast" },
  { score: 450, seconds: 10, interval: 42, limit: 10, speed: [83, 126], size: [.75, .97], rare: .29, bee: 0, pattern: "fast" },
  { score: 700, seconds: 15, interval: 39, limit: 11, speed: [87, 131], size: [.74, .97], rare: .28, bee: .10, pattern: "wave" },
  { score: 1000, seconds: 15, interval: 78, limit: 12, speed: [91, 137], size: [.74, .96], rare: .29, bee: .10, pattern: "group" },
  { score: 1400, seconds: 15, interval: 35, limit: 13, speed: [94, 145], size: [.73, .95], rare: .32, bee: .11, pattern: "hide" },
  { score: 1900, seconds: 20, interval: 32, limit: 14, speed: [97, 151], size: [.73, .94], rare: .34, bee: .12, pattern: "dodge" },
  { score: 2500, seconds: 20, interval: 33, limit: 15, speed: [102, 159], size: [.72, .94], rare: .36, bee: .13, pattern: "mix" },
  { score: 3200, seconds: 30, interval: 31, limit: 16, speed: [108, 165], size: [.71, .93], rare: .36, bee: .14, pattern: "mix" }
]);

export function createLevelManager(configurations = LEVELS) {
  let index = 0;
  return {
    get level() { return index + 1; },
    get config() { return configurations[index]; },
    progress(score) {
      const next = configurations[index + 1];
      if (!next) return { percent: 100, next: null };
      const floor = configurations[index].score;
      return { percent: Math.max(0, Math.min(100, (score - floor) * 100 / (next.score - floor))), next: next.score };
    },
    advance(score) {
      let reward = 0;
      const previous = index;
      while (configurations[index + 1]?.score <= score) reward += configurations[++index].seconds;
      return index === previous ? null : { level: index + 1, reward };
    }
  };
}
