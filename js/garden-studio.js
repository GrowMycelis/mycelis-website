import {kitRenderer} from './kit-mesh.js?v=fit223'
import {orbit} from './garden-orbit.js?v=scroll1'

const root=document.querySelector('[data-mini-studio],[data-field-studio]')||document.querySelector('#builder')
const mini=root.hasAttribute('data-mini-studio')
const get=s=>root.querySelector(s)
const render=kitRenderer(draw)
const storage='garden-snap-219'
const kits=[
 ['Starter','starter','Starter','Low Step','Harvest Station'],
 ['Corner Nook','corner-nook','Corner Nook','Window Seat','Front Porch'],
 ['Sakura Steps','sakura-steps','Moonrise','Blossom Tower','Garden Path'],
 ['Lantern District','lantern-district','Pagoda','Festival Court','Lantern Lane'],
 ['Waterway','waterway','Waterway','Mill Court','Double Wharf'],
 ['The Citadel','citadel','The Citadel','Crownwall','High Keep'],
 ['Alderwick Village','alderwick-village','Alderwick Village','Alderwick Promenade','Lantern Court']
]
let state={kit:0,layout:0,pack:0,show:'plants',seeds:{},angle:0,tilt:0,tab:'free'}
const types={broccoli:'Broccoli for Micros',kohlrabi:'Purple Kohlrabi',cress:'Moss Curled Cress',radish:'Radish Rambo',empty:'Empty tray',Cover:'Covered tray'}
function restore(){
 try{
  const v=JSON.parse(sessionStorage.getItem(storage))
  if(v&&kits[v.kit]&&[0,1,2].includes(v.layout)&&[0,1,2].includes(v.pack)&&Number.isFinite(v.angle)&&Number.isFinite(v.tilt)&&v.seeds&&typeof v.seeds==='object')state=v
 }catch{}
}
restore()
const save=()=>{try{sessionStorage.setItem(storage,JSON.stringify(state))}catch{}}
root.innerHTML=`${mini||root.hasAttribute('data-field-studio')?'':'<header class="bench-heading"><p class="bench-label">Mycelis · Modular Microgreens</p><h1 id="builder-title">Design your <em>garden.</em></h1></header>'}
<div class="studio-switch">
<div class="studio-tabs" role="group" aria-label="Garden designer">
<button data-classic-tab>Free build</button><button data-plans>Garden kits</button>
</div>
<div data-classic><div class="classic-panel playground" hidden>
<div class="classic-actions">
<button data-tool="build">＋ Add tray</button>
<button data-tool="remove">− Remove</button>
${mini?'':'<button data-tool="carry">Lift tray</button><button data-tool="plant">Plant</button><label data-crop-label>Seed mat <select data-crop></select></label>'}
<button data-turn>Reset view</button><button data-undo>↶ Undo</button>
</div>
<div class="play-world" role="group" aria-label="Garden and tray positions"><canvas aria-hidden="true"></canvas><div class="play-targets"></div><output class="snap-note" hidden data-snap></output></div>
<div class="classic-info"><span data-hint></span><span><strong data-inventory></strong><span data-structure></span></span></div>
<span class="play-label" hidden></span><span data-bench-status class="visually-hidden" role="status"></span>
</div>
${mini?'':'<details class="snap-parts"><summary>Parts in your build</summary><p>Start with a universal base. Slide wings onto the sides and extend each arm straight out. Adjacent wings share a corner socket. Each shelf needs two rails and a free groove on each post.</p><ul data-hardware></ul></details>'}
</div>
<section class="studio snap-kits" hidden aria-label="Explore garden kits">
<div class="snap-choices">
<label>Garden<select data-kit></select></label><label>Layout<select data-layout></select></label>
<label>Try an expansion<select data-pack><option>None</option><option>Rise · +2 trays</option><option>Canopy · +6 trays</option></select></label>
</div>
<div class="studio-scene"><div class="studio-row" tabindex="0" role="group" aria-label="Drag to rotate or use W A S D. Home resets the view."><div class="snap-layer"></div><div class="snap-points"></div></div></div>
<div class="snap-tools">
<label>View<select data-display><option value="plants">Garden</option><option value="frame">Frame</option><option value="base">Base joins</option></select></label>
<label>Plant a tray<select data-grow><option value="">View only</option></select></label>
<button data-home>Reset view</button><button data-revert>↶ Undo</button>
</div>
<div class="snap-caption" role="status"></div>
</section>
<details class="snap-parts" data-list hidden><summary>Parts in this layout</summary><p></p><ul></ul></details>
</div>
${mini?'':'<div class="studio-foot"><small>3D previews · Physical fit and stability still need testing.</small><a href="builds.html">Build guides →</a></div>'}`
const classic=get('[data-classic]'),panel=get('.snap-kits'),stage=get('.studio-row')
const kit=get('[data-kit]'),layout=get('[data-layout]'),pack=get('[data-pack]'),display=get('[data-display]'),grow=get('[data-grow]')
let library,promise,started=false,history=[],objects=[],box=[],plants=[]
const camera=orbit(stage,state.angle,state.tilt,draw,(angle,tilt)=>{state.angle=angle;state.tilt=tilt;save()},()=>true)
kits.forEach(([name])=>kit.add(new Option(name)))
for(const [id,name] of Object.entries(types))grow.add(new Option(name,id))
grow.onchange=prepare
function options(){
 kit.selectedIndex=state.kit
 layout.replaceChildren(...kits[state.kit].slice(2).map(t=>new Option(t)))
 layout.selectedIndex=state.layout;pack.selectedIndex=state.pack;display.value=state.show
}
function change(next){
 history.push(state);if(history.length>40)history.shift()
 state={...state,...next};options();save();prepare()
}
kit.onchange=()=>change({kit:kit.selectedIndex,layout:0})
layout.onchange=()=>change({layout:layout.selectedIndex})
pack.onchange=()=>change({pack:pack.selectedIndex})
display.onchange=()=>change({show:display.value})
get('[data-revert]').onclick=()=>{
 if(!history.length)return
 state={...history.pop(),angle:camera.position,tilt:camera.tilt,tab:'kit'}
 options();save();prepare()
}
get('[data-home]').onclick=camera.home
function prepare(){
 if(!library||panel.hidden)return
 const {scenes,moves,parts,bounds}=library
 const ids=Object.keys(scenes),slug=ids[ids.indexOf(kits[state.kit][1])+state.layout]
 const fit=state.pack?moves[slug][state.pack-1]:null
 const rows=scenes[slug].filter((_,i)=>!fit?.omit.includes(i)).concat(fit?.extra||[])
 const counts=new Map()
 plants=[];objects=[];box=[]
 const points=get('.snap-points')
 points.replaceChildren()
 const isBase=state.show==='base'
 grow.disabled=state.show!=='plants'
 for(const [k,basis,[x,y,z]]of rows){
  counts.set(parts[k],(counts.get(parts[k])||0)+1)
  const obj={k,x,y:-y,z,basis}
  if(isBase&&(!['Universal','Extension','GardenTerrace'].includes(k)||z>0))continue
  if(k==='Tray'&&state.show==='frame')continue
  objects.push(obj)
  const b=bounds[k]
  for(let j=0;j<8;j++){
   const u=b[j&1?3:0],v=b[j&2?4:1],w=b[j&4?5:2]
   box.push([x+u*basis[0]+v*basis[3]+w*basis[6],-y-u*basis[1]-v*basis[4]-w*basis[7],z+u*basis[2]+v*basis[5]+w*basis[8]])
  }
  if(k!=='Tray')continue
  const i=plants.length,key=slug+'-'+i,saved=state.seeds[key]
  const crop=Object.hasOwn(types,saved)?saved:['broccoli','kohlrabi','cress','radish'][i%4]
  if(crop!=='empty'){
   if(crop!=='Cover')objects.push({...obj,k:'mat',z:z+9})
   objects.push({...obj,k:crop})
  }
  box.push([x,-y,z+64])
  const btt=document.createElement('button')
  btt.textContent='+';btt.title='Tray '+(i+1)+' · '+types[crop];btt.setAttribute('aria-label','Tray '+(i+1)+' · '+types[crop]+'. Change planting')
  btt.onclick=e=>{
   if(!grow.value)return
   change({seeds:{...state.seeds,[key]:grow.value}})
   get('.snap-caption').textContent='Tray '+(i+1)+' · '+types[grow.value]+'. Choose View only to hide the markers.'; if(!e.detail)plants[i]?.btt.focus({preventScroll:true})
  }
  points.append(btt);plants.push({btt,x,y:-y,z:z+24})
 }
 const trays=counts.get(parts.Tray)
 counts.set(parts.Cover,trays)
 const info={full:'Remove the end trim and insert the two new posts.',swap:'Replace the two short posts with 80 mm end posts from the pack.',share:'The first shelf clips into free grooves on the two existing posts.',terrace:'One extra wing leaves space between the terrace and the first shelf.'}
 get('.snap-caption').textContent=trays+' trays · '+(fit?info[fit.mode]+(fit.mode==='terrace'?'':' Keep the extra wing as a spare.'):isBase?slug.includes('alderwick')||slug==='lantern-court'?'Terraces keep their straight edge free for a wing.':'Wings slide sideways onto the sockets. Separate bases stay apart.':state.show==='frame'?'Trays lifted out. Drag to inspect the frame.':grow.value?'Tap + to change a crop. Drag to rotate.':'Drag to rotate. Choose a crop to edit a tray.')
 get('[data-list] p').textContent=fit?'Assembled preview including the expansion. The list counts each shared piece once.':'Parts for the garden frame, trays and covers. Seed mats and sprayer excluded.'
 get('[data-list] ul').replaceChildren(...[...counts].map(([n,c])=>{const li=document.createElement('li');li.textContent=c+' × '+n;return li}))
 get('[data-revert]').disabled=!history.length
 draw()
}
function draw(){
 if(panel.hidden||!box.length)return
 const w=stage.clientWidth,h=stage.clientHeight
 if(!w||!h)return
 const yaw=camera.position*Math.PI/2+.36,pitch=(state.show==='base'?1.1:.43)+camera.tilt
 const c=Math.cos(yaw),s=Math.sin(yaw),depth=Math.sin(pitch),lift=Math.cos(pitch)
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
 for(const [x,y,z] of box){
  const u=c*x-s*y,v=(s*x+c*y)*depth-z*lift
  l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v)
 }
 const px=Math.min((w-32)/(r-l),(h-38)/(b-t),4),mid=(l+r)/2,offset=-(b+t)*px/2
 const ready=render(get('.snap-layer'),1,objects,{w,h,c,s,depth,lift,pitch:1,px,cx:c*mid,cy:-s*mid,offset})
 for(const {btt,x,y,z} of plants){
  const d=(s*x+c*y)
  btt.hidden=!ready||camera.active||!grow.value
  btt.style.left=w/2+(x*c-y*s-mid)*px+'px'
  btt.style.top=h/2+offset+(d*depth-z*lift)*px+'px'
  btt.style.zIndex=String(1200+Math.round(d*lift+z*depth))
 }
}
new ResizeObserver(draw).observe(stage)
async function view(free){
 classic.hidden=!free;panel.hidden=get('[data-list]').hidden=free
 get('[data-classic-tab]').setAttribute('aria-pressed',String(free))
 get('[data-plans]').setAttribute('aria-pressed',String(!free))
 state={...state,tab:free?'free':'kit'};save()
 try{
  if(free){
   if(!started){await import('./bench-builder.js?v=fit223');started=true}
   else classic.dispatchEvent(new Event('studio-refresh'))
  }else{
   options()
   if(!library){
    get('.snap-layer').textContent='Loading garden…'
    promise??=fetch(new URL('../assets/garden-studio/snap-layouts.json?v=fit223',import.meta.url)).then(r=>r.json())
    library=await promise
   }
   prepare()
  }
 }catch(e){
  console.error(e);promise=null
  const msg='Couldn’t load this garden. Check your connection and try again.'
  if(!free)get('.snap-layer').textContent=msg
  else classic.prepend(msg)
 }
}
get('[data-classic-tab]').onclick=()=>view(true)
get('[data-plans]').onclick=()=>view(false)
view(state.tab!=='kit')
window.addEventListener('pageshow',e=>{if(e.persisted){restore();history=[];camera.reset(state.angle,state.tilt);view(state.tab!=='kit')}})
