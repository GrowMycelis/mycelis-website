import { createBenchScene } from './bench-scene.js?v=2';

const builder = document.querySelector('#builder');
const find = selector => builder.querySelector(selector);
const crops = [
  ['Broccoli for Micros','broccoli',88,40,1,1],
  ['Radish Rambo','radish-rambo',315,34,1.15,1,'#b6899d'],
  ['Tasty Tendrils Pea','tasty-tendrils-pea',90,44,1.5,1.15],
  ['Dark Dragon Pak Choi','micro-pak-choy',101,32,.92,1],
  ['Purple Kohlrabi','kohlrabi-purple',86,33,1.1,.95,'#ae779e'],
  ['Moss Curled Cress','cress-moss',81,48,1,1.28],
  ['Sunflower','sunflower',87,40,1.3,1.24],
  ['Coriander Picante','coriander-picante',99,43,1.06,1.35],
  ['Basil Sweet Genovese','sweet-genovese-basil',96,42,.91,1.1],
  ['Bull’s Blood Beet','bulls-blood-beet',341,43,1.2,1.5,'#b96378'],
  ['Spinach Santana F1','santana-spinach',97,43,1.08,1.45],
  ['Amaranth Garnet Red','garnet-red-amaranth',332,56,1.17,1.3,'#ae536e']
].map(([name,slug,hue,saturation,height,length,stem='#c4c8a4'])=>({name,slug,hue,saturation,height,length,stem}));
const range = { starter:29, trays:15, maxPreviewPairs:4 };
const initial = {kit:'starter', pairs:1, variety:'broccoli', finishes:[]};
const presets = {
  starter: initial,
  expanded: {...initial, pairs:2},
  trays: {...initial, kit:'trays'}
};
const finishes = ['chalk','graphite','sage'];
const storageKey = 'mycelis-bench-preview-v1';
function restore() {
  const setup = new URLSearchParams(location.search).get('setup');
  if (setup && Object.hasOwn(presets,setup)) return presets[setup];
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey));
    if (value && ['starter','trays'].includes(value.kit) && Number.isInteger(value.pairs) &&
      value.pairs >= 1 && value.pairs <= range.maxPreviewPairs && crops.some(c=>c.slug===value.variety)) {
      const colours = Array.isArray(value.finishes) ? value.finishes.slice(0,8).map(colour=>finishes.includes(colour) ? colour : 'chalk') : [];
      return {kit:value.kit, pairs:value.pairs, variety:value.variety, finishes:colours};
    }
  } catch { /* The preview also works when browser storage is unavailable. */ }
  return initial;
}
let state = restore(), top = false;
const undo = [], redo = [];
const select = find('#bench-variety');
const finishTray = find('[data-finish-tray]');
const finishColour = find('[data-finish-colour]');
for (const crop of crops) select.add(new Option(crop.name,crop.slug));
const renderScene = createBenchScene(find('.bench-model'));
find('.bench-workspace').hidden = false;

function render(announce = true) {
  const crop = crops.find(item=>item.slug === state.variety);
  const starter = state.kit === 'starter';
  const trays = state.pairs * 2;
  const price = 'NZ$' + (range[state.kit] + (state.pairs-1) * range.trays);
  const parts = trays + ' trays · ' + (starter ? '2 included mats' : 'No mats');
  const description = trays + ' manual trays on one level. ' + (starter ? 'Two trays planted with ' + crop.name + '.' : 'All trays empty.');
  find('.bench-model').setAttribute('aria-label',description);
  find('[data-tray-count]').textContent = trays + ' trays · ' + price;
  find('[data-parts]').textContent = parts;
  find('[data-price]').textContent = price;
  find('[data-add]').disabled = state.pairs === range.maxPreviewPairs;
  find('[data-add] span').textContent = state.pairs === range.maxPreviewPairs ? 'Preview fits eight trays' : 'Add two trays · $15';
  find('[data-add]').title = state.pairs === range.maxPreviewPairs ? 'The preview fits eight trays' : 'Add two empty trays for NZ$15';
  find('[data-remove]').disabled = state.pairs <= 1;
  find('[data-undo]').disabled = !undo.length;
  find('[data-redo]').disabled = !redo.length;
  find('.bench-edit').hidden = state.pairs === 1 && !undo.length && !redo.length;
  find('.bench-crop').hidden = !starter;
  select.value = crop.slug;
  find('.bench-crop img').src = 'assets/virelis/varieties/greens/' + crop.slug + '.webp';
  find('input[value="' + state.kit + '"]').checked = true;
  find('.bench-details').href = starter ? 'starter-kit.html' : 'starter-kit.html#trays';
  find('.bench-details').textContent = starter ? 'See kit details ↗' : 'See tray details ↗';
  find('[data-view]').setAttribute('aria-pressed',String(top));
  const trayIndex = Math.min(Number(finishTray.value), trays-1);
  if (finishTray.options.length !== trays) {
    finishTray.replaceChildren(...Array.from({length:trays},(_,index)=>new Option('Tray ' + (index+1),index)));
  }
  finishTray.value = trayIndex;
  finishColour.value = state.finishes[trayIndex] || 'chalk';
  renderScene({...state,top,crop});
  if (announce) find('[data-bench-status]').textContent = description + ' Estimated total ' + price + '.';
}

function save() {
  try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Storage is optional. */ }
  render();
}
function change(updates) {
  undo.push(state);
  if (undo.length > 40) undo.shift();
  redo.length = 0;
  state = {...state,...updates};
  save();
}
builder.querySelectorAll('[name="bench-kit"]').forEach(input=>input.addEventListener('change',()=>change({kit:input.value})));
select.addEventListener('change',()=>change({variety:select.value}));
find('[data-add]').addEventListener('click',()=>change({pairs:state.pairs+1}));
find('[data-remove]').addEventListener('click',()=>change({pairs:state.pairs-1,finishes:state.finishes.slice(0,(state.pairs-1)*2)}));
finishTray.addEventListener('change',()=>{ finishColour.value = state.finishes[finishTray.value] || 'chalk'; });
finishColour.addEventListener('change',()=>{
  const colours = [...state.finishes];
  colours[finishTray.value] = finishColour.value;
  change({finishes:colours});
});
document.querySelectorAll('[data-preset]').forEach(link=>link.addEventListener('click',event=>{
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  change(presets[link.dataset.preset]);
  builder.scrollIntoView();
  find('[data-view]').focus({preventScroll:true});
}));
function goBack(from,to) {
  if (!from.length) return;
  to.push(state);
  state = from.pop();
  save();
}
find('[data-undo]').addEventListener('click',()=>goBack(undo,redo));
find('[data-redo]').addEventListener('click',()=>goBack(redo,undo));
find('[data-view]').addEventListener('click',()=>{ top = !top; render(false); });
render(false);
