import {catalogue} from './store-quote.mjs';
import {packPolicy} from './pack-pricing.mjs';

const icon=document.querySelector('.header-cart');
const flash=document.createElement('div');
flash.className='cart-flash';
flash.innerHTML=`<svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="15" fill="#e3efca"/>
  <path d="M9 16l5 5 9-10" fill="none" stroke="#214331" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
</svg><div role="status" aria-atomic="true"></div><a href="storefront.html#cart">View cart →</a>`;
const message=flash.querySelector('[role=status]'),link=flash.querySelector('a');
document.body.append(flash);
let timer,clear;
function dismiss(){
  if(link.matches(':hover,:focus'))return;
  flash.classList.remove('shown');
  clear=setTimeout(()=>message.replaceChildren(),200);
}
function schedule(ms){
  clearTimeout(timer);
  timer=setTimeout(dismiss,ms);
}
link.addEventListener('mouseleave',()=>schedule(700));
link.addEventListener('blur',()=>schedule(700));
window.addEventListener('hashchange',()=>{
  if(location.hash==='#cart'){
    clearTimeout(timer);
    flash.classList.remove('shown');
  }
});
function show(label,title='Added to cart'){
  clearTimeout(clear);
  const heading=document.createElement('strong'),item=document.createElement('span');
  heading.textContent=title;
  item.textContent=label;
  message.replaceChildren(heading,item);
  link.hidden=location.hash==='#cart';
  flash.style.top=Math.max(10,icon.closest('header').getBoundingClientRect().bottom+8)+'px';
  flash.classList.add('shown');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    icon.animate([{transform:'scale(1)'},{transform:'translateY(-3px) scale(1.16)',offset:.37},{transform:'scale(1)'}],{duration:370,easing:'ease-out'});
    flash.querySelector('path').animate([{strokeDashoffset:'1'},{strokeDashoffset:'0'}],{duration:260,delay:80,fill:'backwards'});
  }
  schedule(2400);
}
window.addEventListener('mycelis:cart-changed',({detail})=>{
  if(!detail?.added?.length){
    if(flash.classList.contains('shown'))dismiss();
    return;
  }
  const rows=detail.added.map(([id,n])=>({p:catalogue.get(id),n}));
  const {p,n}=rows[0];
  if(rows.length>1){
    const total=rows.reduce((sum,row)=>sum+row.n,0);
    show(total+' × '+(rows.every(row=>row.p.name===p.name)?p.name+' · mixed options':'garden parts'));
  }else if(p.group==='Seed mats'){
    show(n*packPolicy.mats+' mats · '+p.variant);
  }else show(n+' × '+p.name+(p.variant?' · '+p.variant:''));
});
window.addEventListener('pagehide',()=>{clearTimeout(timer);flash.classList.remove('shown');});
try{
  const saved=Number(sessionStorage.getItem('mycelis-design-added'));
  sessionStorage.removeItem('mycelis-design-added');
  if(location.hash==='#cart'&&Date.now()-saved<15000)show('Custom garden · review parts','Design saved');
}catch{}
