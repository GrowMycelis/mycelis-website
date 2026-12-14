export const MAT_PRICE = 200;
export const MAX_PAID_MATS = 360;
const FIRST_REWARD = 10;
const SECOND_REWARD = 14;
const REPEAT_EVERY = 8;
const FREE_PER_REWARD = 2;

export function rewardProgress(paid) {
  let earned = 0;
  let previous = 0;
  let nextPaid = FIRST_REWARD;
  if (paid >= SECOND_REWARD) {
    const repeats = Math.floor((paid - SECOND_REWARD) / REPEAT_EVERY);
    earned = (2 + repeats) * FREE_PER_REWARD;
    previous = SECOND_REWARD + repeats * REPEAT_EVERY;
    nextPaid = previous + REPEAT_EVERY;
  } else if (paid >= FIRST_REWARD) {
    earned = FREE_PER_REWARD;
    previous = FIRST_REWARD;
    nextPaid = SECOND_REWARD;
  }
  return { earned, nextPaid, remaining: nextPaid - paid, stagePaid: nextPaid - previous };
}

export function nextRewardMessage(paid, { earned, nextPaid, remaining }) {
  if (nextPaid > MAX_PAID_MATS) return '';
  return 'Add ' + remaining + (paid ? ' more' : '') + ' paid mats to unlock ' + FREE_PER_REWARD + (earned ? ' more' : '') + ' free.';
}

export function effectiveMatPrice(paid, free) {
  return 'NZ$' + ((paid * MAT_PRICE) / (paid + free) / 100).toFixed(2).replace(/\.00$/,'');
}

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
