import {cart,change} from './store-cart.mjs';
import {catalogue,quoteStore,varieties} from './store-quote.mjs';
import {dollars,packPolicy} from './pack-pricing.mjs';

const el=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value});
const {tiers,mats,maxPacks}=packPolicy;
const total=document.querySelector('.mat-total');
const status=total.querySelector('[role=status]');
const entries=new Map(Object.values(varieties).map(id=>[catalogue.get(id).variant,id]));
const controls=[];
for(const tier of tiers){
  const saving=tier.packs*tiers[0].cents-tier.cents;
  if(tier!==tiers[0]&&!saving)continue;
  const row=el('div','');
  row.append(el('span',tier.packs*mats+' mats'),el('strong',dollars(tier.cents)),el('small',saving?'Save '+dollars(saving):'1 pack'));
  document.querySelector('.mat-deals').append(row);
}
function error(){
  total.hidden=false;
  status.textContent='Unable to update your cart. Check browser storage or review your cart.';
}
for(const card of document.querySelectorAll('.field-cards article')){
  const name=card.dataset.name,id=entries.get(name);
  if(!id)continue;
  const wrap=el('div',''),minus=el('button','−'),plus=el('button',''),qty=el('output','');
  wrap.className='mat-buy';
  wrap.append(el('small',dollars(tiers[0].cents)+' per pack of '+mats),minus,qty,plus);
  for(const [button,by] of [[minus,-1],[plus,1]]){
    button.type='button';
    button.setAttribute('aria-label',(by>0?'Add':'Remove')+' '+mats+' '+name+' mats');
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
  controls.push({id,minus,plus,qty});
  card.append(wrap);
}
function sync(){
  try{
    const c=cart(),{refill}=quoteStore(c);
    for(const {id,minus,plus,qty} of controls){
      const n=c.items[id]||0;
      qty.textContent=n*mats+' mats';
      qty.hidden=minus.hidden=!n;
      plus.textContent=n?'+':'Add '+mats+' mats';
      plus.disabled=refill.packs>=maxPacks;
    }
    total.hidden=!refill.packs;
    status.replaceChildren(el('strong',refill.mats+' seed mats · '+dollars(refill.cents)));
    if(refill.savings)status.append(el('small','You save '+dollars(refill.savings)));
    else if(refill.packs)status.append(el('small','Seed mat subtotal'));
  }catch{error();}
}
for(const type of ['pageshow','storage','mycelis:cart-changed'])window.addEventListener(type,sync);
sync();
