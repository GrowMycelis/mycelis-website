import {quoteStore} from './store-quote.mjs';
const key='mycelis-store-cart-v1';
const empty=()=>({items:{},gardens:[]});
export function cart(){
  const saved=localStorage.getItem(key);
  if(!saved)return empty();
  const value=JSON.parse(saved);
  let changed=false;
  if(Object.hasOwn(value,'gifts')){delete value.gifts;changed=true;}
  for(const id of Object.keys(value.items||{}))if(['greenhouse','conservatory'].includes(id)||/^exp-[0-5]-/.test(id)){delete value.items[id];changed=true;sessionStorage.setItem('mycelis-retired-set','1');}
  if(value.owned?.['retaining-tray-holder']){
    const {required}=quoteStore({...value,owned:{}}),id='retaining-tray-holder';
    if(value.owned[id]>(required[id]||0)){if(required[id])value.owned[id]=required[id];else delete value.owned[id];changed=true;}
  }
  quoteStore(value);if(changed)localStorage.setItem(key,JSON.stringify(value));
  return value;
}
export function change(update){
  const value=cart();update(value);quoteStore(value);localStorage.setItem(key,JSON.stringify(value));
}
export function add(id,n=1){
  change(c=>{c.items[id]=(c.items[id]||0)+n;});
}
export function addGarden(layout){
  change(c=>c.gardens.push(layout));
  location.assign('storefront.html#cart');
}
