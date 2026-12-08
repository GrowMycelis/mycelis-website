import {quoteStore} from './store-quote.mjs';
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
  quoteStore(value);
  localStorage.setItem(key,JSON.stringify(value));
}
export function add(id,n=1){
  change(c=>{c.items[id]=(c.items[id]||0)+n;});
}
export function addGarden(layout){
  change(c=>c.gardens.push(layout));
  location.assign('storefront.html#cart');
}
