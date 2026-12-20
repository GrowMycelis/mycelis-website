import {varieties as crops} from './modular-catalog.mjs?v=15';
import {quoteStore,catalogue} from './store-quote.mjs?v=pair128';
const key='mycelis-store-cart-v1';
const empty=()=>({items:{},gardens:[]});
export function cart(){
  const saved=localStorage.getItem(key);
  if(!saved)return empty();
  const value=JSON.parse(saved);
  let changed=false;
  // Earlier carts could contain multiple tray colours. Keep quantities and crops.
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
    if(catalogue.get(id))continue;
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
    }else if(!/^(microgreen-seed-mats|variety-tag)-/.test(id)){
      delete value.items[id];changed=true;sessionStorage.setItem('mycelis-retired-set','1');continue;
    }
    delete value.items[id];
    revised=true;
  }
  for(const layout of value.gardens||[])for(const [,tray] of layout.trays||[]){
    if(tray.finish!=="chalk"){tray.finish="chalk";changed=true;}
    if(tray.crop&&!crops.includes(tray.crop)){tray.crop='';revised=true;}
  }
  if(revised){
    changed=true;
    sessionStorage.setItem('mycelis-mats-changed','1');
    if(!Object.keys(value.items).length&&!value.gardens?.length)delete value.rural;
  }
  if(changed&&!localStorage.getItem(key+'-before-r44'))localStorage.setItem(key+'-before-r44',saved);
  if(value.owned||value.skipSprayers){
    const {required,sprayers}=quoteStore({...value,owned:{},skipSprayers:0});
    for(const [id,count] of Object.entries(value.owned||{})){
      if(!required[id]){delete value.owned[id];changed=true;}
      else if(count>required[id]){value.owned[id]=required[id];changed=true;}
    }
    if(value.skipSprayers>sprayers.kits){value.skipSprayers=sprayers.kits;changed=true;}
  }
  if(!Object.keys(value.items||{}).length&&!value.gardens?.length)delete value.rural;
  quoteStore(value);if(changed)localStorage.setItem(key,JSON.stringify(value));
  return value;
}
export function change(update){
  const value=cart(), units=c=>Object.values(c.items||{}).reduce((sum,n)=>sum+n,0),before=units(value),designs=value.gardens.length;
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
  if(!units(value)&&!value.gardens.length)delete value.rural;
  quoteStore(value);localStorage.setItem(key,JSON.stringify(value));
  if(typeof window!=='undefined'){
    const added=units(value)>before?Object.entries(value.items)
      .map(([id,n])=>[id,n-(previous[id]||0)]).filter(([,n])=>n>0):[];
    window.dispatchEvent(new CustomEvent('mycelis:cart-changed',{detail:{added}}));
  }
  if(typeof window!=='undefined' && units(value)>before)window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:'add_to_cart',quantity:units(value)-before}}));
  if(typeof window!=='undefined' && value.gardens.length>designs)window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:'design_review'}}));
}
export function add(id,n=1){
  change(c=>{c.items[id]=(c.items[id]||0)+n;});
}
export function addGarden(layout){
  change(c=>c.gardens.push(layout));
  try{sessionStorage.setItem('mycelis-design-added',String(Date.now()));}catch{}
  location.assign('storefront.html#cart');
}
