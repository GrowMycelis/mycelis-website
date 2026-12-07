import { MAT_PRICE, MAX_PAID_MATS, effectiveMatPrice, nextRewardMessage, rewardProgress, trimRewardChoices } from './refill-rewards.js?v=20261208-reward-value';

import { createVarietyPhoto } from './variety-photo.js?v=20261208-greens';

const planner = document.querySelector('.bundle-layout');
const rows = [...planner.querySelectorAll('[data-name]')];
const filter = planner.querySelector('#flavour');
const freeMode = planner.querySelector('[data-free-mode]');
const paidMode = planner.querySelector('[data-paid-mode]');
const modes = planner.querySelector('.seed-mat-modes');
const paidTab = modes.querySelector('[data-paid-tab]');
const freeTab = modes.querySelector('[data-free-tab]');
const paidCount = paidTab.querySelector('span');
const freeCount = freeTab.querySelector('span');
const reward = planner.querySelector('.seed-mat-reward');
const progress = planner.querySelector('[data-reward-progress]');
const announcement = planner.querySelector('[data-reward-message]');
const title = planner.querySelector('[data-reward-title]');
const rewardValue = planner.querySelector('[data-reward-value]');
const unitPrice = planner.querySelector('[data-unit-price]');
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
    minus.textContent = '−2';
    plus.textContent = count ? '+2' : 'Add 2';
    plus.parentElement.classList.toggle('is-empty', !count);
    plus.disabled = choosingFree ? free >= earned : paid >= MAX_PAID_MATS;
    minus.setAttribute('aria-label', 'Remove two ' + mode + ' ' + name + ' mats');
    plus.setAttribute('aria-label', 'Add two ' + mode + ' ' + name + ' mats');
  }
  modes.hidden = !earned;
  paidTab.setAttribute('aria-pressed', String(!choosingFree));
  freeTab.setAttribute('aria-pressed', String(choosingFree));
  paidCount.textContent = paid;
  freeCount.textContent = free + ' of ' + earned;

  const nextMessage = nextRewardMessage(paid, rewardState);
  progress.hidden = !nextMessage;
  progress.max = stagePaid;
  progress.value = stagePaid - remaining;
  reward.classList.toggle('is-earned', earned > 0);
  reward.classList.toggle('choosing-free', choosingFree);
  const freeLeft = earned - free;
  freeMode.hidden = choosingFree || !freeLeft;
  paidMode.hidden = !choosingFree || freeLeft > 0;
  paidMode.textContent = paid >= MAX_PAID_MATS ? 'Edit paid mats' : 'Pick more paid mats';
  const pickLabel = freeLeft ? 'Pick ' + freeLeft + (free ? ' more' : '') + ' free mats' : '';
  freeMode.textContent = pickLabel;
  const label = earned ? 'You’ve unlocked ' + earned + ' free mats!' : 'Earn free seed mats';
  const value = earned ? money(earned * MAT_PRICE) + ' worth of free seed mats' : '';
  if (title.textContent !== label) title.textContent = label;
  if (rewardValue.textContent !== value) rewardValue.textContent = value;
  rewardValue.hidden = !value;
  announcement.textContent = nextMessage;
  announcement.hidden = !nextMessage;
  if (earned > previousEarned && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    reward.querySelector('.seed-mat-reward-mark').animate(
      [{ transform: 'scale(.8) rotate(-20deg)' }, { transform: 'scale(1.14) rotate(10deg)', offset: .58 }, { transform: 'none' }],
      { duration: 460, easing: 'ease-out' }
    );
  }
  previousEarned = earned;
  const price = money(paid * MAT_PRICE);
  planner.querySelector('[data-mobile-count]').textContent = paid + ' paid' + (free ? ' · ' + free + ' free' : '') + ' · ' + price;
  planner.querySelector('[data-mix-total]').textContent = (paid + free) + ' seed mats';
  planner.querySelector('[data-paid-quantity]').textContent = paid + ' paid mats';
  planner.querySelector('[data-paid-price]').textContent = price;
  planner.querySelector('[data-free-quantity]').textContent = free + ' free mats';
  planner.querySelector('[data-free-price]').hidden = !free;
  planner.querySelector('[data-mix-price]').textContent = price;
  unitPrice.hidden = !free;
  unitPrice.textContent = free ? effectiveMatPrice(paid, free) + ' per mat · ' : '';
  const selections = Object.entries(counts).map(([name, n]) => n + ' paid · ' + name)
    .concat(Object.entries(freeCounts).map(([name, n]) => n + ' free · ' + name));
  planner.querySelector('[data-mix-lines]').replaceChildren(...selections.map(description => {
    const item = document.createElement('li');
    item.textContent = description;
    return item;
  }));
  reset.disabled = !paid;
}

function chooseMode(free) {
  if (free === choosingFree) return;
  choosingFree = free;
  refresh();
  (free ? freeTab : paidTab).focus({ preventScroll: true });
}

filter.addEventListener('change', filterRows);
paidTab.addEventListener('click', () => chooseMode(false));
freeTab.addEventListener('click', () => chooseMode(true));
freeMode.addEventListener('click', () => {
  chooseMode(true);
  modes.scrollIntoView({ block: 'nearest', behavior: 'instant' });
});
paidMode.addEventListener('click', () => {
  chooseMode(false);
  modes.scrollIntoView({ block: 'start', behavior: 'instant' });
});
reset.addEventListener('click', () => {
  for (const name of Object.keys(counts)) delete counts[name];
  refresh();
  filter.focus({ preventScroll: true });
});
for (const row of rows) {
  const greens = row.querySelector('[data-serving-photo]');
  createVarietyPhoto(greens, { name: row.dataset.name, meal: greens.dataset.servingPhoto });
  const counter = row.querySelector('.counter');
  counter.classList.add('mat-quantity');
  counter.addEventListener('click', event => {
    const button = event.target.closest('button[data-change]');
    if (!button) return;
    const current = choosingFree ? freeCounts : counts;
    const name = row.dataset.name;
    const next = (current[name] || 0) + Number(button.dataset.change);
    if (next) current[name] = next;
    else delete current[name];
    refresh();
    if (button.hidden || button.disabled) {
      const alternate = counter.querySelector('button:not([hidden]):not(:disabled)');
      alternate?.focus({ preventScroll: true });
    }
  });
}

filterRows();
refresh();
