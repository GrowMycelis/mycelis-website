import {createVarietyPhoto} from './variety-photo.js?v=library-toggle';
import {signal} from './discovery-events.mjs';
import './mat-shop.mjs?v=launch-next';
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
 status.textContent=count?count+' '+(count===1?'variety':'varieties'):'No matches. Try another ingredient or select Show all.';
 const url=new URL(location.href);for(const k of ['pick','flavour','q'])url.searchParams.delete(k);if(v.startsWith('pick-'))url.searchParams.set('pick',v.slice(5));else if(v!=='All flavours')url.searchParams.set('flavour',v);if(search.value.trim())url.searchParams.set('q',search.value.trim());history.replaceState(history.state,'',url);
}
form.hidden=false;
form.onsubmit=e=>e.preventDefault();
form.onreset=e=>{e.preventDefault();filter.selectedIndex=0;search.value='';show();};
filter.onchange=()=>{show();signal('variety_exploration',{filter:filter.value});};
search.oninput=show;show();

const toggle=document.querySelector('[data-library-toggle]'),label=toggle.querySelector('span');
let serving=false;
status.after(toggle);
toggle.hidden=false;
toggle.addEventListener('click',()=>{
 serving=!serving;
 label.textContent=serving?'Show all greens':'Show all serving ideas';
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
    search.focus({preventScroll:true});bundle.scrollIntoView();
  };
  requestAnimationFrame(()=>bundle.scrollIntoView({behavior:'instant'}));
}
