import {catalogue, quoteStore} from './store-quote.mjs?v=direct1'
import {cart,change} from './store-cart.mjs?v=direct1'
import {dollars} from './pack-pricing.mjs?v=starter29'
import {signal} from './discovery-events.mjs'
const el = id => document.getElementById(id)
const kit = catalogue.get(document.body.dataset.kit)
const controls = el('pick')
const tag = {kit:kit.id,page:'kit'}
if (new URLSearchParams(location.search).has('utm_source')) signal('campaign_landing', tag)
function current(){
  const sku = kit.id
  const order = {items:{[sku]:1},rural:el('rural').checked,skipSprayers:Number(el('skip').checked)}
  const quote = quoteStore(order)
  if(!kit.shopPage || kit.held || quote.held.length || !quote.subtotal || !kit.curated) throw Error('Unavailable')
  return {order,quote,sku}
}
function show(){
  try {
    const {quote} = current()
    el('total').textContent=dollars(quote.subtotal+quote.delivery)
    el('ship').textContent='Including '+dollars(quote.delivery)+(quote.rural?' rural':'')+' delivery'
    el('spray').textContent=quote.sprayers.included?'a 120 mL hand sprayer':'no sprayer with your selection'
    controls.hidden = false
    el('buy').hidden=false
    el('error').textContent=''
  }catch{
    el('buy').hidden=true
    el('error').textContent='This option is unavailable. Please compare kits or try again.'
  }
}
try {el('rural').checked=!!cart().rural} catch{}
controls.onchange=show
window.addEventListener('pageshow',show)
show()
// Direct checkout is for this kit only. Never merge unrelated saved items into a quick order.
el('quick').onclick=()=>{
  const {order} = current()
  const dest = new URL('https://mycelis-virelis-private-store.growmycelis.workers.dev/store/modular-checkout.html')
  dest.hash=new URLSearchParams({cart:JSON.stringify(order),from:kit.id}).toString()
  signal('test_checkout_start',tag)
  location.assign(dest.href)
}
el('cart').onclick=()=>{
  try{
    const {sku,order}=current()
    change(c=>{
      c.items[sku]=(c.items[sku]||0)+1
      if(order.skipSprayers)c.skipSprayers=(c.skipSprayers||0)+1
      c.rural=order.rural
    })
    location.assign('storefront.html#cart')
  }catch{el('error').textContent='Your cart could not be saved. Please allow browser storage or use the shop.'}
}
