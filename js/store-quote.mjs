import {expansionPacks} from './expansion-packs.mjs?v=square1';
import {designComponents} from './garden-components.mjs';
import {products,partIds as coloured} from './store-products.mjs?v=starter29';
import {currentParts} from './current-parts.mjs?v=square1';
const currentByName=new Map(currentParts.map(p=>[p.name,p.id]));
import {packPolicy,packQuote} from './pack-pricing.mjs?v=starter29';
import {validate,finishes} from './modular-catalog.mjs?v=15';

import {bundles,tax,commerce} from './retail.mjs';
export function bundleSku(index,items){
 const groups=bundles[index][2];
 return 'shelf-'+index+'-'+Object.keys(groups).map(base=>finishes.map(f=>items[base+'::'+f]||0).join('.')).join('-');
}
// Stable codes keep saved carts and checkout links readable across catalogue reordering.
export const varieties=Object.fromEntries(Object.entries({
 br:'broccoli-for-micros',ra:'radish-rambo',pa:'dark-dragon-pak-choi',ko:'purple-kohlrabi',cr:'moss-curled-cress',am:'amaranth-garnet-red'
}).map(([code,slug])=>[code,'microgreen-seed-mats-'+slug]));
export const kitSku=(base,finish,codes)=>['garden',base,finish,[...codes].sort().join('.')].join('~');
class Catalogue extends Map{
 get(id){
   if(super.has(id))return super.get(id);
   if(typeof id==='string'&&id.length<=100&&id.startsWith('garden~')){
     const [,kitId,finish,mix]=id.split('~'),kit=super.get(kitId),codes=mix?.split('.');
     if(kit?.group!=='Growing kits'||!finishes.includes(finish)||codes?.length!==kit.mats/3||!codes.every(k=>Object.hasOwn(varieties,k))||kitSku(kitId,finish,codes)!==id)return;
     const contents=kit.contents.filter(([part])=>part!=='Seed mat').map(([part,v,n])=>[part,part==='Growing tray'&&!kit.darkImage?finish:v,n]);
     for(const code of new Set(codes))contents.push(['Seed mat',super.get(varieties[code]).variant,3*codes.filter(x=>x===code).length]);
     return {...kit,id,kitId,finish,codes,contents,variant:kit.darkImage?'':finish+' trays'};
   }
   if(typeof id!=='string'||id.length>100||!/^shelf-[0-3]-(?:[0-8][.\-]?)+$/.test(id))return;
   const [,index,...rows]=id.split('-'),[name,price,groups]=bundles[index],parts={},contents=[];
   if(rows.length!==Object.keys(groups).length)return;
   for(const [i,[base,n]] of Object.entries(groups).entries()){
     const counts=rows[i].split('.').map(Number);
     if(base==='removable-growing-tray'&&counts.slice(1).some(Boolean))return;
     if(counts.length!==finishes.length||counts.reduce((a,b)=>a+b,0)!==n)return;
     counts.forEach((q,j)=>{if(q){parts[base+'::'+finishes[j]]=q;contents.push([super.get(base).name,finishes[j],q]);}});
   }
   if(bundleSku(index,parts)!==id)return;
   return {id,name,price,parts,contents,variant:'',group:'Expansion parts',status:'Awaiting validation',stock:null};
 }
}
export const catalogue=new Catalogue([...products,...expansionPacks].map(p=>[p.id,p]));
export const partFinishes=base=>catalogue.get(base)?.fixedFinish?[catalogue.get(base).fixedFinish]:catalogue.get(base)?.driftwood?[...finishes,'driftwood']:finishes;
for(const base of coloured)for(const colour of partFinishes(base)){
 const p=catalogue.get(base),id=base+'::'+colour;
 catalogue.set(id,{...p,id,base,variant:colour});
}
for(const p of currentParts.filter(p=>p.fixedFinish)){
 const id=p.id+'::'+p.fixedFinish;
 catalogue.set(id,{...catalogue.get(p.id),id,base:p.id});
}
// Unqualified legacy hardware SKUs share the Chalk stock bin.
export const stockKey=id=>id.endsWith('::chalk')?id.slice(0,-7):id;
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function quoteStore(input){
  if(!record(input)||Object.keys(input).some(k=>!['items','gardens','gifts','owned','rural','skipSprayers'].includes(k)))throw Error('Unexpected cart fields');
  const {rural=false}=input;
  if(typeof rural!=='boolean')throw Error('Invalid delivery option');
  const ruralAmount=rural?commerce.ruralSurcharge:0;
  const {items={},gardens=[],gifts={},owned={}}=input;
  if(!record(items)||!record(gifts)||Object.keys(gifts).length||!record(owned))throw Error('Invalid selections');
  if(!Array.isArray(gardens)||gardens.length>20)throw Error('Invalid garden count');
  const designs=gardens.map(validate);
  if(designs.some(d=>!d.trays.length))throw Error('Place a tray before adding a garden');
  const required={};
  for(const layout of designs)for(const [id,n] of Object.entries(designComponents(layout)))required[id]=(required[id]||0)+n;
  // A rectangular design can use a catalogued grid size. Preserve custom contour bases for complete kits.
  let unknownBase=false;
  for(const d of designs){
    const size=[d.columns,d.rows].sort((a,b)=>b-a),id='grid-base-'+size.join('-x-');
    if(catalogue.has(id))required[id]=(required[id]||0)+1;else unknownBase=true;
  }
  for(const [id,n] of Object.entries(owned)){
    if(!Object.hasOwn(required,id)||!Number.isSafeInteger(n)||n<0||n>required[id])throw Error('Invalid owned quantity');
  }
  let subtotal=0,packs=0,pending=designs.length>0,hardware=designs.some(g=>g.trays.length);
  const lines=[],held=[];
  for(const [id,n] of Object.entries(items)){
    const p=catalogue.get(id);
    if(!p||!Number.isSafeInteger(n)||n<1||n>1000)throw Error('Invalid item quantity');
    if(p.held)held.push(p.name);
    const refill=p.group==='Seed mats';
    const unit=refill?packPolicy.tiers[0].cents:p.price;
    if(refill)packs+=n;
    else if(unit!==null)subtotal+=unit*n;
    else pending=true;
    if(['Parts','Bases','Growing kits','Replacement parts','Expansion parts'].includes(p.group)||p.name==='Variety tag'){
      hardware=true;
    }
    const line={id,n,unit,name:[p.name,p.variant].filter(Boolean).join(' · '),total:unit===null?null:n*unit};
    if(refill)line.matCount=n*packPolicy.mats;
    if(p.codes)line.includedMats=p.contents.filter(([part])=>part==='Seed mat').map(([,variant,count])=>count+' × '+variant).join(', ');
    lines.push(line);
  }

  const {skipSprayers=0}=input;
  const eligible=lines.filter(({id})=>{
    const p=catalogue.get(id);
    return p.group==='Growing kits'&&!p.held;
  });
  const kits=eligible.reduce((sum,line)=>sum+line.n,0);
  if(!Number.isSafeInteger(skipSprayers)||skipSprayers<0||skipSprayers>kits)throw Error('Invalid sprayer quantity');
  const sprayers={kits,skipped:skipSprayers,included:kits-skipSprayers,credit:200};
  sprayers.savings=sprayers.skipped*sprayers.credit;
  subtotal-=sprayers.savings;
  const refill=packQuote(packs,hardware);
  subtotal+=refill.cents;
  const allocation={};
  const addStock=(sku,n)=>{sku=stockKey(sku);allocation[sku]=(allocation[sku]||0)+n;};
  const bom={'Growing tray':'removable-growing-tray','Tray holder':'retaining-tray-holder','Shelf rail':'shelf-rail','Support rod':'universal-support-rod'};
  if(sprayers.included)addStock('spray-bottle',sprayers.included);
  for(const {id,n} of lines){
    const p=catalogue.get(id);
    if(p.parts){
      for(const [sku,qty] of Object.entries(p.parts))addStock(sku,n*qty);
    }
    else if(p.contents)for(const [name,variant,qty] of p.contents){
      if(p.kitId&&name==='Seed mat'){addStock(varieties[p.codes.find(k=>catalogue.get(varieties[k]).variant===variant)],n*qty/3);continue;}
      if(p.kitId&&name==='Growing tray'){addStock(bom[name]+'::'+(p.darkImage?variant:p.finish),n*qty);continue;}
      if(currentByName.has(name)){addStock(currentByName.get(name)+'::'+variant,n*qty);continue;}
      addStock(name==='Grid base'?'grid-base-'+variant.replaceAll(' × ','-x-'):name==='Small base connector'?'small-base-connector':bom[name]??name+'::'+variant,n*qty);
    }else addStock(p.fixedFinish?(p.base||id)+'::'+p.fixedFinish:id,n);
  }
  const additional={};
  function need(id,n){if(n)additional[id]=(additional[id]||0)+n;}
  const trayId='removable-growing-tray';
  let ownedTrays=owned[trayId]||0;
  for(const layout of designs)for(const [,tray] of layout.trays){
    if(ownedTrays){ownedTrays--;continue;}need(trayId+'::chalk',1);
  }
  for(const [id,n] of Object.entries(required))if(id!==trayId)need(id,n-(owned[id]||0));
  for(const [id,n] of Object.entries(additional))addStock(id,n);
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
  for(const [id,n] of Object.entries(additional))count(id==='universal-support-rod'?'Universal support rod':catalogue.get(id).name,catalogue.get(id).variant||'Custom garden estimate',n);
  if(sprayers.included)count(catalogue.get('spray-bottle').name,'',sprayers.included);
  const estimate=Object.entries(additional).reduce((sum,[id,n])=>sum+catalogue.get(id).price*n,0);
  return {sprayers,unknownBase,held,rural,ruralAmount,standardDelivery:commerce.delivery,delivery:commerce.delivery+ruralAmount,tax,additional,allocation,componentEstimate:estimate,required,packing:[...packing].map(([key,n])=>[...JSON.parse(key),n]),lines,designs,refill,subtotal:pending?null:subtotal,orderable:false};
}
