import { MAT_PRICE, MAX_PAID_MATS, nextRewardMessage, rewardProgress, trimRewardChoices } from './refill-rewards.js?v=20261208-repeat-rewards';

import { createVarietyPhoto } from './variety-photo.js?v=20261208-greens';

const planner = document.querySelector('.bundle-layout');
const rows = [...planner.querySelectorAll('[data-name]')];
const filter = planner.querySelector('#flavour');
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
  const rewardState = rewardProgress(paid);
  const { earned, remaining, stagePaid } = rewardState;
  trimRewardChoices(freeCounts, earned);
  const free = totalOf(freeCounts);
  if (!earned) choosingFree = false;
  const current = choosingFree ? freeCounts : counts;
  const mode = choosingFree ? 'free' : 'paid';
  for (const row of rows) {
    const name = row.dataset.name;
    const count = current[name] || 0;
    const output = row.querySelector('output');
    output.textContent = count;
    output.hidden = !count;
    const minus = row.querySelector('[data-change="-2"]');
    const plus = row.querySelector('[data-change="2"]');
    minus.hidden = !count;
    minus.disabled = !count;
    plus.textContent = count ? '+2' : 'Add 2';
    plus.disabled = choosingFree ? free >= earned : paid >= MAX_PAID_MATS;
    minus.setAttribute('aria-label', 'Remove two ' + mode + ' ' + name + ' mats');
    plus.setAttribute('aria-label', 'Add two ' + mode + ' ' + name + ' mats');
  }
  freeMode.hidden = !earned;

  const nextMessage = nextRewardMessage(paid, rewardState);
  progress.hidden = choosingFree || !nextMessage;
  progress.max = stagePaid;
  progress.value = stagePaid - remaining;
  reward.classList.toggle('is-earned', earned > 0);
  reward.classList.toggle('choosing-free', choosingFree);
  const freeLeft = earned - free;
  const pickLabel = freeLeft ? 'Pick ' + freeLeft + (free ? ' more' : '') + ' free mats' : '';
  freeMode.textContent = choosingFree ? 'Back to your mix' : pickLabel || 'Edit free mats';
  const label = choosingFree ? (pickLabel || 'Your free mats are picked')
    : freeLeft > 0 ? freeLeft + ' free mats available' : earned ? free + ' free mats picked' : nextMessage;
  const message = choosingFree ? (freeLeft ? 'Choose any variety.' : '') : earned ? nextMessage : '';
  if (title.textContent !== label) title.textContent = label;
  if (announcement.textContent !== message) announcement.textContent = message;
  announcement.hidden = !message;
  if (earned > previousEarned && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reward.querySelector('.seed-mat-reward-mark').animate(
      [{ transform: 'scale(.8) rotate(-20deg)' }, { transform: 'scale(1.14) rotate(10deg)', offset: .58 }, { transform: 'none' }],
      { duration: 460, easing: 'ease-out' }
    );
  }
  previousEarned = earned;
  planner.querySelector('[data-mobile-count]').textContent = paid + ' paid' + (free ? ' · ' + free + ' free' : '') + ' · ' + money(paid * MAT_PRICE);
  planner.querySelector('[data-mix-total]').textContent = paid + ' paid mats' + (free ? ' · ' + free + ' free mats' : '');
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
freeMode.addEventListener('click', () => { choosingFree = !choosingFree; refresh(); });
reset.addEventListener('click', () => {
  for (const name of Object.keys(counts)) delete counts[name];
  refresh();
  filter.focus({ preventScroll: true });
});
for (const row of rows) {
  const greens = row.querySelector('[data-serving-photo]');
  createVarietyPhoto(greens, { name: row.dataset.name, meal: greens.dataset.servingPhoto });
  row.querySelector('.counter').addEventListener('click', event => {
    const button = event.target.closest('button[data-change]');
    if (!button) return;
    const current = choosingFree ? freeCounts : counts;
    const name = row.dataset.name;
    const next = (current[name] || 0) + Number(button.dataset.change);
    if (next) current[name] = next;
    else delete current[name];
    refresh();
    if (button.hidden || button.disabled) {
      const alternate = row.querySelector('button:not([hidden]):not(:disabled)');
      alternate?.focus({ preventScroll: true });
    }
  });
}

filterRows();
refresh();
