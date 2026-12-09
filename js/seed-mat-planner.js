import {packPolicy,packQuote,dollars} from './pack-pricing.mjs?v=2';
import {createVarietyPhoto} from './variety-photo.js?v=20261208-greens';
import {signal} from './discovery-events.mjs';
import {cart,change} from './store-cart.mjs';
import {products} from './store-products.mjs';
import {quoteStore} from './store-quote.mjs';
const planner=document.querySelector('.bundle-layout'), rows=[...planner.querySelectorAll('[data-name]')];
const filter=document.querySelector('#flavour'),counts=new Map();
const find=s=>document.querySelector(s);
const month = Number(new Intl.DateTimeFormat('en-NZ', { month: 'numeric', timeZone: 'Pacific/Auckland' }).format(new Date()));
const season = ['summer', 'autumn', 'winter', 'spring'][Math.floor((month % 12) / 3)];
const seasonal = filter.querySelector('[value="seasonal"]');
seasonal.textContent = season[0].toUpperCase() + season.slice(1) + ' cooking picks';
seasonal.hidden = false;
const params=new URLSearchParams(location.search);
const requestedFilter=params.has('pick')?'pick-'+params.get('pick'):params.get('flavour');
if ([...filter.options].some(option => option.value === requestedFilter)) filter.value = requestedFilter;

function filterRows() {
  for (const row of rows) {
    row.hidden = filter.value.startsWith('pick-') ? !row.dataset.picks.split(' ').includes(filter.value.slice(5)) : filter.value === 'seasonal' ? row.dataset.season !== season
      : filter.value !== 'All flavours' && row.dataset.family !== filter.value;
  }
}


for(const tier of packPolicy.tiers){
  const item=document.createElement('div'),amount=document.createElement('strong');
  amount.textContent=dollars(tier.cents);item.append(amount,document.createElement('br'),tier.packs+' pack'+(tier.packs===1?'':'s')+' · '+tier.packs*packPolicy.mats+' mats');
  find('[data-pack-tiers]').append(item);
}
const top=packPolicy.tiers.at(-1);
find('[data-pack-minimum]').textContent='NZ$25 merchandise minimum for refills, including mixed parts orders. No minimum with a complete garden or at markets.';
let lastStage=0;
function refresh(){
  const q=packQuote([...counts.values()].reduce((a,b)=>a+b,0));
  for(const row of rows){
    const n=counts.get(row.dataset.name)||0,minus=row.querySelector('[data-change="-1"]'),plus=row.querySelector('[data-change="1"]');
    minus.hidden=minus.disabled=!n;minus.textContent='−';plus.textContent=n?'+':'Add pack';
    plus.disabled=q.packs>=packPolicy.maxPacks;plus.parentElement.classList.toggle('is-empty',!n);
    const output=row.querySelector('output');output.textContent=n;output.hidden=!n;
  }
  const stage=packPolicy.tiers.filter(t=>t.packs<=q.packs).at(-1);
  const set=(s,t)=>{find(s).textContent=t;};
  set('[data-stage]',stage&&stage.packs===q.packs?'Your mix is '+dollars(q.unit)+' per mat':'Your pack pricing');
  set('[data-next]',q.next?'Add '+(q.next.packs-q.packs)+' more pack'+(q.next.packs-q.packs===1?'':'s')+' to reach '+q.next.packs+' for '+dollars(q.next.cents)+'.':'Your mix uses the best combination of pack prices.');
  const target=q.next?.packs||top.packs,meter=find('.pack-meter');
  meter.setAttribute('aria-valuemax',target);meter.setAttribute('aria-valuenow',Math.min(target,q.packs));meter.firstElementChild.style.transform='scaleX('+Math.min(1,q.packs/target)+')';
  const summary=q.packs+' pack'+(q.packs===1?'':'s')+' · '+q.mats+' mats';
  set('[data-mix-total]',summary);set('[data-mobile-count]',summary+' · '+dollars(q.cents));set('[data-mix-price]',dollars(q.cents));set('[data-savings]',dollars(q.savings));
  set('[data-unit-price]',q.packs?dollars(q.unit)+' per mat · ':'');let remaining=0;
  try{const saved=cart(),items={...saved.items};for(const [name,n] of counts){const id=products.find(p=>p.group==='Seed mats'&&p.variant===name).id;items[id]=(items[id]||0)+n;}remaining=quoteStore({...saved,items}).remaining;}catch{remaining=Math.max(0,2500-q.cents);}
  set('[data-shortfall]',q.packs&&remaining?'Another '+dollars(remaining)+' in merchandise to reach the online minimum.':'');
  find('[data-mix-lines]').replaceChildren(...[...counts].map(([name,n])=>{const li=document.createElement('li');li.textContent=n+' × '+name+' pack';return li;}));
  if(q.packs&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    find('[data-mix-price]').animate([{opacity:.45},{opacity:1}],200);
    if(stage.packs>lastStage)find('[data-stage]').animate([{opacity:.35},{opacity:1}],460);
  }
  lastStage=stage?.packs||0;find('[data-reset]').disabled=!q.packs;find('[data-store-mix]').disabled=!q.packs;
}
function selectShelf(){
  filterRows();signal('variety_exploration',{filter:filter.value});const url=new URL(location.href);url.searchParams.delete('flavour');url.searchParams.delete('pick');
  if(filter.value.startsWith('pick-'))url.searchParams.set('pick',filter.value.slice(5));
  else if(filter.value!=='All flavours')url.searchParams.set('flavour',filter.value);
  history.replaceState(history.state,'',url);
}
filter.onchange=selectShelf;
document.querySelectorAll('.seed-collections a').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();filter.value='pick-'+new URL(a.href).searchParams.get('pick');selectShelf();filter.focus();
});
find('[data-reset]').onclick=()=>{counts.clear();refresh();filter.focus();};
for(const row of rows){
  const photo=row.querySelector('[data-serving-photo]');createVarietyPhoto(photo,{name:row.dataset.name,meal:photo.dataset.servingPhoto});
  const counter=row.querySelector('.counter');counter.classList.add('mat-quantity');
  counter.onclick=e=>{const button=e.target.closest('[data-change]');if(!button||button.disabled)return;const name=row.dataset.name,n=(counts.get(name)||0)+Number(button.dataset.change);if(n)counts.set(name,n);else counts.delete(name);refresh();if(button.hidden)counter.querySelector('[data-change="1"]').focus();};
}
find('[data-store-mix]').onclick=()=>{
  try{
    change(cart=>{
      for(const [name,n] of counts){
        const p=products.find(p=>p.group==='Seed mats'&&p.variant===name);
        cart.items[p.id]=(cart.items[p.id]||0)+n;
      }
    });
    location.assign('storefront.html#cart');
  }catch{find('[data-mix-message]').textContent='Could not add this mix. Check the cart quantity or browser storage.';}
};
filterRows();refresh();
