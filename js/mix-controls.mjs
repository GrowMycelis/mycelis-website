import {coloured,bundles} from './retail.mjs';
import {catalogue,quoteStore} from './store-quote.mjs';
import {change} from './store-cart.mjs';
import {finishes} from './modular-catalog.mjs?v=15';
import {dollars} from './pack-pricing.mjs';
const el=(tag,text)=>Object.assign(document.createElement(tag),text==null?{}:{textContent:text});
const button=(label,action)=>Object.assign(el('button',label),{type:'button',onclick:action});
const title=s=>s[0].toUpperCase()+s.slice(1);
export function mixControls(groups,after){
  const box=el('div');box.className='mix-controls';
  const rows=[];
  const summary=el('output');summary.setAttribute('aria-live','polite');
  const add=button('Add to cart',()=>{
    if(!rows.every(r=>r.input.reportValidity()))return;
    try{const items=selection();change(c=>{for(const [id,n] of Object.entries(items))c.items[id]=(c.items[id]||0)+n;});after();}
    catch{summary.textContent='Check the quantities and try again.';}
  });
  function selection(){return Object.fromEntries(rows.filter(r=>Number(r.input.value)>0).map(r=>[r.id,Number(r.input.value)]));}
  function refresh(){
    const items=selection(),n=Object.values(items).reduce((a,b)=>a+b,0);
    try{
      const q=quoteStore({items});
      summary.textContent=n+' piece'+(n===1?'':'s')+' · '+dollars(q.subtotal)+(n>1?' · '+dollars(q.subtotal/n)+' each on average':'')+(q.hardwareSaving?' · Save '+dollars(q.hardwareSaving):'');
      add.disabled=!n;
    }catch{summary.textContent='Check your quantity';add.disabled=true;}
  }
  for(const [base,initial] of Object.entries(groups)){
    const labels=base==='labels',all=labels?[...catalogue.values()].filter(p=>p.name==='Variety tag'):finishes.map(f=>catalogue.get(base+'::'+f));
    const first=labels?all.find(p=>p.id===initial)||all[0]:all[0];
    const details=el('details'),head=el('summary',labels?'Choose varieties':Object.keys(groups).length>1?catalogue.get(base).name+' colours':'Choose colours');
    details.append(head);box.append(details);
    for(const p of all){
      const row=el('div');row.className='mix-row';
      const text=el('span',title(p.variant));
      if(!labels){const dot=el('i');dot.className='swatch '+p.variant;text.prepend(dot);}
      const input=Object.assign(el('input'),{type:'number',min:0,max:1000,step:1,value:p===first?(labels?1:initial):0});
      input.setAttribute('aria-label',p.name+' '+p.variant+' quantity');input.oninput=refresh;
      const minus=button('−',()=>{input.value=Math.max(0,Number(input.value)-1);refresh();});
      const plus=button('+',()=>{input.value=Math.min(1000,Number(input.value)+1);refresh();});
      for(const [b,action] of [[minus,'Decrease'],[plus,'Increase']])b.setAttribute('aria-label',action+' '+p.name+' '+p.variant);
      row.append(text,minus,input,plus);details.append(row);rows.push({id:p.id,input});
    }
  }
  box.append(summary,add);refresh();return box;
}
export {coloured,bundles};
