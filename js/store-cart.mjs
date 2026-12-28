import {quoteStore,catalogue,firstRelease} from './store-quote.mjs?v=wings255';
const key='mycelis-store-cart-v1';
const empty=()=>({items:{}});
export function cart(){
  const saved=localStorage.getItem(key);
  if(!saved)return empty();
  const value=JSON.parse(saved);
  // Discard retired planner fields before validation, even for malformed old
  // layouts. Keep a local recovery copy, never turn designs into paid items.
  const removedPlanner=Object.hasOwn(value,'gardens')||Object.hasOwn(value,'owned');
  if(removedPlanner){
    if((value.gardens?.length||value.owned)&&!localStorage.getItem(key+'-before-studio')){
      try{localStorage.setItem(key+'-before-studio',saved);}catch{}
    }
    delete value.gardens;
    delete value.owned;
    value.items??={};
  }
  let changed=removedPlanner;
  // Earlier carts could contain multiple tray colours. Keep quantities.
  for(const id of Object.keys(value.items||{})){
    if(/^shelf-2-(?:0[.]){1,4}1(?:[.]0){0,3}-/.test(id)){
      const next='shelf-2-1.0.0.0.0-'+id.split('-').at(-1);
      value.items[next]=(value.items[next]||0)+value.items[id];
      delete value.items[id];changed=true;continue;
    }
    if(!/^removable-growing-tray::(sage|graphite|clay|ochre|chalk)$/.test(id))continue;
    const sku='removable-growing-tray';
    value.items[sku]=(value.items[sku]||0)+value.items[id];
    delete value.items[id];changed=true;
  }
  if(Object.hasOwn(value,'gifts')){delete value.gifts;changed=true;}
  let revised=false;
  for(const id of Object.keys(value.items||{})){
    const product=catalogue.get(id);
    if(product&&!(product.model&&product.held))continue;
    // Older configurable kits now get the standard curated mix. Keep all paid extras.
    const base=id.split('~')[1];
    if(id.startsWith('garden~')&&catalogue.get(base)?.curated){
      if(!localStorage.getItem(key+'-before-direct'))localStorage.setItem(key+'-before-direct',saved);
      value.items[base]=(value.items[base]||0)+value.items[id];
      delete value.items[id];changed=true;sessionStorage.setItem('mycelis-kit-resized','1');continue;
    }
    if(id.startsWith('garden~')){
      const base=id.split('~')[1];
      if(catalogue.get(base)?.group!=='Growing kits'){delete value.items[id];changed=true;sessionStorage.setItem('mycelis-retired-set','1');continue;}
      value.items[base]=(value.items[base]||0)+value.items[id];
    }else if(!id.startsWith('microgreen-seed-mats-')){
      delete value.items[id];changed=true;sessionStorage.setItem('mycelis-retired-set','1');continue;
    }
    delete value.items[id];
    revised=true;
  }
  if(revised){
    changed=true;
    sessionStorage.setItem('mycelis-mats-changed','1');
    if(!Object.keys(value.items).length){delete value.rural;delete value.island;}
  }
  if(changed&&!removedPlanner&&!localStorage.getItem(key+'-before-r44'))localStorage.setItem(key+'-before-r44',saved);
  if(value.skipSprayers){
    const {sprayers}=quoteStore({...value,skipSprayers:0});
    if(value.skipSprayers>sprayers.kits){value.skipSprayers=sprayers.kits;changed=true;}
  }
  if(!Object.keys(value.items||{}).length){delete value.rural;delete value.island;}
  quoteStore(value);if(changed)localStorage.setItem(key,JSON.stringify(value));
  return value;
}
export function change(update){
  const value=cart(), units=c=>Object.values(c.items||{}).reduce((sum,n)=>sum+n,0),before=units(value);
  const previous={...value.items};
  update(value);
  for(const [id,n] of Object.entries(value.items)){
    if(n>(previous[id]||0)&&catalogue.get(id)?.comingSoon)throw Error('Coming soon');
  }
  if(value.skipSprayers){
    const {kits}=quoteStore({...value,skipSprayers:0}).sprayers;
    if(kits)value.skipSprayers=Math.min(value.skipSprayers,kits);
    else delete value.skipSprayers;
  }
  if(!units(value)){delete value.rural;delete value.island;}
  const {warning}=firstRelease(quoteStore(value));
  if(warning && units(value)>before)throw Object.assign(Error(warning),{batch:true});
  localStorage.setItem(key,JSON.stringify(value));
  if(typeof window!=='undefined'){
    const added=units(value)>before?Object.entries(value.items)
      .map(([id,n])=>[id,n-(previous[id]||0)]).filter(([,n])=>n>0):[];
    window.dispatchEvent(new CustomEvent('mycelis:cart-changed',{detail:{added}}));
  }
  if(typeof window!=='undefined' && units(value)>before)window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:'add_to_cart',quantity:units(value)-before}}));
}
export function add(id,n=1){
  change(c=>{c.items[id]=(c.items[id]||0)+n;});
}
