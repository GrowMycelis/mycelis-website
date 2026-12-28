// Stay closed on previews, explicit tester links, unknown replies and network failures.
const batch = {open:false}
if(typeof location!=='undefined'&&location.origin==='https://mycelis.co.nz'&&new URLSearchParams(location.search).get('test')!=='1'){
 try{
   const r=await fetch('/api/orders/availability',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(3500)})
   if(r.ok){
     const s=await r.json()
     if(s.open===true&&s.configured===true&&Number.isSafeInteger(s.kits)&&s.kits>=0){
       batch.open=true
       batch.kits=s.kits
     }
   }
 }catch{}
}
export const ordersOpen=batch.open;
export const kitsSoldOut=ordersOpen&&batch.kits===0;
if(ordersOpen){
 const heading=document.querySelector('.preorder-status')
 const label=kitsSoldOut?'All 10 garden kits are reserved':'Garden pre-orders are open'
 if(heading){
   heading.textContent=label
   heading.nextElementSibling.textContent='The first 10 kits are shared across four designs.'
 }
 const info=document.querySelector('[data-order-status]')
 if(info)info.replaceChildren(label+' · Dispatch within 4 weeks of ordering.')
 for(const link of document.querySelectorAll('.refill-launch a, a.solid-link[href="index.html#shop-opening"]')){
   link.href='storefront.html#'+(link.closest('.refill-launch')?'cart':'kits')
   link.textContent=link.closest('.refill-launch')?'View cart →':'View gardens →'
 }
}

export function kitAction(kit){
  if(kitsSoldOut && !kit.held)return {open:false,label:'View gardens',href:'storefront.html#kits',note:'All 10 garden kits are reserved. Check back for availability.'}
  if(ordersOpen && kit.shopPage && !kit.held){
    return {open:true,label:'Pre-order now',href:kit.shopPage+'#preorder',note:'Pay in full at checkout. Dispatch within 4 weeks of ordering, plus tracked delivery time.'}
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
