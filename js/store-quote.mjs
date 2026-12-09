import {designComponents} from './garden-components.mjs';
import {products} from './store-products.mjs';
import {packPolicy,packQuote} from './pack-pricing.mjs';
import {validate,finishes} from './modular-catalog.mjs?v=15';

import {coloured,bundles,rewardEvery,tax} from './retail.mjs';
export function bundleSku(index,items){
 const groups=bundles[index][2];
 return 'exp-'+index+'-'+Object.keys(groups).map(base=>finishes.map(f=>items[base+'::'+f]||0).join('.')).join('-');
}
class Catalogue extends Map{
 get(id){
   if(super.has(id))return super.get(id);
   if(typeof id!=='string'||id.length>100||!/^exp-[0-5]-(?:[0-8][.\-]?)+$/.test(id))return;
   const [,index,...rows]=id.split('-'),[name,price,groups]=bundles[index],parts={},contents=[];
   if(rows.length!==Object.keys(groups).length)return;
   for(const [i,[base,n]] of Object.entries(groups).entries()){
     const counts=rows[i].split('.').map(Number);
     if(counts.length!==finishes.length||counts.reduce((a,b)=>a+b,0)!==n)return;
     counts.forEach((q,j)=>{if(q){parts[base+'::'+finishes[j]]=q;contents.push([super.get(base).name,finishes[j],q]);}});
   }
   if(bundleSku(index,parts)!==id)return;
   return {id,name,price,parts,contents,variant:'',group:'Expansion parts',status:'Awaiting validation',stock:null};
 }
}
export const catalogue=new Catalogue(products.map(p=>[p.id,p]));
for(const base of coloured)for(const colour of finishes){
 const p=catalogue.get(base),id=base+'::'+colour;
 catalogue.set(id,{...p,id,base,variant:colour});
}
export const spareIds=new Set([...catalogue.values()].filter(p=>['Universal support rod','Shelf rail','Variety tag'].includes(p.name)).map(p=>p.id));
// Unqualified legacy hardware SKUs share the Chalk stock bin.
export const stockKey=id=>id.endsWith('::chalk')?id.slice(0,-7):id;
export function stockOf(p){return catalogue.get(stockKey(p.id))?.stock;}
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
// Storefront is a closed preview. Unknown stock can be selected for a sandbox order only.
export function spareCapacity(p,items){
 const stock=stockOf(p);
 if(p.status==='Awaiting validation'&&stock==null)return Infinity;
 return (p.status==='Released'||p.status==='Awaiting validation')&&Number.isSafeInteger(stock)?Math.max(0,stock-(items[stockKey(p.id)]||0)):0;
}
export function availableSpares(items){
  return [...spareIds].map(id=>catalogue.get(id)).filter(p=>spareCapacity(p,items)>0&&!p.id.endsWith('::chalk'));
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
    if(['Parts','Bases','Growing kits','Replacement parts','Expansion parts'].includes(p.group)||p.name==='Variety tag'){
      hardware=true;
      if(spareIds.has(id))eligible+=n;
    }
    lines.push({id,n,unit,name:[p.name,p.variant].filter(Boolean).join(' · '),total:unit===null?null:n*unit});
  }

  const refill=packQuote(packs,hardware);
  subtotal+=refill.cents;
  const allocation={};
  const addStock=(sku,n)=>{sku=stockKey(sku);allocation[sku]=(allocation[sku]||0)+n;};
  const bom={'Growing tray':'removable-growing-tray','Tray holder':'retaining-tray-holder','Shelf rail':'shelf-rail','Support rod':'universal-support-rod'};
  for(const {id,n} of lines){
    const p=catalogue.get(id);
    if(p.parts)for(const [sku,qty] of Object.entries(p.parts))addStock(sku,n*qty);
    else if(p.contents)for(const [name,variant,qty] of p.contents)addStock(bom[name]??name+'::'+variant,n*qty);
    else addStock(id,n);
  }
  const additional={};
  function need(id,n){if(n)additional[id]=(additional[id]||0)+n;}
  const trayId='removable-growing-tray';
  let ownedTrays=owned[trayId]||0;
  for(const layout of designs)for(const [,tray] of layout.trays){
    if(ownedTrays){ownedTrays--;continue;}need(trayId+'::'+tray.finish,1);
  }
  for(const [id,n] of Object.entries(required))if(id!==trayId)need(id,n-(owned[id]||0));
  for(const [id,n] of Object.entries(additional))addStock(id,n);
  const paidAllocation={...allocation};
  const allowance=Math.floor(eligible/rewardEvery);
  let claimed=0;
  for(const [id,n] of Object.entries(gifts)){
    const p=catalogue.get(id);
    if(!spareIds.has(id)||!Number.isSafeInteger(n)||n<1||spareCapacity(p,allocation)<n)throw Error('Spare unavailable');
    addStock(id,n);claimed+=n;
  }
  if(claimed>allowance)throw Error('Spare allowance exceeded');
  for(const [id,n] of Object.entries(allocation)){
    const stock=catalogue.get(id)?.stock;
    if(Number.isSafeInteger(stock)&&n>stock)throw Error('Insufficient stock');
  }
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
  for(const [id,n] of Object.entries(additional))count(catalogue.get(id).name,catalogue.get(id).variant||'Custom garden estimate',n);
  for(const [id,n] of Object.entries(gifts))count(catalogue.get(id).name,catalogue.get(id).variant+' (complimentary)',n);
  const estimate=Object.entries(additional).reduce((sum,[id,n])=>sum+catalogue.get(id).price*n,0);
  return {tax,additional,paidAllocation,allocation,claimed,componentEstimate:estimate,required,packing:[...packing].map(([key,n])=>[...JSON.parse(key),n]),lines,designs,refill,subtotal:pending?null:subtotal,allowance,eligible,orderable:false};
}
