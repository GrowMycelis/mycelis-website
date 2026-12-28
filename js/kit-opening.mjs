// One explicit release switch. The order Worker and D1 must also be open.
const batch = {open:false}
export const ordersOpen=batch.open;
export function kitAction(kit){
  if(ordersOpen && kit.shopPage && !kit.held){
    return {open:true,label:'Pre-order now',href:kit.shopPage+'#preorder',note:'Pay in full at checkout. Dispatch within 4 weeks of ordering, plus courier time.'}
  }
  return {open:false,label:'Email me at launch',href:kit.shopPage+'#notify',note:'Pre-orders open soon · Dispatch within 4 weeks of ordering'}
}

const key='mycelis-preferred-garden-v1'
export function rememberKit(id){
  try{localStorage.setItem(key,id)}catch{}
}
export function preferredKit(){
  try{return localStorage.getItem(key)}catch{return null}
}
