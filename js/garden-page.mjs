import {deliveryNote} from './delivery-note.mjs?v=parcel4'
import {commerce} from './retail.mjs?v=parcel4'
import {kitAction,kitsSoldOut} from './kit-opening.mjs?v=tracked1'
import {catalogue,quoteStore,varieties} from './store-quote.mjs?v=price255'
import {cart,change} from './store-cart.mjs?v=price255'
import {dollars,packPolicy} from './pack-pricing.mjs?v=starter29'
import {crops} from './modular-catalog.mjs?v=15'
import {illustratedContents} from './kit-box.mjs?v=price255'
import {signal} from './discovery-events.mjs'

const el=id=>document.getElementById(id)
const kit=catalogue.get(document.body.dataset.kit)
const tag={kit:kit.id,page:'kit'}
const items={[kit.id]:1}
const resetExtras=[]
const originalTitle=document.title
// The password gate remains on the checkout service. Keep its preview link off campaign pages.
const testing=new URLSearchParams(location.search).get('test')==='1'
document.querySelector('.testing').hidden=!testing
const action=kitAction(kit)
const returnLink=document.querySelector('.return-to-kit')
if(kitsSoldOut){
 el('notify').hidden=true
 el('batch-note').textContent=action.note
 returnLink.href=action.href
 returnLink.textContent=action.label
}
if(action.open){
 returnLink.href=action.href
 returnLink.textContent=action.label
 el('notify').hidden=true
 el('preorder-link').href='#preorder'
 document.querySelector('#preorder span').textContent='Garden pre-order'
 document.querySelector('#plan .fine.preview').textContent=action.note
 el('preorder-link').textContent=action.label
 el('batch-note').textContent=action.note
}
let saved=false
if (new URLSearchParams(location.search).has('utm_source')) signal('campaign_landing',tag)
const browse=document.createElement('a')
browse.href='storefront.html?kit='+encodeURIComponent(kit.id)+'#individual-parts'
browse.textContent='Find parts for '+kit.name+' →'
el('all-pieces').append(browse,illustratedContents(kit))
try{const saved=cart();el('rural').checked=!!saved.rural;el('island').value=saved.island||''}catch{}
function current(){
 const order={items:{...items},island:el('island').value||undefined,rural:el('rural').checked,skipSprayers:Number(el('skip').checked)}
 const quote=quoteStore(order)
 if(!kit.shopPage||kit.held||quote.held.length||!quote.subtotal||!kit.curated)throw Error('Unavailable')
 return {order,quote}
}
function line(label,amount,style=''){
 const row=document.createElement('div')
 const what=document.createElement('span'),price=document.createElement('span')
 row.className='bill-line '+style
 what.textContent=label
 price.textContent=amount
 row.append(what,price)
 el('bill').append(row)
}
function show(){
 try{
  const {quote}=current()
  el('bill').replaceChildren()
  for(const l of quote.lines.slice(1))line(l.name.replace('Microgreen seed mats · ', '3 × '),dollars(l.total))
  el('sprayer-note').hidden=!quote.sprayers.included
  el('extras-label').textContent=quote.lines.length>1||quote.sprayers.skipped?'Edit extras and sprayer':'Add extras or skip the sprayer'
  if(quote.sprayers.savings)line('Sprayer removed','−'+dollars(quote.sprayers.savings),'saving')
  if(quote.refill.savings)line('Harvest Rewards','−'+dollars(quote.refill.savings),'saving reward')
  const rate=n=>quote.island?dollars(n):dollars(n)+'–'+dollars(n+commerce.northSurcharge)
  el('total').textContent=rate(quote.subtotal+quote.delivery)
  el('ship').textContent=quote.rural?'Delivery incl. rural':'Delivery'
  el('delivery-cost').textContent=rate(quote.delivery)
  el('preorder-link').hidden=!(testing||action.open)
  el('cart').disabled=false
  el('quick').disabled=!quote.island
  el('error').textContent=''
 }catch{
  el('preorder-link').hidden=true
  el('cart').disabled=el('quick').disabled=true
  el('error').textContent='This selection is unavailable. Please remove an extra or return to the kit.'
 }
}
function extra(id,label,src,expansion=false){
 const part=catalogue.get(id)
 if(!part||part.held||part.comingSoon)return
 const btn=document.createElement('button'),img=new Image(140,112)
 img.alt='';img.loading='lazy';img.src=src
 const caption=document.createElement('span')
 const name=document.createElement('strong')
 name.textContent=label
 caption.append(name)
 if(expansion){
   const hint=document.createElement('small')
   hint.textContent='Two trays and covers. Clips to a side-snap garden. Mats sold separately.'
   caption.append(hint)
 }
 const price=expansion?part.price:packPolicy.tiers[0].cents
 const action=document.createElement('span')
 action.className='add-note'
 btn.type='button'
 btn.className=expansion?'more-space':'crop-extra'
 btn.dataset.extra=id
 const accessibleName=expansion?'Rise expansion':part.variant+', three extra mats'
 btn.setAttribute('aria-label',accessibleName+', '+dollars(price))
 btn.title=accessibleName
 btn.append(img,caption,action)
 function refresh(){
  const on=!!items[id]
  btn.setAttribute('aria-pressed',String(on))
  action.textContent=(on?'✓ ':'+ ')+dollars(price)
 }
 btn.onclick=()=>{
   if(items[id])delete items[id]
   else items[id]=1
   refresh()
   show()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    action.animate([{transform:'scale(.94)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:250})
   }
 }
 resetExtras.push(()=>{delete items[id];refresh()})
 refresh()
 el(expansion?'expansion':'extra-crops').append(btn)
}
for(const [code,label] of [['ra','Radish'],['pa','Pak choi'],['am','Amaranth']]){
 const id=varieties[code],plant=crops.find(c=>c.name===catalogue.get(id)?.variant)
 if(plant)extra(id,label,'assets/virelis/varieties/greens/'+plant.slug+'.webp')
}
const rise=catalogue.get('expand-rise-duo')
if(rise.compatibleGardens.includes(kit.id))extra(rise.id,'Rise expansion',rise.image,true)
else el('expansion').hidden=true
el('plan').onchange=show
function route(focus=true){
 const legacy=!testing && !action.open && ['#preorder','#saved'].includes(location.hash)
 if(legacy)history.replaceState(history.state,'',action.open?'#pick':'#notify')
 const step=(testing||action.open)&&location.hash==='#preorder'?'plan':(saved&&location.hash==='#saved'?'saved':'kit')
 for(const id of ['kit','plan','saved'])el(id).hidden=step!==id
 document.title=step==='kit'?originalTitle:kit.name+(step==='plan'?(action.open?' pre-order':' pre-order preview'):' saved')+' | Mycelis'
 if(step==='plan'){
   signal('preorder_preview',tag)
   show()
 }
 if(step==='kit' && location.hash && location.hash!=='#kit'){
   const target=location.hash==='#notify' && action.open?'pick':location.hash.slice(1)
   if(legacy || focus || target==='notify')el(target)?.scrollIntoView({block:'center'})
   return
 }
 if(focus){
   window.scrollTo({top:0,behavior:'instant'})
   if(step!=='kit' || testing || action.open)el(step==='kit'?'preorder-link':step+'-name').focus({preventScroll:true})
 }
}
window.addEventListener('hashchange',()=>route())
window.addEventListener('pageshow',()=>route(false))
show()
route(false)
el('quick').onclick=()=>{
 const {order}=current()
 const dest=new URL('https://mycelis-virelis-private-store.growmycelis.workers.dev/store/modular-checkout.html')
 dest.hash=new URLSearchParams({cart:JSON.stringify(order),from:kit.id}).toString()
 signal('test_checkout_start',tag)
 location.assign(dest.href)
}
el('cart').onclick=()=>{
 if(el('cart').disabled)return
 el('cart').disabled=true
 try{
  const {order,quote}=current()
  change(c=>{
    for(const [id,n] of Object.entries(order.items))c.items[id]=(c.items[id]||0)+n
    if(order.skipSprayers)c.skipSprayers=(c.skipSprayers||0)+1
    c.rural=order.rural
    if(order.island)c.island=order.island
  })
  saved=true
  el('saved-delivery').textContent=deliveryNote(quoteStore(cart()))
  const extras=quote.lines.slice(1).map(l=>l.name.replace('Microgreen seed mats · ','3 × '))
  el('saved-list').textContent=(extras.length?'Extras added · '+extras.join(' · '):kit.mats+' seed mats · '+kit.positions+' trays')+(order.skipSprayers?' · No sprayer':' · 1 sprayer')
  // A second kit starts with its curated contents only. Keep the delivery address type.
  for(const reset of resetExtras)reset()
  el('skip').checked=false
  el('extras').open=false
  history.replaceState(null,'','#saved')
  route()
 }catch(err){
  el('cart').disabled=false
  el('error').textContent=err.batch?err.message:'Couldn’t save the selection. Check your existing cart or enable browser storage.'
 }
}
