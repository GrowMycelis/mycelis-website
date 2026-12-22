import {kitAction} from './kit-opening.mjs?v=batch1'
import {stories} from './garden-stories.mjs?v=garden147'
import {loadVideo} from './video-quality.mjs?v=garden147'
import {gardenKits} from './garden-kits.mjs?v=garden147'
import {catalogue,quoteStore} from './store-quote.mjs?v=accessory1'
import {dollars} from './pack-pricing.mjs?v=starter29'
import {signal} from './discovery-events.mjs'

const kits=gardenKits.filter(k=>stories[k.id] && (catalogue.get(k.id)?.comingSoon || (k.shopPage&&!catalogue.get(k.id)?.held)))
const productLink=k=>k.shopPage||'storefront.html?product='+encodeURIComponent(k.id)+'#product'
const watchLink=k=>productLink(k).split('#')[0]+'#watch'
const key='mycelis-saved-kits-v1', opener=document.querySelector('[data-watch-kits]')
const current=document.body.dataset.kit||new URLSearchParams(location.search).get('product')
const firstKit=opener.dataset.startKit||current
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
 const url='https://mycelis.co.nz/'+watchLink(k)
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
 if(!clip.src)loadVideo(clip,clip.dataset.src,Math.min(clip.clientWidth,clip.clientHeight),true)
 if(!motion.matches&&!navigator.connection?.saveData&&!document.hidden)clip.play().catch(()=>{})
 signal('kit_view',{kit:item.dataset.id})
}
function move(by){
 cancelCue()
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
 cancelCue()
 filter=onlySaved
 updateTabs()
 listen?.disconnect()
 for(const v of feed.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}
 feed.replaceChildren();active=null
 const list=firstOrder.filter(k=>!filter||saved.has(k.id))
 for(const [i,k] of list.entries()){
   const card=create('section','kf-slide')
   card.dataset.id=k.id
   const stage=create('div','kf-stage')
   const video=create('video','kf-clip')
   video.muted=true;video.loop=true;video.playsInline=true;video.preload='none'
   const story=stories[k.id]
   video.dataset.src='gardens/'+story.slug
   video.poster='assets/'+video.dataset.src+'-cover.webp?v='+(story.slug==='lantern-district'?'lantern144':/watermill|citadel|alderwick/.test(story.slug)?'147':'sharp1')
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
   const preview=!!catalogue.get(k.id).comingSoon
   const quote=preview?null:quoteStore({items:{[k.id]:1}})
   const info=create('div','kf-info')
   info.append(create('small','kf-count',(preview?'DESIGN PREVIEW':'KIT RENDER')+'   /   '+(i+1)+' OF '+list.length))
   const row=create('div','kf-title')
   row.append(create('h2','',k.name))
   if(!preview)row.append(create('strong','',dollars(quote.subtotal)))
   const highlight=create('p','kf-highlight',story.hook)
   video.addEventListener('timeupdate',()=>{
     const message=video.currentTime>=3.9&&!motion.matches?story.close:story.hook
     if(highlight.textContent!==message)highlight.textContent=message
   })
   info.append(row,highlight,create('p','kf-facts',k.positions+' trays · '+k.mats+' seed mats'+(preview?'':' · 1 sprayer')))
   const foot=create('div','kf-actions')
   const open=create('a','kf-main',preview?'View design':'View kit')
   open.href=productLink(k)
   const action=preview?null:kitAction(k)
   const start=create('a','kf-add',preview?'Get release updates →':action.label)
   start.href=preview?'index.html#waitlist':action.href
   if(current===k.id){
     open.onclick=e=>{e.preventDefault();modal.close()
       if(!document.getElementById('pick'))location.hash='product'
       else document.getElementById('pick').scrollIntoView({block:'center'})
     }
     if(!preview&&!action.open&&document.getElementById('pick'))start.onclick=e=>{
       e.preventDefault();modal.close();location.hash='notify'
       document.getElementById('notify').scrollIntoView({block:'center'})
     }
   }
   foot.append(open,start)
   const terms=preview?'Coming soon · Not available to order':dollars(quote.subtotal+quote.delivery)+' with standard NZ delivery · '+action.note
   info.append(foot,create('p','kf-terms',terms))
   const nav=create('div','kf-nav')
   button(nav,'up','Previous kit',()=>move(-1)).disabled=i===0
   nav.append(create('span','',list.length===1?'Saved kit':i===list.length-1?'Previous kit':'Next kit'))
   button(nav,'down','Next kit',()=>move(1)).disabled=i===list.length-1
   if(list.length>1)info.append(nav)
   card.append(stage,info);feed.append(card)
 }
 feed.scrollTop=0
 listen=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&e.intersectionRatio>.6)display(e.target)
 },{root:feed,threshold:.6})
 for(const item of feed.children)listen.observe(item)
 display(feed.firstElementChild)
}
// Move the two cards visually, keeping the real scroll position free for touch and wheel input.
let cue,teaser,prompted=false,animations=[],hideCue
function cancelCue(){
 clearTimeout(hideCue)
 for(const a of animations)a.cancel()
 animations=[]
 cue?.remove()
 teaser?.remove()
 cue=teaser=null
}
function showCue(){
 if(prompted||feed.children.length<2||feed.scrollTop>0)return
 prompted=true
 const [first,second]=feed.children
 const next=firstOrder[1]
 cue=create('div','kf-cue')
 cue.setAttribute('aria-hidden','true')
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 cue.innerHTML=icon('up')+'<span>'+(touch?'Swipe up for more':'Scroll for more')+'</span>'
 first.querySelector('.kf-stage').append(cue)
 hideCue=setTimeout(cancelCue,3600)
 if(motion.matches||typeof first.animate!=='function')return
 teaser=create('div','kf-peek')
 teaser.setAttribute('aria-hidden','true')
 const preview=new Image(62,48)
 preview.src=next.image;preview.alt=''
 teaser.append(preview,create('span','','Up next · '+next.name))
 second.querySelector('.kf-stage').append(teaser)
 const timing={duration:1350,delay:1100,easing:'linear'}
 const distance=Math.min(82,Math.round(feed.clientHeight*.13))
 for(const slide of [first,second]){
   animations.push(slide.animate([
     {transform:'translateY(0)',easing:'cubic-bezier(.22,.7,.35,1)'},
     {transform:'translateY(-'+distance+'px)',offset:.43},
     {transform:'translateY(-'+distance+'px)',offset:.61,easing:'cubic-bezier(.46,0,.18,1)'},
     {transform:'translateY(0)'}
   ],timing))
 }
}
for(const type of ['touchstart','pointerdown','keydown','wheel'])modal.addEventListener(type,e=>{
 // Keep an action under the finger until its click lands, even during the hint.
 if((e.type==='touchstart'||e.type==='pointerdown')&&e.target.closest('button,a')){
   for(const a of animations)a.pause()
 }else cancelCue()
},{capture:true,passive:true})
modal.addEventListener('click',cancelCue,true)
feed.addEventListener('scroll',()=>{if(feed.scrollTop>0)cancelCue()},{passive:true})
savedTab.onclick=()=>saved.size?render(true):message('Tap a heart to save a kit here.')
allTab.onclick=()=>render(false)
find('.kf-close').onclick=()=>modal.close()
modal.addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(e.key==='ArrowUp'?-1:1)}
})
modal.onclose=()=>{
 cancelCue()
 listen?.disconnect();for(const v of feed.querySelectorAll('video')){v.pause();v.removeAttribute('src');v.load()}
 feed.replaceChildren();active=null;find('.kf-status').textContent=''
 document.documentElement.classList.remove('kf-open')
}
motion.addEventListener('change',()=>{cancelCue();if(motion.matches)active?.querySelector('video')?.pause()})
let resumeClip
document.addEventListener('visibilitychange',()=>{
 const clip=active?.querySelector('video')
 if(document.hidden){
   cancelCue()
   resumeClip=clip&&!clip.paused?clip:null
   clip?.pause()
 }else if(clip&&clip===resumeClip&&modal.open&&!motion.matches){
   resumeClip=null
   clip.play().catch(()=>{})
 }
})
const isGallery = !opener.closest('.photo')
const disc=create('span','kf-play-disc')
disc.innerHTML=icon('play')
const watchLabel=create('span','kf-invite-title','Watch kits')
const duration=create('span','kf-invite-time',isGallery ? kits.length+' gardens · 7–10 sec' : '7 sec')
opener.replaceChildren(disc)
if(isGallery){
  opener.classList.add('kf-invite')
  const copy=create('span','kf-invite-copy'),stills=create('span','kf-stills')
  copy.append(watchLabel,duration)
  for(const slug of ['starter','watermill','lantern-district']){
    const thumb=create('img','')
    thumb.src='assets/gardens/watch-'+slug+'.webp?v='+(slug==='lantern-district'?'lantern144':slug==='watermill'?'147':'sharp1')
    thumb.alt='';thumb.width=thumb.height=112;thumb.decoding='async';thumb.fetchPriority='low'
    stills.append(thumb)
  }
  opener.append(copy,stills)
}else{
  opener.append(watchLabel,duration)
  const name=kits.find(k=>k.id===current)?.name
  if(name)opener.setAttribute('aria-label','Watch kits, starting with '+name+' · 7–10 seconds each')
}
opener.hidden=false
opener.onclick=()=>openFeed(firstKit)
document.addEventListener('watch-garden',event=>openFeed(event.detail))
function openFeed(id){
 const idx=Math.max(0,kits.findIndex(k=>k.id===id))
 firstOrder=opener.dataset.startKit && id===firstKit ? [kits[idx],...kits.filter(k=>k!==kits[idx])] : [...kits.slice(idx),...kits.slice(0,idx)]
 document.documentElement.classList.add('kf-open')
 modal.showModal();render(false);find('.kf-close').focus({preventScroll:true});showCue()
}


// One short, silent establishing shot. Keep the still until a frame is ready.
// A watch link or an order deep link never needs a second video download.
const hero=document.querySelector('.photo #hero, .feature-shot #hero')
const landing=kits.find(k=>k.id===firstKit)
if(hero && landing?.shopPage && !location.hash && !motion.matches && !navigator.connection?.saveData &&
   !['2g','slow-2g'].includes(navigator.connection?.effectiveType) && !(navigator.connection?.downlink<.85)){
 const clip=create('video','garden-intro')
 clip.muted=clip.defaultMuted=clip.playsInline=true
 clip.setAttribute('aria-hidden','true')
 clip.preload='none'
 hero.after(clip)
 let inView=false,delay
 const watch=new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting && entry.intersectionRatio>=.35
   update()
 },{threshold:[0,.35]})
 const cover=new MutationObserver(update)
 function update(){
   clearTimeout(delay)
   if(motion.matches || modal.open || document.hidden || !inView || location.hash || document.documentElement.classList.contains('kf-open')){
     clip.pause()
     return
   }
   delay=setTimeout(()=>{
     if(!clip.src)loadVideo(clip,'gardens/'+landing.shopPage.replace('.html','-intro'),hero.clientWidth)
     clip.play().catch(e=>{if(e.name!=='AbortError')stop()})
   },clip.src?0:650)
 }
 function stop(){
   watch.disconnect()
   cover.disconnect()
   document.removeEventListener('visibilitychange',update)
   window.removeEventListener('hashchange',update)
   motion.removeEventListener('change',update)
   clearTimeout(delay)
   if(!clip.ended)clip.remove()
 }
 clip.onplaying=()=>{clip.classList.add('ready')}
 clip.onended=clip.onerror=stop
 watch.observe(hero)
 cover.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',update)
 window.addEventListener('hashchange',update)
 motion.addEventListener('change',update)
}

// Leave ordinary campaign links on the product. A watch link opens the matching film.
if(location.hash==='#watch'){
 history.replaceState(history.state,'',location.pathname+location.search+(current&&!hero?'#product':''))
 if(current&&!hero)window.dispatchEvent(new Event('hashchange'))
 opener.click()
}
