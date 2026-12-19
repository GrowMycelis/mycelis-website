import {cart} from './store-cart.mjs?v=direct1';
import {catalogue,quoteStore} from './store-quote.mjs?v=direct1';
import {packPolicy,dollars} from './pack-pricing.mjs';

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
let burst;
function harvest(p){
  const {packs}=quoteStore(cart()).refill;
  const position=(packs-1)%packPolicy.cycle+1;
  const reward=packPolicy.rewards.find(r=>r.packs===position);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced)requestAnimationFrame(()=>{
    const hint=document.querySelector('.mat-total [role=status] small:last-child,.order-summary a[href*="refills.html#bundle"]');
    hint?.animate([{opacity:.55,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'});
  });
  if(!reward)return false;
  const {percent,saving}=reward,base=packPolicy.tiers[0].cents;
  const price=dollars(base-saving);
  const cheer=percent===100?'Free!':percent===50?'Half price!':percent+'% off!';
  show(packPolicy.mats+' mats · '+p.variant,'Pack '+packs+' · '+cheer+' '+price);
  if(reduced)return true;
  const control=location.hash==='#cart'
    ?document.querySelector('[data-mat-line="'+p.id+'"] button:last-child')
    :[...document.querySelectorAll('.field-cards article')].find(card=>card.dataset.name===p.variant)?.querySelector('.mat-buy button:last-child');
  if(!control)return true;
  const rect=control.getBoundingClientRect();
  if(rect.bottom<0||rect.top>innerHeight)return true;
  const badge=document.createElement('div');
  badge.className='harvest-pop';
  badge.setAttribute('aria-hidden','true');
  badge.style.left=Math.max(85,Math.min(innerWidth-85,rect.left+rect.width/2))+'px';
  badge.style.top=(rect.top>flash.getBoundingClientRect().bottom+66?rect.top-35:rect.bottom+32)+'px';
  const roll=document.createElement('span'),amount=document.createElement('b');
  amount.textContent=dollars(base);
  roll.append(amount,document.createElement('br'),price);
  badge.append(cheer,roll);
  const count=percent===100?20:percent===50?11:6;
  for(let i=0;i<count;i++){
    const bit=document.createElement('i'),angle=2*Math.PI*i/count;
    const reach=38+(i%3)*10+percent*.3;
    if(percent>=50&&i%3===0)bit.className='star';
    bit.style.setProperty('--x',Math.cos(angle)*reach+'px');
    bit.style.setProperty('--y',Math.sin(angle)*reach*.72-10+'px');
    bit.style.setProperty('--spin',(i%2?-1:1)*(125+i*17)+'deg');
    badge.append(bit);
  }
  badge.style.setProperty('--time',percent===100?'1.18s':percent===50?'1s':'.88s');
  document.body.append(badge);
  burst=badge;
  setTimeout(()=>badge.remove(),1250);
  return true;
}
window.addEventListener('mycelis:cart-changed',({detail})=>{
  burst?.remove();
  if(!detail?.added?.length){
    if(flash.classList.contains('shown'))dismiss();
    return;
  }
  const rows=detail.added.map(([id,n])=>({p:catalogue.get(id),n}));
  const {p,n}=rows[0];
  if(rows.length>1){
    const total=rows.reduce((sum,row)=>sum+row.n,0);
    show(total+' × '+(rows.every(row=>row.p.name===p.name)?p.name+' · mixed options':'garden parts'));
  }else if(p.group==='Growing kits'){
    show('Add seed mats at no extra shipping cost.',(n>1?n+' × ':'')+p.name+' added');
    schedule(3800);
  }else if(p.group==='Seed mats'){
    if(n===1&&harvest(p))return;
    show(n*packPolicy.mats+' mats · '+p.variant);
  }else show(n+' × '+p.name+(p.variant?' · '+p.variant:''));
});
window.addEventListener('pagehide',()=>{clearTimeout(timer);flash.classList.remove('shown');});
try{
  const saved=Number(sessionStorage.getItem('mycelis-design-added'));
  sessionStorage.removeItem('mycelis-design-added');
  if(location.hash==='#cart'&&Date.now()-saved<15000)show('Custom garden · review parts','Design saved');
}catch{}
