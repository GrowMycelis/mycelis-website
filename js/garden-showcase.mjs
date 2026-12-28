import {gardenKits} from './garden-kits.mjs?v=wing218'
import {stories} from './garden-stories.mjs?v=sakura168'
import {showFilm,seconds} from './layout-films.mjs?v=flight27'
import {posterFor} from './video-quality.mjs?v=flight27'
import {kitAction,rememberKit,kitsSoldOut} from './kit-opening.mjs?v=direct181'
import {dollars} from './pack-pricing.mjs?v=starter29'

const order=['lantern-district','sakura-steps','half-landing','corner-nook']
const kits=order.map(id=>gardenKits.find(k=>k.id===id))
const first=document.querySelector('.lantern-feature')
const root=document.createElement('section')
root.className='garden-showcase'
root.setAttribute('aria-label','Featured gardens')
root.setAttribute('aria-roledescription','carousel')
root.innerHTML=`<div class="garden-slides"></div>
  <div class="garden-controls" role="group" aria-label="Garden slides">
    <button type="button" data-prev aria-label="Previous garden">←</button>
    <div class="garden-dots"></div>
    <button type="button" data-next aria-label="Next garden">→</button>
    <button type="button" data-rotate></button>
  </div>`
first.before(root)
const track=root.querySelector('.garden-slides')
const rotate=root.querySelector('[data-rotate]')
const slides=kits.map((kit,i)=>{
  const slide=i?first.cloneNode(true):first
  const slug=stories[kit.id].slug
  if(i){
    const title=slide.querySelector('h1')
    title.id='featured-'+slug
    title.textContent=kit.name
    slide.setAttribute('aria-labelledby',title.id)
    slide.querySelector('.feature-lead').textContent=stories[kit.id].body
    slide.querySelector('.feature-price').innerHTML='<strong>'+dollars(kit.price)+'</strong> · '+kit.positions+' trays · '+kit.mats+' seed mats'
    const action=kitAction(kit),link=slide.querySelector('[data-feature-action]')
    link.textContent=action.label
    link.href=action.href
    if(action.open||kitsSoldOut)slide.querySelector('[data-feature-status]').textContent=action.note
    else link.onclick=()=>rememberKit(kit.id)
    link.nextElementSibling.href=kit.shopPage
    const figure=slide.querySelector('figure')
    figure.removeAttribute('id')
    if(slug==='sakura-steps')figure.querySelector('figcaption').textContent='Planted kit photo'
    figure.querySelector('#lantern-scene')?.remove()
    const box=document.createElement('div')
    box.className='lantern-cinema'
    const picture=document.createElement('a')
    picture.href=kit.shopPage
    picture.setAttribute('aria-label','Explore '+kit.name)
    const image=new Image()
    image.alt=kit.imageCaption
    image.fetchPriority='low'
    image.src=posterFor('layouts/'+slug)
    picture.append(image,document.createElement('video'))
    box.append(picture)
    figure.querySelector('.lantern-cinema').replaceWith(box)
    const watch=figure.querySelector('[data-watch-kits]')
    watch.dataset.startKit=kit.id
    watch.onclick=()=>document.dispatchEvent(new CustomEvent('watch-garden',{detail:kit.id}))
    slide.inert=true
  }
  slide.dataset.garden=kit.id
  track.append(slide)
  showFilm(slide.querySelector('.lantern-cinema'),slug)
  return slide
})
const dots=kits.map((kit,i)=>{
  const dot=document.createElement('button')
  dot.type='button'
  dot.setAttribute('aria-label','Show '+kit.name)
  dot.onclick=()=>go(i,i>current?1:-1)
  root.querySelector('.garden-dots').append(dot)
  return dot
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let current=0,visible=false,timer,playing=!reduced.matches&&!navigator.connection?.saveData
let touching=false,hover=false
function schedule(){
  clearTimeout(timer)
  rotate.textContent=playing?'Ⅱ':'▶'
  rotate.setAttribute('aria-label',playing?'Pause garden carousel':'Play garden carousel')
  dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===current)))
  if(!playing||!visible||document.hidden||touching||hover||track.contains(document.activeElement)||
    document.querySelector('dialog[open]')||document.documentElement.classList.contains('kf-open'))return
  timer=setTimeout(()=>go(current+1,1),seconds(stories[kits[current].id].slug)*1000)
}
function go(index,direction){
  const next=(index+slides.length)%slides.length
  if(next===current)return
  const from=slides[current],to=slides[next]
  hover=false
  for(const s of slides)s.getAnimations().forEach(a=>a.cancel())
  from.inert=true
  to.inert=false
  current=next
  if(!reduced.matches){
    const opts={duration:650,easing:'cubic-bezier(.22,.68,.25,1)'}
    const pos=n=>({transform:'translateX('+n+'%)'})
    from.animate([pos(0),pos(-100*direction)],opts)
    to.animate([pos(100*direction),pos(0)],opts)
  }
  schedule()
}
root.querySelector('[data-prev]').onclick=()=>go(current-1,-1)
root.querySelector('[data-next]').onclick=()=>go(current+1,1)
rotate.onclick=()=>{playing=!playing;schedule()}
root.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  const d=e.key==='ArrowRight'?1:-1
  go(current+d,d)
  dots[current].focus({preventScroll:true})
})
let start,swiped=false
track.addEventListener('pointerdown',e=>{
  swiped=false
  if(e.pointerType==='mouse'||!e.isPrimary)return
  start=e;touching=true;schedule()
})
function release(e){
  if(start?.pointerId!==e.pointerId)return
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
  start=null;touching=false
  if(e.type==='pointerup'&&Math.abs(dx)>Math.max(40,Math.abs(dy)*1.4)){
    swiped=true
    const d=dx<0?1:-1
    go(current+d,d)
  }
  schedule()
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
track.addEventListener('click',e=>{
  if(swiped&&e.detail){e.preventDefault();e.stopPropagation();return}
  if(e.target.closest('.layout-switch')){playing=false;schedule()}
},true)
track.addEventListener('pointerover',e=>{
  const overControl=e.pointerType==='mouse'&&!!e.target.closest('button,.feature-actions a')
  if(overControl!==hover){hover=overControl;schedule()}
})
track.addEventListener('pointerleave',()=>{if(hover){hover=false;schedule()}})
track.addEventListener('focusin',schedule)
track.addEventListener('focusout',()=>queueMicrotask(schedule))
new IntersectionObserver(([e])=>{visible=e.intersectionRatio>=.25;schedule()},{threshold:[0,.25]}).observe(root)
new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',schedule)
reduced.addEventListener('change',()=>{playing=false;schedule()})
schedule()
