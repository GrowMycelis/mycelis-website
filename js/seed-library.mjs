import {createVarietyPhoto} from './variety-photo.js?v=library-toggle';
import {signal} from './discovery-events.mjs';
import './mat-shop.mjs?v=parts163&parts=79';
const form=document.querySelector('.field-filter'),search=form.querySelector('input'),filter=form.querySelector('select');
const cards=[...document.querySelectorAll('.field-cards article')],status=document.querySelector('.field-count');
const month=Number(new Intl.DateTimeFormat('en-NZ',{month:'numeric',timeZone:'Pacific/Auckland'}).format(new Date()));
const season=['summer','autumn','winter','spring'][Math.floor(month%12/3)];
const seasonal=filter.querySelector('[value="seasonal"]');seasonal.hidden=false;seasonal.textContent=season[0].toUpperCase()+season.slice(1)+' cooking picks';
const setters=[];
for(const card of cards){const image=card.querySelector('img');createVarietyPhoto(image,{name:card.dataset.name,meal:image.dataset.servingPhoto,register:fn=>setters.push(fn)});}
const params=new URLSearchParams(location.search),pick=params.has('pick')?'pick-'+params.get('pick'):params.get('flavour');
if([...filter.options].some(o=>o.value===pick))filter.value=pick;
search.value=params.get('q')||'';
function show(){
 let count=0;const v=filter.value,words=search.value.trim().toLowerCase().split(/\s+/);
 for(const card of cards){const d=card.dataset,pass=v==='All flavours'||v===d.family||(v==='seasonal'&&d.season===season)||(v.startsWith('pick-')&&d.picks.split(' ').includes(v.slice(5)));card.hidden=!pass||!words.every(w=>(card.querySelector('.field-copy').textContent+' '+d.picks).toLowerCase().includes(w));if(!card.hidden)count++;}
 status.classList.toggle('no-results',count===0);
 status.textContent=count?count+' '+(count===1?'variety':'varieties'):'No matches. Try another search or clear the filters.';
 const url=new URL(location.href);for(const k of ['pick','flavour','q'])url.searchParams.delete(k);if(v.startsWith('pick-'))url.searchParams.set('pick',v.slice(5));else if(v!=='All flavours')url.searchParams.set('flavour',v);if(search.value.trim())url.searchParams.set('q',search.value.trim());history.replaceState(history.state,'',url);
}
const trigger=document.querySelector('.filter-trigger');
trigger.hidden=false;
function expandFilters(expanded){
  trigger.setAttribute('aria-expanded',String(expanded));
}
expandFilters(!!search.value||filter.selectedIndex>0);
trigger.onclick=()=>expandFilters(trigger.getAttribute('aria-expanded')!=='true');
form.hidden=false;
form.onsubmit=e=>e.preventDefault();
form.onreset=e=>{e.preventDefault();filter.selectedIndex=0;search.value='';show();};
filter.onchange=()=>{show();signal('variety_exploration',{filter:filter.value});};
search.oninput=show;show();

const toggle=document.querySelector('[data-library-toggle]'),label=toggle.querySelector('span');
let serving=false;
status.after(toggle);
const compact=matchMedia('(max-width:880px)');
function toggleLabel(){
 label.textContent=compact.matches?(serving?'Show greens':'Serving ideas'):(serving?'Show all greens':'Show all serving ideas');
}
compact.addEventListener('change',toggleLabel);
toggleLabel();
toggle.hidden=false;
toggle.addEventListener('click',()=>{
 serving=!serving;
 toggleLabel();
 setters.forEach(set=>set(serving));
});

const direct=cards.find(card=>!card.hidden&&card.dataset.name.toLowerCase()===search.value.trim().toLowerCase());
if(direct&&location.hash==='#bundle'){
  const bundle=document.querySelector('#bundle'),back=document.createElement('button');
  back.textContent='← All varieties';
  back.className='all-varieties';
  bundle.prepend(back);
  bundle.classList.add('direct-pick');
  for(const card of cards)card.hidden=card!==direct;
  back.onclick=()=>{
    bundle.classList.remove('direct-pick');back.remove();form.reset();
    expandFilters(false);
    (trigger.offsetWidth?trigger:search).focus({preventScroll:true});bundle.scrollIntoView();
  };
  requestAnimationFrame(()=>bundle.scrollIntoView({behavior:'instant'}));
}
