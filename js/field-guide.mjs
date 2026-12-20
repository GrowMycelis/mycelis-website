import {signal} from './discovery-events.mjs';

const all = selector => [...document.querySelectorAll(selector)];
const choices = all('[data-crop-id]');
const profiles = all('[data-profile]');
const recipes = all('.recipe');
const filters = all('.meal-filter button');
const menu = all('.field-index a');
const sections = menu.map(link => document.getElementById(link.hash.slice(1)));

function selectCrop(id) {
  for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.cropId === id));
  for (const panel of profiles) panel.hidden = panel.dataset.profile !== id;
}

function filterMeals(filter) {
  for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
  for (const card of recipes) card.hidden = filter !== filters[0] && card.dataset.time !== filter.textContent;
}

for (const choice of [...choices, ...all('[data-sample]')]) {
  choice.addEventListener('click', () => {
    const id = choice.dataset.cropId || choice.dataset.sample;
    selectCrop(id);
    // Keep the choice and the start of its tasting note together on short screens.
    const list = document.querySelector('.specimen-list');
    if (choice.dataset.cropId && document.querySelector('.profiles').getBoundingClientRect().top > innerHeight - 240) {
      list.scrollIntoView({block:'start'});
    }
    signal('variety_exploration', {filter:id});
  });
}
selectCrop(choices[0].dataset.cropId);
for (const group of all('.specimen-list,.meal-filter')) group.hidden = false;
for (const button of filters) button.addEventListener('click', () => filterMeals(button));

// Reveal filtered content before the browser follows an anchor, including return visits.
function reveal(hash) {
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  if (recipes.includes(target)) {
    if (target.hidden) filterMeals(filters[0]);
    target.querySelector('details').open = true;
    selectCrop(target.id.slice(5));
  }
  if (profiles.includes(target)) selectCrop(target.dataset.profile);
}
for (const link of all('.profiles a[href^="#dish-"]')) link.addEventListener('click', () => reveal(link.hash));
window.addEventListener('hashchange', () => reveal(location.hash));
reveal(location.hash);

let queued = false;
function currentSection() {
  queued = false;
  const edge = document.querySelector('.field-index').getBoundingClientRect().bottom + 36;
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= edge);
  menu.forEach((link, i) => {
    if (active === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function schedule() {
  if (!queued) requestAnimationFrame(currentSection);
  queued = true;
}
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', schedule);
window.addEventListener('pageshow', schedule);
schedule();

// Share the shop's working editor and saved layouts. Skip its 3D assets until needed.
const stage = document.querySelector('[data-field-studio]');
async function loadEditor() {
  const fallback = stage.firstElementChild;
  try {
    await import('./garden-studio.js?v=parts140');
    schedule();
  } catch {
    stage.replaceChildren(fallback);
  }
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      loadEditor();
    }
  }, {rootMargin:'-130px 0px 650px'});
  observer.observe(stage);
} else loadEditor();
