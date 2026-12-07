export const MAT_PRICE = 200;
export const MAX_PAID_MATS = 360;
export const REWARD_LEVELS = Object.freeze([
  Object.freeze({ paid: 10, free: 2 }),
  Object.freeze({ paid: 14, free: 4 })
]);
export const REWARD_GOAL = REWARD_LEVELS.at(-1).paid;

export function rewardProgress(paid) {
  const next = REWARD_LEVELS.find(level => paid < level.paid);
  const earned = REWARD_LEVELS.findLast(level => paid >= level.paid)?.free || 0;
  return { earned, next, remaining: next ? next.paid - paid : 0 };
}

// Keep earlier selections if a paid reduction shrinks the reward.
export function trimRewardChoices(counts, allowance) {
  let extra = Object.values(counts).reduce((sum, quantity) => sum + quantity, 0) - allowance;
  for (const id of Object.keys(counts).reverse()) {
    if (extra <= 0) break;
    const removed = Math.min(extra, counts[id]);
    counts[id] -= removed;
    extra -= removed;
    if (!counts[id]) delete counts[id];
  }
}
