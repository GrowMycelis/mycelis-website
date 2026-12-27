import {loadVideo,parkVideo,posterFor} from './video-quality.mjs?v=flight27'

export const layouts = {
  starter:['Starter','Low Step','Harvest Station'],
  'corner-nook':['Corner Nook','Window Seat','Front Porch'],
  'sakura-steps':['Moonrise','Blossom Tower','Garden Path'],
  'lantern-district':['Pagoda','Festival Court','Lantern Lane'],
  watermill:['Waterway','Mill Court','Double Wharf'],
  citadel:['The Citadel','Crownwall','High Keep'],
  'alderwick-village':['Alderwick Village','Alderwick Promenade','Lantern Court']
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const automatic=()=>!reduced.matches && !navigator.connection?.saveData
// Frame numbers in the 30 fps edits. Detail shots belong to the same kit.
const shots = {
  'starter':{"seconds":8,"jump":[2,62,146],"change":[47,129,209],"detail":[]},
  'corner-nook':{"seconds":9,"jump":[2,69,160],"change":[52,143,233],"detail":[]},
  'sakura-steps':{"seconds":12,"jump":[1,121,241],"change":[95,215,335],"detail":[]},
  'lantern-district':{"seconds":12,"jump":[1,121,241],"change":[95,215,335],"detail":[]},
  'watermill':{"seconds":13,"jump":[2,182,277],"change":[161,256,352],"detail":[[37,105,"The waterwheel"]]},
  'citadel':{"seconds":16,"jump":[2,273,369],"change":[250,346,442],"detail":[[39,191,"Drawbridge & gate"]]},
  'alderwick-village':{"seconds":17,"jump":[2,214,344],"change":[188,318,448],"detail":[[54,122,"The blooming spire"]]}
}
export const seconds=slug=>shots[slug].seconds
const el=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls})
export function caption(stage,film,slug,buttons){
  const list=layouts[slug],label=el('span','layout-caption')
  label.setAttribute('aria-hidden','true')
  if(slug==='sakura-steps'&&!reduced.matches)label.style.transition='opacity 140ms ease'
  const number=el('span','layout-count'),title=el('span','layout-name')
  label.append(number,title)
  stage.append(label)
  const show=()=>{
    const frame=Math.round(film.currentTime*30)
    if(slug==='sakura-steps'){
      const inFlight=frame%120>=71 && frame%120<=113
      const opacity=inFlight?'0':'1'
      if(label.style.opacity!==opacity)label.style.opacity=opacity
    }
    const {change,detail}=shots[slug]
    const n=change.filter(f=>frame>=f).length%list.length
    const feature=detail.find(([start,end])=>frame>=start && frame<end)
    const name=feature?.[2]??list[n]
    if(title.textContent===name && label.dataset.layout===String(n))return
    // The tower fills the upper left corner of a landscape player.
    if(slug==='sakura-steps' && stage.classList.contains('layout-film')){
      label.style.left=n===1?'auto':''
      label.style.right=n===1?'62px':''
    }
    label.dataset.layout=String(n)
    number.textContent=feature?'Detail':(n+1)+' / '+list.length
    title.textContent=name
    buttons?.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  }
  for(const event of ['timeupdate','seeked','loadedmetadata'])film.addEventListener(event,show)
  // Update the label during a transition even when timeupdate fires only a few times a second.
  if(film.requestVideoFrameCallback){
    let token
    const tick=()=>{
      token=undefined
      show()
      if(!film.paused && film.isConnected)token=film.requestVideoFrameCallback(tick)
    }
    film.addEventListener('playing',()=>{if(token===undefined)tick()})
  }
  show()
}
export function showFilm(box,slug,select=false){
  if(!layouts[slug] || !box || box.dataset.film)return
  box.dataset.film=slug
  box.classList.add('layout-film')
  const video=box.querySelector('video')||el('video','')
  video.className='layout-movie'
  video.muted=video.defaultMuted=video.playsInline=video.loop=true
  video.preload='none'
  video.setAttribute('aria-label',layouts[slug].join(', ')+', then back to '+layouts[slug][0])
  if(!video.parentNode)box.append(video)
  video.removeAttribute('poster')
  video.removeAttribute('aria-hidden')
  const play=box.querySelector('[data-lantern-play]')||el('button','')
  if(!play.parentNode)box.append(play)
  play.hidden=false
  play.type='button'
  play.className='layout-switch'
  const name=layouts[slug][0]
  const status=()=>{
    const action=video.paused?'Play':'Pause'
    play.title=action+' '+name+' layouts'
    play.setAttribute('aria-label',play.title)
    play.dataset.action=action
    play.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(video.paused?'M6 3.5L21 12 6 20.5Z':'M5.5 4h5v16h-5zM14 4h5v16h-5z')+'"/></svg>'
  }
  status()
  let near=false,manual=null,blocked=false
  function load(){
    if(!video.src)loadVideo(video,'layouts/'+slug,box.clientWidth)
  }
  function start(){
    load()
    video.play().catch(e=>{if(e.name!=='AbortError'){blocked=true;status()}})
  }
  function sync(){
    if(!near || location.hash==='#watch' || document.hidden || document.querySelector('dialog[open]') ||
       document.documentElement.classList.contains('kf-open') || blocked || !(manual??automatic())){
      if(!near || document.documentElement.classList.contains('kf-open'))parkVideo(video)
      else video.pause()
    }else if(video.paused)start()
  }
  const toggle=()=>{
    blocked=false
    manual=video.paused
    if(manual)start()
    else video.pause()
  }
  play.onclick=toggle
  if(!video.closest('a'))video.onclick=toggle
  video.addEventListener('play',status)
  video.addEventListener('pause',status)
  video.addEventListener('emptied',()=>box.classList.remove('film-ready'))
  video.addEventListener('loadeddata',()=>box.classList.add('film-ready'))
  video.addEventListener('error',()=>{box.classList.remove('film-ready');play.hidden=true})
  if(slug==='sakura-steps'){
    const label=box.closest('figure')?.querySelector('figcaption')
    const syncLabel=()=>{
      if(label)label.textContent=box.classList.contains('film-ready')?'3D animation':'Planted kit photo'
    }
    for(const event of ['loadeddata','emptied','error'])video.addEventListener(event,syncLabel)
    syncLabel()
  }
  const buttons=[]
  if(select){
    const nav=el('div','layout-chapters')
    nav.setAttribute('role','group')
    nav.setAttribute('aria-label','Jump to a layout in the film')
    for(const [index,title] of layouts[slug].entries()){
      const button=el('button','')
      button.type='button';button.textContent=title
      button.onclick=()=>{
        video.preload='auto'
        load()
        video.currentTime=shots[slug].jump[index]/30
        if(reduced.matches || navigator.connection?.saveData){manual=false;video.pause()}
      }
      buttons.push(button)
      nav.append(button)
    }
    box.after(nav)
  }
  caption(box,video,slug,buttons)
  new IntersectionObserver(([e])=>{
    near=e.isIntersecting && e.intersectionRatio>=.18
    sync()
  },{threshold:[0,.18]}).observe(box)
  const modal=new MutationObserver(sync)
  modal.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
  for(const d of document.querySelectorAll('dialog'))modal.observe(d,{attributes:true,attributeFilter:['open']})
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',()=>{manual=null;sync()})
  if(box.id==='alderwick')document.querySelector('[data-replay]')?.addEventListener('click',()=>{
    manual=true;blocked=false;load();video.currentTime=0;start()
  })
}
function stage(slug){
  const box=el('div','layout-frame')
  const poster=el('img','layout-still')
  poster.src=posterFor('layouts/'+slug)
  poster.loading='lazy'
  poster.alt=layouts[slug][0]+' in its original layout'
  box.append(poster)
  return box
}
export function productFilm(display,slug){
  const box=stage(slug)
  display.replaceWith(box)
  showFilm(box,slug)
}
function init(){
  showFilm(document.querySelector('.lantern-cinema'),'lantern-district')
  showFilm(document.querySelector('#alderwick.rebuild'),'alderwick-village')
  const hero=document.querySelector('.photo img#hero')
  if(hero){
    const slug=document.body.dataset.kit==='half-landing'?'starter':document.body.dataset.kit
    const frame=el('div','layout-frame')
    hero.before(frame);frame.append(hero)
    showFilm(frame,slug)
  }
  for(const kit of document.querySelectorAll('main section[data-slug]')){
    const slug=kit.dataset.slug
    if(!layouts[slug] || !kit.querySelector('.choices'))continue
    const frame=stage(slug)
    kit.querySelector('h2').after(frame)
    showFilm(frame,slug,true)
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init)
else init()
