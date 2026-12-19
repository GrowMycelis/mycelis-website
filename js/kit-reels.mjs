import {gardenKits} from './garden-kits.mjs?v=direct1'
import {catalogue,quoteStore} from './store-quote.mjs?v=direct1'
import {cart,change} from './store-cart.mjs?v=direct1'
import {dollars} from './pack-pricing.mjs?v=starter29'
import {signal} from './discovery-events.mjs'

const kits=gardenKits.filter(k=>k.shopPage&&!catalogue.get(k.id).held)
const key='mycelis-saved-kits-v1', opener=document.querySelector('[data-watch-kits]')
const current=document.body.dataset.kit
const highlights={
 'half-landing':'Sow a few days apart for two harvests.',
 'corner-nook':'Turn a spare kitchen corner into a garden.',
 'lantern-district':'Can you spot the tiny hanging lanterns?'
}
const icons={
  heart:'<path d="M20.8 5.8a5.4 5.4 0 0 0-7.6 0L12 7l-1.2-1.2a5.4 5.4 0 1 0-7.6 7.6L12 22l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z"/>',
  share:'<path d="M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2"/>',
  up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',play:'<path fill="currentColor" stroke="none" d="M6 3v18l15-9z"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>'
}
const icon=n=>'<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">'+icons[n]+'</svg>'
const create=(name,cls,text)=>{
 const el=document.createElement(name);el.className=cls
 if(text)el.textContent=text
 return el
}
const modal=create('dialog','kit-film')
modal.setAttribute('aria-label','Explore Mycelis kits')
modal.innerHTML='<div class="kf-top"><button type="button" class="kf-all">All kits</button><button class="kf-saved">Saved</button><button aria-label="Close videos" class="kf-close">'+icon('close')+'</button></div><div class="kf-feed" tabindex="0" aria-label="Swipe up or use the arrow keys to switch kits"></div><div class="kf-status" role="status"></div>'
document.body.append(modal)
const find=s=>modal.querySelector(s)
const feed=find('.kf-feed'),savedTab=find('.kf-saved'),allTab=find('.kf-all')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let saved=new Set(),active,filter=false,timer,listen,firstOrder=kits
try{
 const list=JSON.parse(localStorage.getItem(key)||'[]')
 if(Array.isArray(list))saved=new Set(list.filter(id=>kits.some(k=>k.id===id)))
}catch{}
function message(text){
 clearTimeout(timer);find('.kf-status').textContent=text
 timer=setTimeout(()=>{find('.kf-status').textContent=''},2600)
}
function button(parent,action,caption,handler,style=''){
 const b=create('button','kf-button '+style);b.type='button'
 b.setAttribute('aria-label',caption);b.title=caption
 b.innerHTML=icon(action);b.onclick=handler;parent.append(b);return b
}
function updateTabs(){
 savedTab.textContent='Saved ('+saved.size+')'
 savedTab.setAttribute('aria-pressed',String(filter))
 allTab.setAttribute('aria-pressed',String(!filter))
}
function save(id,b){
 if(saved.has(id))saved.delete(id);else saved.add(id)
 let persisted=true
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{persisted=false}
 b.setAttribute('aria-pressed',String(saved.has(id)))
 updateTabs()
 message(saved.has(id)?(persisted?'Saved on this device':'Saved for this visit'):'Removed from saved kits')
 if(filter)render(saved.size>0)
}
async function share(k){
 const url='https://mycelis.co.nz/'+k.shopPage+'#watch'
 try{
   if(navigator.share)await navigator.share({title:k.name+' | Mycelis',url})
   else {await navigator.clipboard.writeText(url);message('Kit link copied')}
 }catch(e){if(e.name!=='AbortError')message('Open the kit and copy its address to share it.')}
}
function display(item,force=false){
 if(!modal.open||!item||item.parentNode!==feed||active===item&&!force)return
 active=item
 for(const other of feed.children){
   if(other!==item){
     if(other.contains(document.activeElement))feed.focus({preventScroll:true})
     other.querySelector('video').pause()
   }
   other.inert=other!==item
 }
 const clip=item.querySelector('video')
 if(!clip.src)clip.src=clip.dataset.src
 if(!motion.matches&&!navigator.connection?.saveData&&!document.hidden)clip.play().catch(()=>{})
 signal('kit_view',{kit:item.dataset.id})
}
function move(by){
 const target=by>0?active?.nextElementSibling:active?.previousElementSibling
 if(!target)return
 const go=()=>{
   if(modal.open&&target.parentNode===feed)feed.scrollTo({top:target.offsetTop,behavior:motion.matches?'instant':'smooth'})
 }
 // An in-progress swipe can absorb a key or tap just before the snap ends.
 if(Math.abs(active.offsetTop-feed.scrollTop)>.5){
   const finish=()=>{clearTimeout(fallback);feed.removeEventListener('scrollend',finish);go()}
   const fallback=setTimeout(finish,350)
   feed.addEventListener('scrollend',finish,{once:true})
 }else go()
}
function render(onlySaved){
 filter=onlySaved
 updateTabs()
 listen?.disconnect()
 for(const v of feed.querySelectorAll('video'))v.pause()
 feed.replaceChildren();active=null
 const list=firstOrder.filter(k=>!filter||saved.has(k.id))
 for(const [i,k] of list.entries()){
   const card=create('section','kf-slide')
   card.dataset.id=k.id
   const stage=create('div','kf-stage')
   const video=create('video','kf-clip')
   video.muted=true;video.loop=true;video.playsInline=true;video.preload='none'
   video.poster=k.image;video.dataset.src='assets/gardens/'+k.shopPage.replace('.html','.mp4')
   video.setAttribute('aria-label',k.name+' garden viewed from different angles')
   stage.append(video)
   const progress=create('div','kf-progress')
   const fill=create('i','');progress.append(fill);stage.append(progress)
   const toggle=()=>{if(video.paused)video.play().catch(()=>message('Video unavailable. The kit details are below.'));else video.pause()}
   const play=button(stage,'play','Play video',toggle,'kf-toggle')
   video.onclick=toggle
   function playback(){
     play.innerHTML=icon(video.paused?'play':'pause')
     play.title=video.paused?'Play video':'Pause video';play.setAttribute('aria-label',play.title)
   }
   video.onplay=video.onpause=playback
   video.ontimeupdate=()=>{fill.style.transform='scaleX('+(video.currentTime/video.duration||0)+')'}
   const actions=create('div','kf-social');stage.append(actions)
   const love=button(actions,'heart','Save '+k.name,()=>save(k.id,love),'kf-heart')
   love.setAttribute('aria-pressed',String(saved.has(k.id)))
   button(actions,'share','Share '+k.name,()=>share(k))
   const skip=current===k.id&&document.getElementById('skip').checked
   let rural=false
   try{rural=!!cart().rural}catch{}
   if(current)rural=document.getElementById('rural').checked
   const quote=quoteStore({items:{[k.id]:1},rural,skipSprayers:Number(skip)})
   const info=create('div','kf-info')
   info.append(create('small','kf-count','KIT RENDER   /   '+(i+1)+' OF '+list.length))
   const row=create('div','kf-title')
   row.append(create('h2','',k.name),create('strong','',dollars(quote.subtotal)))
   info.append(row,create('p','kf-highlight',highlights[k.id]),create('p','kf-facts',k.positions+' trays · '+k.mats+' seed mats · '+(skip?'no sprayer':'1 sprayer')))
   const foot=create('div','kf-actions')
   const open=create('a','kf-main','View kit →');open.href=k.shopPage
   if(current===k.id)open.onclick=e=>{e.preventDefault();modal.close();document.getElementById('pick')?.scrollIntoView({block:'center'})}
   const add=create('button','kf-add','Add to cart')
   try{if(cart().items[k.id]){add.dataset.added='yes';add.textContent='View cart →'}}catch{}
   add.onclick=()=>{
     if(add.dataset.added){modal.close();location.assign('storefront.html#cart');return}
     try{
       change(c=>{
         c.items[k.id]=(c.items[k.id]||0)+1
         if(skip)c.skipSprayers=(c.skipSprayers||0)+1
         if(current)c.rural=rural
       })
       add.dataset.added='yes';add.textContent='View cart →'
       const order=cart()
       message(k.name+' added · '+order.items[k.id]+' in cart')
     }catch{message('Your cart is unavailable. Check browser storage.')}
   }
   foot.append(open,add)
   info.append(foot,create('p','kf-terms',dollars(quote.subtotal+quote.delivery)+' with '+(rural?'rural':'standard')+' NZ delivery · Preview only'))
   const nav=create('div','kf-nav')
   button(nav,'up','Previous kit',()=>move(-1)).disabled=i===0
   nav.append(create('span','',list.length===1?'Saved kit':i===list.length-1?'Swipe down for more':'Swipe up for more'))
   button(nav,'down','Next kit',()=>move(1)).disabled=i===list.length-1
   info.append(nav);card.append(stage,info);feed.append(card)
 }
 feed.scrollTop=0
 listen=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&e.intersectionRatio>.6)display(e.target)
 },{root:feed,threshold:.6})
 for(const item of feed.children)listen.observe(item)
 display(feed.firstElementChild)
}
savedTab.onclick=()=>saved.size?render(true):message('Tap a heart to save a kit here.')
allTab.onclick=()=>render(false)
find('.kf-close').onclick=()=>modal.close()
modal.addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(e.key==='ArrowUp'?-1:1)}
})
modal.onclose=()=>{
 listen?.disconnect();for(const v of feed.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}
 feed.replaceChildren();active=null;find('.kf-status').textContent=''
 document.documentElement.classList.remove('kf-open')
}
motion.addEventListener('change',()=>{if(motion.matches)active?.querySelector('video')?.pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.querySelector('video')?.pause()})
opener.innerHTML=icon('play')+opener.textContent
opener.hidden=false
opener.onclick=()=>{
 const idx=Math.max(0,kits.findIndex(k=>k.id===current))
 firstOrder=[...kits.slice(idx),...kits.slice(0,idx)]
 document.documentElement.classList.add('kf-open')
 modal.showModal();render(false);find('.kf-close').focus({preventScroll:true})
}

// Leave ordinary campaign links on the product. A watch link opens the matching film.
if(location.hash==='#watch'){
 history.replaceState(history.state,'',location.pathname+location.search)
 opener.click()
}
