import {quoteStore,availableSpares,stockKey,stockOf} from './store-quote.mjs';
const key='mycelis-store-cart-v1';
const empty=()=>({items:{},gardens:[],gifts:{}});
export function cart(){
  const saved=localStorage.getItem(key);
  if(!saved)return empty();
  const value=JSON.parse(saved);
  quoteStore(value);
  return value;
}
export function change(update){
  const value=cart();
  update(value);
  const {allowance,paidAllocation}=quoteStore({...value,gifts:{}});
  let remaining=allowance,adjusted=false;
  const available=new Map(availableSpares(paidAllocation).map(p=>[p.id,stockOf(p)-(paidAllocation[stockKey(p.id)]||0)]));
  for(const [id,n] of Object.entries(value.gifts)){
    const kept=Math.min(n,available.get(id)||0,remaining);
    if(kept!==n)adjusted=true;
    if(kept)value.gifts[id]=kept;
    else delete value.gifts[id];
    remaining-=kept;
  }
  quoteStore(value);
  localStorage.setItem(key,JSON.stringify(value));
  return adjusted;
}
export function add(id,n=1){
  change(c=>{c.items[id]=(c.items[id]||0)+n;});
}
export function addGarden(layout){
  change(c=>c.gardens.push(layout));
  location.assign('storefront.html#cart');
}
