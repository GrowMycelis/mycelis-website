import { MAT_PRICE, MAX_PAID_MATS, REWARD_GOAL, rewardProgress, trimRewardChoices } from './refill-rewards.js';

const planner = document.querySelector('.bundle-layout');
const rows = [...planner.querySelectorAll('[data-name]')];
const filter = planner.querySelector('#flavour');
const paidMode = planner.querySelector('[data-paid-mode]');
const freeMode = planner.querySelector('[data-free-mode]');
const reward = planner.querySelector('.seed-mat-reward');
const progress = planner.querySelector('[data-reward-progress]');
const announcement = planner.querySelector('[data-reward-message]');
const title = planner.querySelector('[data-reward-title]');
const reset = planner.querySelector('[data-reset]');
const counts = {}, freeCounts = {};
let choosingFree = false;
let previousEarned = 0;
const totalOf = choices => Object.values(choices).reduce((sum, value) => sum + value, 0);
const money = cents => 'NZ$' + (cents / 100).toLocaleString('en-NZ');
progress.max = REWARD_GOAL;

const month = Number(new Intl.DateTimeFormat('en-NZ', { month: 'numeric', timeZone: 'Pacific/Auckland' }).format(new Date()));
const season = ['summer', 'autumn', 'winter', 'spring'][Math.floor((month % 12) / 3)];
const seasonal = filter.querySelector('[value="seasonal"]');
seasonal.textContent = season[0].toUpperCase() + season.slice(1) + ' cooking picks';
seasonal.hidden = false;
const requestedFilter = new URLSearchParams(location.search).get('flavour');
if ([...filter.options].some(option => option.value === requestedFilter)) filter.value = requestedFilter;

function filterRows() {
  for (const row of rows) {
    row.hidden = filter.value === 'seasonal' ? row.dataset.season !== season
      : filter.value !== 'All flavours' && row.dataset.family !== filter.value;
  }
}

function refresh() {
  const paid = totalOf(counts);
  const { earned, next, remaining } = rewardProgress(paid);
  trimRewardChoices(freeCounts, earned);
  const free = totalOf(freeCounts);
  if (!earned) choosingFree = false;
  const current = choosingFree ? freeCounts : counts;
  const mode = choosingFree ? 'free' : 'paid';
  for (const row of rows) {
    const name = row.dataset.name;
    const count = current[name] || 0;
    row.querySelector('output').textContent = count;
    const minus = row.querySelector('[data-change="-2"]');
    const plus = row.querySelector('[data-change="2"]');
    minus.disabled = !count;
    plus.disabled = choosingFree ? free >= earned : paid >= MAX_PAID_MATS;
    minus.setAttribute('aria-label', 'Remove two ' + mode + ' ' + name + ' mats');
    plus.setAttribute('aria-label', 'Add two ' + mode + ' ' + name + ' mats');
  }
  paidMode.setAttribute('aria-pressed', String(!choosingFree));
  freeMode.setAttribute('aria-pressed', String(choosingFree));
  freeMode.disabled = !earned;
  freeMode.textContent = earned ? 'Choose free mats · ' + free + '/' + earned : 'Free mats';
  progress.value = Math.min(REWARD_GOAL, paid);
  reward.classList.toggle('is-earned', earned > 0);
  for (const marker of reward.querySelectorAll('[data-reward-level]')) {
    marker.classList.toggle('is-earned', paid >= Number(marker.dataset.rewardLevel));
  }
  title.textContent = earned ? earned + ' free mats unlocked' : 'Free mat rewards';
  const message = next ? 'Add ' + remaining + ' paid mats to unlock ' + next.free + ' free' + (earned ? ' in total.' : '.') : 'You’ve reached the top reward.';
  if (announcement.textContent !== message) announcement.textContent = message;
  if (earned > previousEarned && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reward.querySelector('.seed-mat-reward-mark').animate(
      [{ transform: 'scale(.8) rotate(-20deg)' }, { transform: 'scale(1.14) rotate(10deg)', offset: .58 }, { transform: 'none' }],
      { duration: 460, easing: 'ease-out' }
    );
  }
  previousEarned = earned;
  planner.querySelector('[data-mobile-count]').textContent = paid + ' paid' + (free ? ' · ' + free + ' free' : '') + ' · ' + money(paid * MAT_PRICE);
  planner.querySelector('[data-mix-total]').textContent = paid + ' paid mats · ' + free + ' free mats' + (free < earned ? ' · ' + (earned - free) + ' free mats available' : '');
  planner.querySelector('[data-mix-price]').textContent = money(paid * MAT_PRICE);
  const selections = Object.entries(counts).map(([name, n]) => n + ' paid · ' + name)
    .concat(Object.entries(freeCounts).map(([name, n]) => n + ' free · ' + name));
  planner.querySelector('[data-mix-lines]').replaceChildren(...selections.map(description => {
    const item = document.createElement('li');
    item.textContent = description;
    return item;
  }));
  reset.disabled = !paid;
}

filter.addEventListener('change', filterRows);
paidMode.addEventListener('click', () => { choosingFree = false; refresh(); });
freeMode.addEventListener('click', () => { choosingFree = true; refresh(); });
reset.addEventListener('click', () => {
  for (const name of Object.keys(counts)) delete counts[name];
  refresh();
  paidMode.focus({ preventScroll: true });
});
for (const row of rows) {
  row.querySelector('.counter').addEventListener('click', event => {
    const button = event.target.closest('button[data-change]');
    if (!button) return;
    const current = choosingFree ? freeCounts : counts;
    const name = row.dataset.name;
    const next = (current[name] || 0) + Number(button.dataset.change);
    if (next) current[name] = next;
    else delete current[name];
    refresh();
  });
}

filterRows();
refresh();
