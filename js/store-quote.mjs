import {comingSoon} from './release-status.mjs?v=film150&parts=78';
import {expansionPacks} from './expansion-packs.mjs?v=wing218&parts=78';
import {products,partIds as coloured} from './store-products.mjs?v=wing218&parts=78';
import {currentParts,partsByName} from './current-parts.mjs?v=wing218&parts=78';

import {packPolicy,packQuote} from './pack-pricing.mjs?v=starter29';
import {finishes} from './modular-catalog.mjs?v=15';

import {bundles,tax,commerce} from './retail.mjs?v=tracked2';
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
     if(kit?.curated||kit?.group!=='Growing kits'||!finishes.includes(finish)||codes?.length!==kit.mats/3||!codes.every(k=>Object.hasOwn(varieties,k))||kitSku(kitId,finish,codes)!==id)return;
     const contents=kit.contents.filter(([part])=>part!=='Seed mat').map(([part,v,n])=>[part,part==='Growing tray'&&!kit.fixedPalette?finish:v,n]);
     for(const code of new Set(codes))contents.push(['Seed mat',super.get(varieties[code]).variant,3*codes.filter(x=>x===code).length]);
     return {...kit,id,kitId,finish,codes,contents,variant:kit.fixedPalette?'':finish+' trays'};
   }
   return undefined;
 }
}
export const catalogue=new Catalogue([...products,...expansionPacks].map(p=>[p.id,comingSoon(p)?{...p,held:true,comingSoon:true}:p]));
export const partFinishes=base=>catalogue.get(base)?.fixedFinish?[catalogue.get(base).fixedFinish]:catalogue.get(base)?.driftwood?[...finishes,'driftwood']:catalogue.get(base)?.accent?[...finishes,catalogue.get(base).accent]:finishes;
for(const base of coloured)for(const colour of partFinishes(base).filter(f=>f!=='graphite')){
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
export const firstKits=Object.freeze(['half-landing','corner-nook','sakura-steps','lantern-district']);
export const openingLimit=10, kitLimit=openingLimit, refillLimit=30;
export const varietyLimit=10;
export const spareLimit=p=>p.fits.length>1?50:10;
export const openingCaps=Object.freeze({
  'first32:opening':openingLimit,'first32:refills':refillLimit,
  'extra:spray-bottle':10,'extra:expand-rise-duo':5,
  ...Object.fromEntries(Object.values(varieties).map(id=>['extra:'+id,varietyLimit])),
  ...Object.fromEntries(currentParts.map(p=>['extra:'+p.id,spareLimit(p)]))
});
// Only separate purchases spend a spare's allowance. Pool all finishes.
export function batchKey(id){
  const p=catalogue.get(id);
  return p?.group==='Growing kits'?'first32:opening':'extra:'+(p?.base||id);
}
export function firstRelease(quote){
  const stock={};
  let warning='';
  for(const {id,n} of quote.lines){
    const key=batchKey(id),p=catalogue.get(id);
    stock[key]=(stock[key]||0)+n;
    if(!p||p.held||!Object.hasOwn(openingCaps,key))warning='Remove unavailable items to continue.';
    else if(stock[key]>openingCaps[key])warning=p.group==='Seed mats'
      ?'Choose up to 10 refill packs per variety.'
      :'This batch has a limit of '+openingCaps[key]+' for '+p.name+' across all colours.';
  }
  if(stock['first32:opening']>openingLimit)warning='The first 10 kits are shared across all designs. Please reduce your kit quantity.';
  if(quote.refill.packs)stock['first32:refills']=quote.refill.packs;
  if(quote.refill.packs>refillLimit)warning='Please reduce the total number of refill packs across all varieties.';
  const extras={};
  for(const key of Object.keys(stock))if(key.startsWith('extra:')){
    extras[key]=stock[key];delete stock[key];
  }
  return {stock,extras,warning};
}
export function quoteStore(input){
  if(!record(input)||Object.keys(input).some(k=>!['items','gifts','island','rural','skipSprayers'].includes(k)))throw Error('Unexpected cart fields');
  const {island,rural=false}=input;
  if(island!==undefined&&!['south','north'].includes(island))throw Error('Invalid delivery island');
  if(typeof rural!=='boolean')throw Error('Invalid delivery option');
  const ruralAmount=rural?commerce.ruralSurcharge:0;
  const {items={},gifts={}}=input;
  if(!record(items)||!record(gifts)||Object.keys(gifts).length)throw Error('Invalid selections');
  let subtotal=0,packs=0,pending=false,hardware=false;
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
    if(['Parts','Bases','Growing kits','Replacement parts','Expansion parts'].includes(p.group)){
      hardware=true;
    }
    const line={id,n,unit,name:[p.name,p.variant].filter(Boolean).join(' · '),total:unit===null?null:n*unit};
    if(refill)line.matCount=n*packPolicy.mats;
    if(p.curated||p.codes)line.includedMats=p.contents.filter(([part])=>part==='Seed mat').map(([,variant,count])=>count+' × '+variant).join(', ');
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
  const refill=packQuote(packs,hardware,Math.min(packPolicy.maxPacks,Math.max(refillLimit,packs)));
  subtotal+=refill.cents;
  const allocation={};
  const addStock=(sku,n)=>{sku=stockKey(sku);allocation[sku]=(allocation[sku]||0)+n;};
  const bom={'Growing tray':'removable-growing-tray','Tray holder':'retaining-tray-holder','Shelf rail':'shelf-rail','Support rod':'universal-support-rod'};
  if(sprayers.included)addStock('spray-bottle',sprayers.included);
  for(const {id,n} of lines){
    const p=catalogue.get(id);
    // One retail refill is three mats of one variety. A kit trio is its own
    // stock unit, with individual varieties enumerated in the packing list.
    if(p.curated)addStock('curated-microgreens-trio',n*p.mats/3);
    if(p.parts){
      for(const [sku,qty] of Object.entries(p.parts))addStock(sku,n*qty);
    }
    else if(p.contents)for(const [name,variant,qty] of p.contents){
      if(p.curated&&name==='Seed mat')continue;
      if(p.kitId&&name==='Seed mat'){addStock(varieties[p.codes.find(k=>catalogue.get(varieties[k]).variant===variant)],n*qty/3);continue;}
      if(p.kitId&&name==='Growing tray'){addStock(bom[name]+'::'+(p.fixedPalette?variant:p.finish),n*qty);continue;}
      const piece=partsByName.get(name);
      if(piece){addStock(piece.id+'::'+piece.finish,n*qty);continue;}
      addStock(name==='Grid base'?'grid-base-'+variant.replaceAll(' × ','-x-'):name==='Small base connector'?'small-base-connector':bom[name]??name+'::'+variant,n*qty);
    }else addStock(p.fixedFinish?(p.base||id)+'::'+p.fixedFinish:id,n);
  }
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
  if(sprayers.included)count(catalogue.get('spray-bottle').name,'',sprayers.included);
  const refillsOnly=lines.length>0 && lines.every(line=>line.matCount>0);
  const containsKit=lines.some(line=>catalogue.get(line.id)?.group==='Growing kits');
  const additionalKits=Math.max(0,kits-1);
  const additionalKitAmount=additionalKits*commerce.additionalKitDelivery;
  const standardDelivery=additionalKitAmount+(containsKit?commerce.delivery:commerce.nonKitDelivery)+(island==='north'?commerce.northSurcharge:0);
  return {sprayers,held,island,rural,ruralAmount,refillsOnly,containsKit,additionalKits,additionalKitAmount,standardDelivery,delivery:standardDelivery+ruralAmount,tax,allocation,packing:[...packing].map(([key,n])=>[...JSON.parse(key),n]),lines,refill,subtotal:pending?null:subtotal,orderable:false};
}
