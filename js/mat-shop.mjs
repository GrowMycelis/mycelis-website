import {cart,change} from './store-cart.mjs?v=spray1';
import {catalogue,quoteStore,varieties} from './store-quote.mjs?v=spray1';
import {dollars,packPolicy,packQuote,rewardHint} from './pack-pricing.mjs?v=starter29';

const el=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value});
const {tiers,mats,maxPacks}=packPolicy;
const total=document.querySelector('.mat-total');
const status=total.querySelector('[role=status]');
const entries=new Map(Object.values(varieties).map(id=>[catalogue.get(id).variant,id]));
const controls=[];
const preview=document.querySelector('.mat-deals');
const input=preview.querySelector('input'),result=preview.querySelector('.mat-quote');
const [less,more]=preview.querySelectorAll('button');
input.max=maxPacks;
preview.hidden=false;
function milestones(n){
  const row=el('div','');
  row.className='harvest-steps';
  const start=Math.floor(Math.max(0,n-1)/packPolicy.cycle)*packPolicy.cycle;
  for(const {packs,percent} of packPolicy.rewards){
    const goal=start+packs,step=el('span','');
    step.classList.toggle('earned',goal<=n);
    step.append(el('small',(goal<=n?'✓ ':'')+'Pack '+goal),el('b',percent===100?'Free':percent+'% off'));
    row.append(step);
  }
  return row;
}
function showPrice(n){
  less.disabled=n<=1;
  more.disabled=n>=maxPacks;
  if(!Number.isInteger(n)||n<1||n>maxPacks){
    result.textContent='Enter a whole number of packs from 1 to '+maxPacks+'.';
    return;
  }
  const q=packQuote(n),line=el('div','');
  line.className='mat-price';
  line.append(el('span',n+(n===1?' pack':' packs')+' · '+q.mats+' mats'),el('strong',dollars(q.cents)));
  result.replaceChildren(line,el('small',dollars(Math.round(q.unit))+' per mat'+(q.savings?' · You save '+dollars(q.savings):'')));
}
function setPreview(n){
  input.value=n;
  showPrice(n);
}
input.oninput=()=>showPrice(input.valueAsNumber);
for(const [button,by] of [[less,-1],[more,1]]){
  button.onclick=()=>{
    const n=input.valueAsNumber;
    setPreview(Math.min(maxPacks,Math.max(1,Number.isInteger(n)?n+by:1)));
  };
}
setPreview(1);
function error(){
  total.hidden=false;
  status.textContent='Unable to update your cart. Check browser storage or review your cart.';
}
for(const card of document.querySelectorAll('.field-cards article')){
  const name=card.dataset.name,id=entries.get(name);
  if(!id)continue;
  const wrap=el('div',''),minus=el('button','−'),plus=el('button',''),qty=el('output','');
  wrap.className='mat-buy';
  const infoLine=el('small','');
  wrap.append(infoLine,minus,qty,plus);
  for(const [button,by] of [[minus,-1],[plus,1]]){
    button.type='button';
    button.setAttribute('aria-label',(by>0?'Add':'Remove')+' one pack of '+name);
    button.onclick=()=>{
      try{
        change(c=>{
          const next=(c.items[id]||0)+by;
          if(next>0)c.items[id]=next;
          else delete c.items[id];
        });
        if(button.hidden||button.disabled)(by>0?minus:plus).focus({preventScroll:true});
      }catch{error();}
    };
  }
  controls.push({id,minus,plus,qty,infoLine});
  const info=card.querySelector('details');
  if(info)info.before(wrap);else card.append(wrap);
}
function sync(){
  try{
    const c=cart(),{refill}=quoteStore(c);
    const n=refill.packs;
    const line=el('div','');line.className='mat-price';
    line.append(el('span',n+(n===1?' pack':' packs')+' · '+refill.mats+' mats'),el('strong',dollars(refill.cents)));
    preview.querySelector('.mat-progress').replaceChildren(el('strong','Refills in your cart'),line,milestones(n),el('small',rewardHint(refill)));
    for(const {id,minus,plus,qty,infoLine} of controls){
      const n=c.items[id]||0;
      qty.textContent=n+(n===1?' pack':' packs');
      infoLine.textContent=dollars(tiers[0].cents)+' per pack · '+(n?n*mats+' mats selected':mats+' mats');
      qty.hidden=minus.hidden=!n;
      plus.textContent=n?'+':'Add 1 pack · '+mats+' mats';
      plus.disabled=refill.packs>=maxPacks;
    }
    total.hidden=!refill.packs;
    status.replaceChildren(el('strong',refill.mats+' seed mats · '+dollars(refill.cents)));
    if(refill.savings)status.append(el('small','You save '+dollars(refill.savings)));
    if(refill.packs)status.append(el('small',rewardHint(refill)));
  }catch{error();}
}
for(const type of ['pageshow','storage','mycelis:cart-changed'])window.addEventListener(type,sync);
sync();
