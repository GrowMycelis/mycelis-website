import {designComponents} from './garden-components.mjs';
import {products} from './store-products.mjs';
import {packPolicy,packQuote} from './pack-pricing.mjs';
import {validate,crops} from './modular-catalog.mjs?v=15';

export const catalogue=new Map(products.map(p=>[p.id,p]));
export const spareTiers=[[10000,6],[7000,5],[4000,4],[2000,3],[1000,2]];
export const spareIds=new Set(products.filter(p=>p.name==='Universal support rod'||p.name==='Shelf rail'||(p.name==='Variety tag'&&crops.slice(0,3).some(c=>c.name===p.variant))).map(p=>p.id));
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function availableSpares(items){
  return [...spareIds].map(id=>catalogue.get(id)).filter(p=>p.status==='Released'&&Number.isSafeInteger(p.stock)&&p.stock>(items[p.id]||0));
}
export function quoteStore(input){
  if(!record(input)||Object.keys(input).some(k=>!['items','gardens','gifts','owned'].includes(k)))throw Error('Unexpected cart fields');
  const {items={},gardens=[],gifts={},owned={}}=input;
  if(!record(items)||!record(gifts)||!record(owned))throw Error('Invalid selections');
  if(!Array.isArray(gardens)||gardens.length>20)throw Error('Invalid garden count');
  const designs=gardens.map(validate);
  if(designs.some(d=>!d.trays.length))throw Error('Place a tray before adding a garden');
  const required={};
  for(const layout of designs)for(const [id,n] of Object.entries(designComponents(layout)))required[id]=(required[id]||0)+n;
  for(const [id,n] of Object.entries(owned)){
    if(!Object.hasOwn(required,id)||!Number.isSafeInteger(n)||n<0||n>required[id])throw Error('Invalid owned quantity');
  }
  let subtotal=0,eligible=0,packs=0,pending=designs.length>0,hardware=designs.some(g=>g.trays.length);
  const lines=[];
  for(const [id,n] of Object.entries(items)){
    const p=catalogue.get(id);
    if(!p||!Number.isSafeInteger(n)||n<1||n>1000)throw Error('Invalid item quantity');
    const refill=p.group==='Seed mats';
    const unit=refill?packPolicy.tiers[0].cents:p.price;
    if(refill)packs+=n;
    else if(unit!==null)subtotal+=unit*n;
    else pending=true;
    if(['Parts','Bases','Growing kits','Replacement parts','Expansion parts'].includes(p.group)){
      hardware=true;
      eligible+=(unit??0)*n;
    }
    lines.push({id,n,unit});
  }
  const refill=packQuote(packs,hardware);
  subtotal+=refill.cents;
  const allowance=spareTiers.find(([min])=>eligible>=min)?.[1]??0;
  let claimed=0;
  for(const [id,n] of Object.entries(gifts)){
    const p=catalogue.get(id);
    if(!spareIds.has(id)||p.status!=='Released'||!Number.isSafeInteger(n)||n<1||p.stock<n+(items[id]||0))throw Error('Spare unavailable');
    claimed+=n;
  }
  if(claimed>allowance)throw Error('Spare allowance exceeded');
  const packing=new Map();
  function count(part,variant,n){
    const key=JSON.stringify([part,variant]);
    packing.set(key,(packing.get(key)||0)+n);
  }
  for(const {id,n} of lines){
    const p=catalogue.get(id);
    if(p.contents)for(const [part,variant,q] of p.contents)count(part,variant,n*q);
    else count(p.name,p.variant,n*(p.group==='Seed mats'?packPolicy.mats:1));
  }
  for(const [id,n] of Object.entries(required))if(n>(owned[id]||0))count(catalogue.get(id).name,'Custom garden estimate',n-(owned[id]||0));
  for(const [id,n] of Object.entries(gifts))count(catalogue.get(id).name,catalogue.get(id).variant+' (complimentary)',n);
  return {required,packing:[...packing].map(([key,n])=>[...JSON.parse(key),n]),lines,designs,refill,subtotal:pending?null:subtotal,allowance,eligible,orderable:false};
}
