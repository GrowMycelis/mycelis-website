import {orbit} from './garden-orbit.js?v=scroll1';
import { solve as assemble, unsupported as missing, size as side, height } from './tray-structure.js?v=studio6';
import { drawTray, finishes } from './bench-scene.js?v=drag1';
import {addGarden} from './store-cart.mjs';
import { sharedGarden } from './garden-store.mjs?v=15';
import { revision,crops } from './modular-catalog.mjs?v=15';

const embedded=document.querySelector('[data-classic]');
const builder=embedded || document.querySelector('#builder');
const levels=embedded?6:height;
const solve=g=>assemble(g,levels), unsupported=g=>missing(g,levels);
const find = selector => builder.querySelector(selector);
const intro = builder.dataset.builder === 'intro';
const randomItem = values => values[Math.floor(Math.random()*values.length)];
const randomTray = () => ({crop:randomItem(crops).slug,finish:randomItem(Object.keys(finishes))});


const key = (x,y,z) => [x,y,z].join(',');

const tile = (x,y,z,crop='broccoli',finish='chalk') => [key(x,y,z),{crop,finish}];
const presets = {
  starter:[tile(1,1,0),tile(2,1,0)],
  expanded:[tile(1,1,0),tile(2,1,0),tile(1,2,0,''),tile(2,2,0,'')],
  trays:[tile(1,1,0,''),tile(2,1,0,'')],
  playground:[tile(1,1,0,'broccoli'),tile(1,2,0,'radish-rambo','clay'),tile(2,1,1,'tasty-tendrils-pea','sage')]
};
const storage = embedded?'studio-classic-v1':'mycelis-baseplate-1';
const defaultSize=4;
let columns=intro?3:defaultSize, rows=intro?3:defaultSize;
const cropById = new Map(crops.map(c=>[c.slug,c]));
function readGarden() {
  try {
    const snapshot=JSON.parse(sessionStorage.getItem(storage)) || (embedded&&JSON.parse(sessionStorage.getItem('mycelis-baseplate-1')));
    const saved=snapshot?snapshot.trays:JSON.parse(sessionStorage.getItem('mycelis-playground-1'));
    const w=snapshot?snapshot.columns:defaultSize, h=snapshot?snapshot.rows:defaultSize;
    if([w,h].every(n=>Number.isInteger(n) && n>=1 && n<=side) && Array.isArray(saved) &&
      saved.length<=w*h*(2*levels-1) && saved.every(([pos,t])=>{
        if(!/^[0-4],[0-4],(?:[0-5]|[0-4]\.5)$/.test(pos))return false;
        const [x,y]=pos.split(',').map(Number);
        return +pos.split(',')[2]<=levels-1 && x<w && y<h && Object.hasOwn(finishes,t.finish) && (!t.crop || cropById.has(t.crop));
      })){
      columns=w;rows=h;return new Map(saved);
    }
    const old = JSON.parse(sessionStorage.getItem('mycelis-bench-preview-v1'));
    if (old && Number.isInteger(old.pairs) && old.pairs>=1 && old.pairs<=4)
      return new Map(Array.from({length:old.pairs*2},(_,i)=>tile(i%defaultSize,Math.floor(i/defaultSize),0,old.kit==='starter' && i<2 && cropById.has(old.variety)?old.variety:'',Object.hasOwn(finishes,old.finishes?.[i])?old.finishes[i]:'chalk')));
  } catch { /* Storage is optional. */ }
  return new Map(presets.playground.map(([pos,t])=>[pos,intro?randomTray():t]));
}
const setup = new URLSearchParams(location.search).get('setup');
let garden = setup && Object.hasOwn(presets,setup) ? new Map(presets[setup]) : readGarden();
const shared=embedded?null:sharedGarden();
if(shared){columns=shared.columns;rows=shared.rows;garden=new Map(shared.trays);}
const view=Number(new URLSearchParams(location.search).get('view'));
let elevation=0;
let rotation=shared && Number.isFinite(view) && view>=0 && view<4 ? view : 0;
function restoreAngle(){
 try{
  const saved=JSON.parse(sessionStorage.getItem(storage));
  if(Number.isFinite(saved?.rotation)&&saved.rotation>=0&&saved.rotation<4)rotation=saved.rotation;
  elevation=Number.isFinite(saved?.elevation)?saved.elevation:0;
 }catch{}
}
if(shared)elevation=Math.max(-.25,Math.min(.62,Number(new URLSearchParams(location.search).get('tilt'))||0));
if(embedded)restoreAngle();
let tool='build', colour='sage', choosing=false, preview=null;
let pendingTray=null;
const lessonSpots=['0,2,0','0,1,0','2,2,0'];
let lessonStep=0;
try{lessonStep=Math.max(0,Math.min(3,parseInt(localStorage.getItem('mycelis-placement-lesson-v1'),10)||0));}catch{}
const showHand=()=>intro && lessonStep<lessonSpots.length;
const lessonActive=()=>showHand()&&choosing&&!moveFrom&&tool==='build';
function lessonSpot(){return available.find(m=>key(m.x,m.y,m.z)===lessonSpots[lessonStep])||available[0];}
let guideObserver, flight=null;
const reducedGuideMotion=matchMedia('(prefers-reduced-motion: reduce)');
function stopGuideFlight(){
  if(!flight)return;
  const {hand,animation,stage}=flight;
  flight=null;animation.cancel();hand.remove();stage.classList.remove('guide-in-flight');
}
function guideCentre(el){
  const r=el?.getBoundingClientRect();
  return r && r.width && r.height ? {x:r.left+r.width/2,y:r.top+r.height/2} : null;
}
function glideGuide(from,destination){
  const to=guideCentre(destination);
  if(!from || !to || reducedGuideMotion.matches)return;
  const stage=find('.playground'),box=stage.getBoundingClientRect();
  const dx=to.x-from.x,dy=to.y-from.y,distance=Math.hypot(dx,dy);
  if(distance<8)return;
  const hand=document.createElement('img');hand.className='travelling-hand';hand.alt='';hand.draggable=false;
  hand.src='assets/guide-hand.svg';
  stage.append(hand);stage.classList.add('guide-in-flight');
  // Trace a shallow curve in the playground's coordinate system, so scrolling carries the hand with the board.
  const bend=Math.min(64,distance*.18),keys=[];
  for(let i=0;i<=24;i++){
    const t=i/24,arc=Math.sin(Math.PI*t)*bend;
    const x=from.x-box.left-stage.clientLeft+dx*t,y=from.y-box.top-stage.clientTop+dy*t-arc;
    keys.push({offset:.92*t,transform:'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+(-65+8*Math.sin(Math.PI*t))+'deg)',opacity:1});
  }
  keys.push({...keys.at(-1),offset:1,opacity:1});
  const animation=hand.animate(keys,{duration:2100,easing:'ease-in-out',fill:'both'});
  flight={hand,animation,stage};
  animation.onfinish=()=>{if(flight?.hand===hand)stopGuideFlight();};
}
reducedGuideMotion.addEventListener('change',stopGuideFlight);
window.addEventListener('resize',stopGuideFlight);
function newTray(){return (intro||embedded)?(pendingTray ||= randomTray()):{crop:select.value,finish:colour};}
const quickUndo=find('[data-quick-undo]');
let fadeTimer, hideTimer;
function hideQuickUndo(){
  if(!quickUndo)return;
  clearTimeout(fadeTimer);clearTimeout(hideTimer);
  if(document.activeElement===quickUndo)find('[data-undo]').focus({preventScroll:true});
  quickUndo.hidden=true;quickUndo.classList.remove('fading');
}
function showQuickUndo(){
  if(!quickUndo)return;
  clearTimeout(fadeTimer);clearTimeout(hideTimer);
  quickUndo.classList.remove('fading');quickUndo.hidden=false;
  fadeTimer=setTimeout(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){hideQuickUndo();return;}
    quickUndo.classList.add('fading');
    hideTimer=setTimeout(hideQuickUndo,800);
  },3000);
}
const previous=[], next=[];
let carried=null,carryMotion=null;
let moveFrom=null, drag=null, camera=null;
const mountNames=['Baseplate','Lower post clip','Raised frame','Middle post clip','Frame extension','Upper post clip','Top frame'];
const mountName=z=>mountNames[z*2] || 'Level '+(z+1);
const canvas=find('canvas'), ctx=canvas.getContext('2d'), world=find('.play-world');
const targets=find('.play-targets'), select=find('[data-crop]') || document.createElement('select');
select.add(new Option('Empty tray',''));
for(const crop of crops) select.add(new Option(crop.name,crop.slug));
select.value='broccoli';
let buttons=[], available=[];
for(const [name,finish] of Object.entries(finishes)){
  if(!find('.swatch-row'))break;
  const b=document.createElement('button'); b.type='button'; b.dataset.colour=name;
  b.setAttribute('aria-label',name); b.title=name; b.style.setProperty('--sample',finish.rim);
  b.onclick=()=>{colour=name; refresh();}; find('.swatch-row').append(b);
}
function snapshot(){return {columns,rows,garden:new Map(garden)};}
function remember(){
  previous.push(snapshot()); if(previous.length>60) previous.shift();
  next.length=0;showQuickUndo();
}
function save(){try{sessionStorage.setItem(storage,JSON.stringify({columns,rows,rotation,elevation,trays:[...garden]}));}catch{}}
let motion=null,frame;
function resetPlacement(){
  choosing=false;moveFrom=null;preview=null;carried=null;carryMotion=null;pendingTray=null;
}
function apply(x,y,z,keyboard){
  const pos=key(x,y,z), old=garden.get(pos);
  if(tool==='carry'){
    const piece=assembly.pieces.find(p=>p.pos===pos);
    if(!piece?.exit){
      find('[data-hint]').textContent='This tray is boxed in. Clear a side or the space above it first.';
      return;
    }
    const returning=carried===pos;
    targets.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
    carried=returning?null:pos;
    carryMotion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{pos,returning,start:performance.now()};
    const target=targets.querySelector('[data-pos="'+pos+'"]');
    if(target)target.setAttribute('aria-pressed',String(!returning));
    find('[data-hint]').textContent=carried?'Whole tray lifted out. Tap its empty spot to put it back.':'Tray back in place.';
    find('[data-bench-status]').textContent=find('[data-hint]').textContent;
    draw();
    return;
  }
  if(!intro && tool==='build'){
    const m=available.find(m=>m.x===x&&m.y===y&&m.z===z+1);
    if(m)dropAt(m.x,m.y,m.z,null);
    return;
  }
  if(tool==='move' || tool==='build'){
    resetPlacement();moveFrom=pos;choosing=true;refresh();
    if(keyboard)world.focus({preventScroll:true});
    return;
  }
  if(!old || (tool==='remove' && !canRemove(pos)))return;
  const value=tool==='plant'?{...old,crop:select.value}:{...old,finish:colour};
  if(tool!=='remove' && old?.crop===value.crop && old?.finish===value.finish) return;
  remember();
  if(tool==='remove') garden.delete(pos); else garden.set(pos,value);
  motion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{pos,old,tool,start:performance.now()};
  save(); refresh();
  find('[data-bench-status]').textContent=find('[data-inventory]').textContent+'. '+(find('[data-structure]')?.textContent || '');
}
function travel(from,to){
  if(!from.length)return;
  hideQuickUndo();resetPlacement();to.push(snapshot());({columns,rows,garden}=from.pop());
  motion=null;save();refresh();
}
find('[data-undo]')?.addEventListener('click',()=>travel(previous,next));
quickUndo?.addEventListener('click',()=>travel(previous,next));
find('[data-redo]')?.addEventListener('click',()=>{if(next.length){travel(next,previous);showQuickUndo();}});
const cameraTurn=orbit(world,rotation,elevation,finished=>{
  preview=null;
  if(finished)refresh();else draw();
},(yaw,tilt)=>{
  rotation=yaw;elevation=tilt;
  if(embedded)save();
},e=>!e.target.closest('button')&&!drag);
function depth(){return Math.sin(Math.asin(63/113)+cameraTurn.tilt)/(63/113)}
function lift(){return Math.cos(Math.asin(63/113)+cameraTurn.tilt)/Math.cos(Math.asin(63/113))}
find('[data-turn]').onclick=()=>cameraTurn.home();
for(const b of builder.querySelectorAll('[data-tool]')) b.onclick=e=>{
  const from=b.dataset.tool==='build' && showHand()?guideCentre(b.querySelector('[data-add-hand]')):null;
  resetPlacement();tool=b.dataset.tool;choosing=intro&&tool==='build';refresh();
  if(!intro && tool==='build' && !e.detail)world.focus({preventScroll:true});
  if(!choosing)return;
  if(!e.detail)focusDestination();
  else world.scrollIntoView({block:'nearest'});
  if(from)glideGuide(guideCentre(b),targets.querySelector('.demo-hand'));
};
function cancelPlacement(){
  if(embedded)tool="build";
  const source=moveFrom;
  resetPlacement();refresh();
  (targets.querySelector('[data-pos="'+source+'"]') || find('[data-tool="build"]')).focus({preventScroll:true});
}

select.onchange=()=>{updateCropPhoto();draw();};
document.querySelectorAll('[data-preset]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();resetPlacement();remember();columns=rows=defaultSize;garden=new Map(presets[a.dataset.preset]);motion=null;save();refresh();builder.scrollIntoView();find('[data-turn]').focus({preventScroll:true});
});
const sprites=new Map(), photographs=new Map();
const seedlingCutouts=new Set(['broccoli','radish-rambo','tasty-tendrils-pea']);
function foliage(slug){
  if(!seedlingCutouts.has(slug))return null;
  if(!photographs.has(slug)){
    photographs.set(slug,null);
    const image=new Image();
    image.onload=()=>{
      photographs.set(slug,[image]);
      for(const id of sprites.keys()) if(id.startsWith(slug+'/')) sprites.delete(id);
      draw();
    };
    image.src='assets/virelis/tuft-'+slug+'.webp';
  }
  return photographs.get(slug);
}
const movingSprites=new Map();
function sprite(t,i){
  if(cameraTurn.active){
    const key=[t.crop,t.finish,i%2].join('/');
    let item=movingSprites.get(key);
    if(!item){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=240;
      item={canvas,brush:canvas.getContext('2d')};
      if(movingSprites.size>=40)movingSprites.delete(movingSprites.keys().next().value);
      movingSprites.set(key,item);
    }
    if(item.turn!==cameraTurn.position||item.tilt!==cameraTurn.tilt){
      const brush=item.brush;
      brush.setTransform(1.5,0,0,1.5,120,127.2);
      brush.clearRect(-80,-85,160,161);
      drawTray(brush,false,Boolean(t.crop),cropById.get(t.crop),i%2,finishes[t.finish],foliage(t.crop),cameraTurn.position,depth(),lift());
      item.turn=cameraTurn.position;item.tilt=cameraTurn.tilt;
    }
    return item.canvas;
  }
  const id=[t.crop,t.finish,i%2,rotation,elevation].join('/');
  if(!sprites.has(id)){
    const c=document.createElement('canvas');c.width=c.height=400;
    const brush=c.getContext('2d');brush.setTransform(2.5,0,0,2.5,200,212);
    drawTray(brush,false,Boolean(t.crop),cropById.get(t.crop),i%2,finishes[t.finish],foliage(t.crop),rotation,depth(),lift());
    if(sprites.size>40)sprites.delete(sprites.keys().next().value);
    sprites.set(id,c);
  }
  return sprites.get(id);
}
function rotated(x,y){
  x-=(columns-1)/2;y-=(rows-1)/2;
  const r=cameraTurn.position*Math.PI/2,c=Math.cos(r),s=Math.sin(r);
  return [c*x-s*y,s*x+c*y];
}
const ca=Math.cos(-.48), sa=Math.sin(-.48);
function projection(x,y,z){
  const [a,b]=rotated(x,y);
  return [(ca*a-sa*b)*113,(sa*a+ca*b)*63*depth()-z*82*lift()];
}
let assembly, transitions=new Map();
function allowed(candidate){
  for(const pos of unsupported(candidate)){
    if(!assembly.invalid.has(pos)) return false;
  }
  return true;
}
const widthInput=find('[data-columns]') || document.createElement('select'), depthInput=find('[data-rows]') || document.createElement('select');
for(const input of [widthInput,depthInput]){
  for(let n=1;n<=side;n++)input.add(new Option(n,n));
  input.onchange=chooseFootprint;
}
let resizePlan=null;
function chooseFootprint(){
  const w=Number(widthInput.value), h=Number(depthInput.value);
  if(w===columns && h===rows){refresh();return;}
  // Prefer the original orientation. A quarter turn can fit a row of trays
  // lengthwise on a narrow plate without changing their relationships.
  let best=null;
  for(const turn of [false,true]){
    const spanX=turn?rows:columns,spanY=turn?columns:rows;
    for(let oy=0;oy<=Math.max(0,spanY-h);oy++)for(let ox=0;ox<=Math.max(0,spanX-w);ox++){
      const layout=new Map(), previouslyInvalid=new Set();
      for(const {x,y,z,t,pos} of assembly.pieces){
        const col=turn?rows-1-y:x, row=turn?x:y;
        if(col<ox || col>=ox+w || row<oy || row>=oy+h)continue;
        const target=key(col-ox,row-oy,z);
        layout.set(target,t);
        if(assembly.invalid.has(pos))previouslyInvalid.add(target);
      }
      for(const pos of unsupported(layout))if(!previouslyInvalid.has(pos))layout.delete(pos);
      if(!best || layout.size>best.garden.size)best={garden:layout,turn};
      if(best.garden.size===garden.size)break;
    }
    if(best.garden.size===garden.size)break;
  }
  resizePlan={columns:w,rows:h,...best};
  const lost=garden.size-best.garden.size;
  if(!lost){applyFootprint();return;}
  find('[data-resize-warning]').textContent='Switching to '+w+' × '+h+' removes '+lost+' '+(lost===1?'tray':'trays')+' from this garden.';
  find('[data-resize-confirm]').hidden=false;
}
function applyFootprint(){
  if(!resizePlan)return;
  const turned=resizePlan.turn;
  remember();({columns,rows,garden}=resizePlan);resetPlacement();motion=null;
  save();refresh();
  find('[data-bench-status]').textContent='Baseplate resized to '+columns+' by '+rows+'.'+(turned?' Trays turned to fit.':'');
}
find('[data-resize-apply]')?.addEventListener('click',applyFootprint);
find('[data-resize-cancel]')?.addEventListener('click',()=>{refresh();widthInput.focus();});
function canRemove(pos){
  const candidate=new Map(garden);
  candidate.delete(pos);
  return allowed(candidate);
}
function validDrop(x,y,z,source){
  const target=key(x,y,z);
  if(x<0 || x>=columns || y<0 || y>=rows || garden.has(target) || (source && !garden.has(source))) return false;
  const layout=new Map(garden);
  const tray=source?layout.get(source):newTray();
  if(source)layout.delete(source);
  layout.set(target,tray);
  return allowed(layout);
}
function dropAt(x,y,z,source){
  if(!validDrop(x,y,z,source))return;
  if(embedded)tool='build';
  const pos=key(x,y,z), tray=source?garden.get(source):newTray();
  remember();
  if(source)garden.delete(source);
  garden.set(pos,tray);
  const taught=lessonActive()&&!source&&preview&&pos===key(preview.x,preview.y,preview.z);
  if(taught){lessonStep++;try{localStorage.setItem('mycelis-placement-lesson-v1',String(lessonStep));}catch{}}
  resetPlacement();
  if(taught&&showHand())choosing=true;
  motion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{pos,tool:'build',start:performance.now()};
  save();refresh();

  find('[data-bench-status]').textContent='Tray '+(source?'moved':'placed')+' · '+mountName(z)+', column '+(x+1)+', row '+(y+1)+'.';
  if(taught&&choosing)focusDestination();else if(intro)targets.querySelector('[data-pos="'+pos+'"]')?.focus({preventScroll:true});
}
const note=find('[data-snap]');
function startDrag(e){
  if(cameraTurn.active || drag || !e.isPrimary || e.button!==0)return;
  swallowedClick=null;
  const owner=e.target.closest('.tray-handle,[data-tool="build"]');
  if(!owner || owner.hidden)return;
  drag={owner,id:e.pointerId,source:owner.dataset.pos || null,startX:e.clientX,startY:e.clientY,active:false};
  owner.setPointerCapture(e.pointerId);
}
function dragMounts(source){
  const mounts=[];
  for(let z=0;z<=levels-1;z+=.5)for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){


    if(!validDrop(x,y,z,source))continue;
    const [u,v]=projection(x,y,z);
    mounts.push({x,y,z,u,v});
  }
  return mounts;
}
function aimAt(event){
  const rect=world.getBoundingClientRect(), {ox,oy,scale}=camera;
  const x=event.clientX-rect.left, y=event.clientY-rect.top;
  return {u:(x-ox)/scale,v:(y-oy)/scale,inside:x>=0 && y>=0 && x<=rect.width && y<=rect.height};
}
function inferMount(aim,mounts,previous){
  if(!aim.inside)return null;
  const scale=camera.scale, radius=Math.min(34,Math.max(18,scale*32));
  // Measure screen distance. Retain the visible preview through a small
  // overlap so slight finger movement does not jump between two mounts.
  const distance=m=>Math.hypot(m.u-aim.u,(m.v-aim.v)*1.15)*scale;
  let closest=null, best=radius;
  for(const m of mounts){
    const d=distance(m);
    if(d<best){closest=m;best=d;}
  }
  if(previous && distance(previous)<Math.min(radius,best+4))return previous;
  return closest;
}
function trackDrag(e){
  if(!drag || drag.id!==e.pointerId || !camera)return;
  if(!drag.active){
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return;
    hideQuickUndo();
    drag.active=true;
    drag.mounts=dragMounts(drag.source);
    const remaining=new Map(garden);
    remaining.delete(drag.source);
    drag.shafts=drag.source?solve(remaining).shafts:assembly.shafts;
    drag.tray=drag.source?garden.get(drag.source):newTray();
    world.classList.add('is-dragging');preview=null;
  }
  Object.assign(drag,aimAt(e));
  drag.snap=snapAt(drag,drag.mounts,drag.snap,null);
  const snap=drag.snap;
  const message=snap?'Release · '+mountName(snap.z):
    drag.mounts.length?'Move towards a mount':'No supported move for this tray';
  if(note.textContent!==message)note.textContent=message;
  note.hidden=false;draw();
}
function drawPlacement(brush,placement){
  const {snap,inside,u,v,tray}=placement;
  const scale=camera.scale;
  if(!inside)return;
  const cx=snap?snap.u:u, cy=snap?snap.v:v;
  brush.save();
  if(snap){
    // A vertical guide ties the preview to its base even behind a front tray.
    if(snap.z){
      const [gx,gy]=projection(snap.x,snap.y,0);
      brush.beginPath();brush.ellipse(gx,gy,20,10,0,0,2*Math.PI);
      brush.fillStyle='rgba(48,85,54,.32)';brush.fill();
      brush.beginPath();brush.moveTo(cx,cy);brush.lineTo(...projection(snap.x,snap.y,0));
      brush.strokeStyle='#4f664d';brush.lineWidth=1.5/scale;brush.setLineDash([3/scale,4/scale]);brush.stroke();brush.setLineDash([]);
    }
    if(!Number.isInteger(snap.z)){
      // Show exactly which existing shafts receive the mid-height clips.
      for(const dx of [0,1])for(const dy of [0,1]){
        if(!placement.shafts[snap.z].has([snap.x+dx,snap.y+dy].join(',')))continue;
        const x=snap.x+dx-.5,y=snap.y+dy-.5;
        const a=projection(x,y,snap.z-.3), b=projection(x,y,snap.z+.3);
        brush.beginPath();brush.moveTo(...a);brush.lineTo(...b);
        brush.strokeStyle='#897252';brush.lineWidth=3;brush.stroke();
        const [u,v]=projection(x,y,snap.z);
        brush.beginPath();brush.ellipse(u,v,5,3,0,0,Math.PI*2);
        brush.strokeStyle='#4a5f41';brush.lineWidth=2;brush.stroke();
      }
    }
    brush.beginPath();
    const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
    corners.forEach(([dx,dy],i)=>{
      const pt=projection(snap.x+dx,snap.y+dy,snap.z);
      if(i===0)brush.moveTo(...pt);else brush.lineTo(...pt);
    });
    brush.closePath();brush.strokeStyle='#486b45';brush.lineWidth=2/scale;brush.stroke();
  }
  brush.globalAlpha=snap ? 1 : .82;
  brush.drawImage(sprite(tray,snap?snap.x+snap.y:0),cx-80,cy-84.8,160,160);
  brush.restore();
}
let swallowedClick=null;
function finishDrag(commit){
  if(!drag)return;
  const {owner,active,source,snap}=drag;
  drag=null;
  if(!active)return;
  swallowedClick=owner;
  world.classList.remove('is-dragging');note.hidden=true;
  if(commit && snap){
    if(!source)tool='build';
    dropAt(snap.x,snap.y,snap.z,source);
  }else draw();
}
builder.addEventListener('pointerdown',startDrag);
builder.addEventListener('pointermove',trackDrag);
builder.addEventListener('pointerup',e=>{
  if(e.pointerId!==drag?.id)return;
  const aim=aimAt(e);
  finishDrag(aim.inside && Math.hypot(aim.u-drag.u,aim.v-drag.v)*camera.scale<20);
});
builder.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)finishDrag(false);});
builder.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)finishDrag(false);});
builder.addEventListener('click',e=>{
  if(e.detail && swallowedClick && swallowedClick.contains(e.target)){e.preventDefault();e.stopPropagation();}
  swallowedClick=null;
},true);
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(drag)finishDrag(false);
  if(choosing)cancelPlacement();
});
function suggestedMove() {
  // Move a planted tray first. A wholly empty column also keeps lower trays clear.
  const tray=assembly.covered.find(piece=>piece.t.crop) || assembly.covered[0];
  if(!tray) return null;
  const occupied=new Set(assembly.pieces.map(piece=>piece.x+','+piece.y));
  let nearest=null, distance=Infinity;
  for(let y=0;y<rows;y++) for(let x=0;x<columns;x++){
    const steps=Math.abs(tray.x-x)+Math.abs(tray.y-y);
    if(steps<distance && !occupied.has(x+','+y)){
      const candidate=new Map(garden);
      candidate.delete(tray.pos);
      candidate.set(key(x,y,tray.z),tray.t);
      if(!allowed(candidate)) continue;
      nearest={tray,x,y};
      distance=steps;
    }
  }
  return nearest;
}
find('[data-light-move]')?.addEventListener('click',()=>{
  const move=suggestedMove();
  if(!move) return;
  const {tray,x,y}=move;
  remember();
  garden.delete(tray.pos);
  garden.set(key(x,y,tray.z),tray.t);
  resetPlacement();
  motion=null;
  save();
  refresh();
  (assembly.covered.length ? find('#light-check') : find('[data-undo]')).focus({preventScroll:true});
});
function updateLightCheck(){
  const count=assembly.covered.length;
  if(!find('#light-check'))return;
  find('#light-check').hidden=!count;
  const summary=count===1?'One planted tray is tightly enclosed.':count+' planted trays are tightly enclosed.';
  const label=find('[data-light-summary]');
  if(label.textContent!==summary) label.textContent=summary;
  const badge=find('[data-shade-link]');
  badge.hidden=!count;
  badge.textContent='☀ '+count+' deep shade';
  const advice=find('[data-light-advice]');
  advice.hidden=!count;
  const move=suggestedMove();
  advice.textContent=move?'A tray directly overhead and neighbours on three or more sides may leave little daylight. Try an open column.':'Offset the trays or consider a light beneath the upper tray.';
  find('[data-light-move]').hidden=!move;
  find('#light-check').classList.toggle('has-cover',count>0);
}
function draw(){
  if(!assembly)return;
  const w=world.clientWidth,h=world.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
  const outline=[[-.58,-.58],[columns-.42,-.58],[columns-.42,rows-.42],[-.58,rows-.42]].map(([x,y])=>projection(x,y,0));
  // Frame the full sweep so the plate does not pulse in size at the cardinal axes.
  const radius=Math.hypot(columns+.16,rows+.16)/2;
  const extentX=radius*113,extentY=radius*63*depth();
  const upper=p=>Math.hypot(p.x-(columns-1)/2,p.y-(rows-1)/2)*63*depth()+p.z*82*lift();
  const top=-Math.max(extentY,...assembly.pieces.map(p=>upper(p)+64),...available.map(p=>upper(p)+52));
  const bottom=extentY+14;
  const scale=Math.min(w*.94/(2*extentX),h*.93/(bottom-top),2.6);
  const ox=w/2, oy=(h-(top+bottom)*scale)/2;
  const placing=drag?.active || (intro && choosing);
  camera={ox,oy,scale};
  ctx.translate(ox,oy);ctx.scale(scale,scale);
  {
    ctx.save();
    function plateFace(offset,fill){
      const [a,b,,d]=outline;
      ctx.save();ctx.transform((b[0]-a[0])/(columns+.16),(b[1]-a[1])/(columns+.16),(d[0]-a[0])/(rows+.16),(d[1]-a[1])/(rows+.16),a[0],a[1]+offset);
      ctx.beginPath();
      ctx.roundRect(0,0,columns+.16,rows+.16,.09);ctx.restore();ctx.fillStyle=fill;ctx.fill();
    }
    ctx.shadowColor='rgba(77,54,29,.38)';ctx.shadowBlur=8*scale;ctx.shadowOffsetX=-5*scale;ctx.shadowOffsetY=6*scale;
    plateFace(4,'#8b906f');ctx.shadowColor='transparent';
    for(let edge=3;edge>0;edge--)plateFace(edge,'#a5a985');
    const surface=ctx.createLinearGradient(-extentX,-extentY,extentX,extentY);
    surface.addColorStop(0,'#bbc1a2');surface.addColorStop(.64,'#d9dec0');surface.addColorStop(1,'#e3e5cb');
    plateFace(0,surface);
    for(let y=0;y<=rows;y++)for(let x=0;x<=columns;x++){
      const [u,v]=projection(x-.5,y-.5,0);
      ctx.beginPath();ctx.ellipse(u,v,3,1.65,0,0,Math.PI*2);ctx.fillStyle='#9ca88f';ctx.fill();
    }
    ctx.restore();
  }
  function boxMember(a,b,post,halfWidth=post?.027:.044){
    const x0=Math.min(a[0],b[0])-(a[0]===b[0]?halfWidth:0),x1=Math.max(a[0],b[0])+(a[0]===b[0]?halfWidth:0);
    const y0=Math.min(a[1],b[1])-(a[1]===b[1]?halfWidth:0),y1=Math.max(a[1],b[1])+(a[1]===b[1]?halfWidth:0);
    const z0=Math.min(a[2],b[2])-(post?0:.075), z1=Math.max(a[2],b[2]);
    const corners=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    function face(points,ink){
      ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=ink;ctx.fill();
    }
    const base=corners.map(([x,y])=>projection(x,y,z0)), cap=corners.map(([x,y])=>projection(x,y,z1));
    const faces=corners.map((_,i)=>[i,(i+1)%4]).sort(([a,b],[c,d])=>base[a][1]+base[b][1]-base[c][1]-base[d][1]);
    for(const [i,j] of faces){
      const wood=ctx.createLinearGradient(base[i][0],base[i][1],cap[j][0],cap[j][1]);
      wood.addColorStop(0,i%2?'#aa8152':'#987349');wood.addColorStop(1,i%2?'#dfbc8b':'#c39a68');
      face([base[i],base[j],cap[j],cap[i]],post?wood:(i%2?'#798069':'#424a42'));
      if(post && b[2]-a[2]>.2){
        ctx.beginPath();ctx.moveTo(base[i][0]*.68+base[j][0]*.32,base[i][1]*.68+base[j][1]*.32);
        ctx.lineTo(cap[i][0]*.62+cap[j][0]*.38,cap[i][1]*.62+cap[j][1]*.38);
        ctx.lineWidth=.45;ctx.strokeStyle='rgba(103,70,38,.27)';ctx.stroke();
      }
    }
    face(cap,post?'#e4c69c':'#aeb299');
  }
  {
    // The tabletop light comes from the upper right. Project each upright
    // onto the plate before painting its frame and tray.
    ctx.save();ctx.lineCap='round';ctx.lineWidth=4;
    ctx.strokeStyle=placing?'rgba(96,74,46,.07)':'rgba(96,74,46,.16)';
    for(const part of assembly.parts.values()){
      if(part.type!=='post')continue;
      const [u,v]=projection(part.a[0],part.a[1],0);
      ctx.beginPath();ctx.moveTo(u-part.a[2]*14,v+part.a[2]*7);
      ctx.lineTo(u-part.b[2]*14,v+part.b[2]*7);ctx.stroke();
    }
    ctx.restore();
    for(const p of assembly.pieces){
      if(p.pos===carried)continue;
      const [x,y]=projection(p.x,p.y,0);
      ctx.save();ctx.translate(x-5-p.z*14,y+5+p.z*7);ctx.scale(1,.48);
      const shade=ctx.createRadialGradient(0,0,5,0,0,83);
      shade.addColorStop(0,'rgba(51,45,34,.18)');shade.addColorStop(1,'rgba(51,45,34,0)');
      ctx.fillStyle=shade;ctx.fillRect(-83,-83,166,166);ctx.restore();
    }
  }
  const pieces=assembly.pieces.slice();
  if(motion?.tool==='remove') {
    const [x,y,z]=motion.pos.split(',').map(Number);
    pieces.push({x,y,z,pos:motion.pos,t:motion.old,joins:[],base:z});
  }
  const progress=motion?Math.min(1,(performance.now()-motion.start)/210):1;
  // Each footprint paints from back to front in camera space. At a common
  // footprint, assemble bottom to top. Split a shared reservoir at the grid
  // boundary so its nearer half cannot cover the insert in its farther half.
  const queue=[];
  function enqueue(x,y,z,paint){
    queue.push({depth:projection(x,y,0)[1],z,paint});
  }
  const members=[...assembly.parts.values(),...[...transitions.values()].filter(t=>!t.enter).map(t=>t.part)];
  for(const part of members){
    const {a,b}=part;
    enqueue((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,()=>drawMember(part));
  }
  function drawMember(part){
    const tween=transitions.get(part.key);
    let fraction=1;
    if(tween){
      const time=Math.min(1,(performance.now()-tween.start)/200);
      fraction=tween.enter?time:1-time;
      if(time>=1) transitions.delete(part.key);
    }
    const end=part.a.map((v,i)=>v+(part.b[i]-v)*fraction);
    ctx.save();
    ctx.globalAlpha=fraction*(placing ? .24 : 1);
    const post=part.type==='post';
    if(part.type==='side-clip'){
      const [x,y,z]=part.a.map((v,i)=>(v+end[i])/2);
      boxMember([x,y,z-.075],[x,y,z+.012],true,.072);
    }else if(part.type==='collar')boxMember(part.a,end,true,.07);
    else if(post)boxMember(part.a,end,true);
    else{
      boxMember(part.a,end,false,.092);
      // Shallow end stops retain the rim and leave the channel open above.
      if(fraction>.95)for(const tip of [part.a,end]){
        const [x,y,z]=tip;
        boxMember([x,y,z],[x,y,z+.028],true,.038);
      }
    }
    if(post && fraction>.95){
      const [x,y,z]=end;
      boxMember([x,y,z-.085],[x,y,z],true,.055);
    }
    ctx.restore();
  }
  const carryTime=carryMotion?Math.min(1,(performance.now()-carryMotion.start)/520):1;
  for(const p of pieces){
    if(carryMotion?.pos===p.pos){
      const t=carryMotion.returning?1-carryTime:carryTime;
      const slide=Math.max(0,(t-.2)/.8);
      const [dx,dy,dz]=p.exit;
      const moved={...p,x:p.x+dx*slide*.52,y:p.y+dy*slide*.52,z:p.z+Math.min(t/.2,1)*.08+dz*slide*.65};
      enqueue(moved.x,moved.y,moved.z,()=>drawInsert(moved,1-Math.max(0,(t-.68)/.32),p.x+p.y));
    }else if(p.pos!==carried)enqueue(p.x,p.y,p.z,()=>drawInsert(p));
  }
  if(carryTime===1)carryMotion=null;
  function drawInsert(p,alpha=1,seed=p.x+p.y){
    const {x,y,z}=p;
    ctx.save();
    ctx.globalAlpha=alpha;
    if(placing)ctx.globalAlpha=p.pos===(drag?.source || moveFrom) ? .10 : .28;
    const [cx,cy]=projection(x,y,z);
    let lift=0;
    if(p.pos===motion?.pos){
      lift=motion.tool==='remove'?progress*12:(1-progress)**2*18;
      if(motion.tool==='remove')ctx.globalAlpha*=1-progress;
    }
    ctx.drawImage(sprite(p.t,seed),cx-80,cy-84.8-lift,160,160);
    ctx.restore();
  }
  queue.sort((a,b)=>a.depth-b.depth || a.z-b.z);
  for(const item of queue)item.paint();
  // Draw markers after all tiers so a tray above cannot hide the feedback.
  for(const {x,y,z} of assembly.covered){
    if(placing)continue;
    const [cx,cy]=projection(x,y,z);
    const r=Math.min(13,6/scale+3);
    ctx.fillStyle='#ffe2a1';ctx.strokeStyle='#775119';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(cx,cy+20,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#52360c';ctx.font='bold '+(r*1.55)+'px system-ui';ctx.textAlign='center';
    ctx.fillText('☀',cx,cy+20+r*.52);
  }
  for(const {x,y,z,button} of buttons){
    const [cx,cy]=projection(x,y,z);
    if(button.matches('.tray-handle,.remove-target')){
      button.style.setProperty('--tray-width',110*scale+'px');
      button.style.setProperty('--tray-height',(24+51*depth())*scale+'px');
    }
    button.style.left=(ox+cx*scale)+'px'; button.style.top=(oy+cy*scale)+'px';
  }
  if(drag?.active)drawPlacement(ctx,drag);
  else if(!intro && preview){
    ctx.save();
    ctx.globalAlpha=.44;
    ctx.drawImage(sprite(garden.get(moveFrom)||newTray(),preview.x+preview.y),preview.u-80,preview.v-84.8,160,160);
    ctx.globalAlpha=.85;
    ctx.lineWidth=1.5/scale;
    ctx.strokeStyle='#335f43';
    const {x,y,z,u,v}=preview;
    if(z){
      ctx.beginPath();ctx.setLineDash([3/scale,4/scale]);ctx.moveTo(u,v);ctx.lineTo(...projection(x,y,0));ctx.stroke();ctx.setLineDash([]);
    }
    ctx.beginPath();
    for(const [dx,dy] of [[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]])ctx.lineTo(...projection(x+dx,y+dy,z));
    ctx.closePath();ctx.stroke();
    ctx.restore();
  }
  else if(choosing && preview){
    drawPlacement(ctx,{snap:preview,mounts:[],inside:true,tray:garden.get(moveFrom) || newTray(),shafts:previewShafts});
  }
  if(progress===1) motion=null;
  cancelAnimationFrame(frame);
  if(motion || carryMotion || transitions.size) frame=requestAnimationFrame(draw);
}
function updateCropPhoto(){
  const img=find('[data-crop-image]');
  if(!img)return;
  img.hidden=!select.value;
  if(select.value) img.src='assets/virelis/varieties/greens/'+select.value+'.webp';
}
function updatePlanting(){
  const list=find('[data-planting]');
  if(!list)return;
  const counts=new Map();
  for(const {t} of assembly.pieces) counts.set(t.crop,(counts.get(t.crop)||0)+1);
  list.replaceChildren();
  for(const [slug,count] of counts){
    const item=document.createElement('div');
    if(slug){
      const image=new Image(60,48);
      image.alt='';
      image.src='assets/virelis/varieties/greens/'+slug+'.webp';
      item.append(image);
    }
    const label=document.createElement('span');
    label.textContent=(cropById.get(slug)?.name || 'Empty tray')+' × '+count;
    item.append(label);list.append(item);
  }
  if(!counts.size) list.textContent='Your garden is empty.';
}
let previewShafts;
function focusDestination(){
  (targets.querySelector('.guided-spot') || targets.querySelector('button') || find('[data-tool="build"]')).focus({preventScroll:true});
}
// A single hit test drives the ghost, direct placement and touch taps.
function snapAt(aim,mounts,prior,tray){
  if(!aim.inside)return null;
  const distance=m=>Math.hypot(aim.u-m.u,(aim.v-m.v)*1.18);
  let nearest=null, best=49;
  for(const m of mounts){
    const d=distance(m);
    if(d<best){best=d;nearest=m}
  }
  if(best<9)return nearest;
  // The same clip can be reached via the shelf centre or the post that carries it.
  let clip=null,reach=Math.min(15,Math.max(8,10/camera.scale));
  for(const m of mounts){
    if(Number.isInteger(m.z))continue;
    for(const dx of [0,1])for(const dy of [0,1]){
      if(!assembly.shafts[m.z]?.has([m.x+dx,m.y+dy].join(',')))continue;
      const [u,v]=projection(m.x+dx-.5,m.y+dy-.5,m.z);
      const d=Math.hypot(aim.u-u,aim.v-v)+distance(m)*.025;
      if(d<reach){reach=d;clip=m}
    }
  }
  if(clip)return clip;
  if(tray){
    const [x,y,z]=tray.dataset.pos.split(',').map(Number);
    const [u,v]=projection(x,y,z);
    if(Math.hypot(aim.u-u,aim.v-v)<19||best>18)
      return mounts.find(m=>m.x===x&&m.y===y&&m.z===z+1)||null;
  }
  if(prior&&distance(prior)<Math.min(49,best+3/camera.scale))return prior;
  return nearest;
}
function targetFor(e){
  if(cameraTurn.active || !camera || drag?.active || (tool!=='build'&&!moveFrom))return null;
  return snapAt(aimAt(e),available,preview,moveFrom?null:e.target.closest('[data-pos]'));
}
let hoverFrame=0;
function showTarget(m){
  if(preview===m)return;
  preview=m;
  cancelAnimationFrame(hoverFrame);
  hoverFrame=requestAnimationFrame(draw);
}
if(!intro){
  let press=null;
  world.tabIndex=0;
  world.setAttribute('aria-label','Garden. Drag sideways to rotate, or use W A S D. Home resets the view. Use arrow keys to browse open spots and Enter to plant.');
  world.addEventListener('pointermove',e=>{
    if(!e.buttons && e.pointerType!=='touch')showTarget(targetFor(e));
  });
  world.addEventListener('pointerdown',e=>{
    press=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;
    if(e.isPrimary&&e.pointerType==='touch')showTarget(targetFor(e));
  });
  world.addEventListener('pointerleave',()=>showTarget(null));
  world.addEventListener('pointercancel',()=>{press=null;showTarget(null)});
  world.addEventListener('blur',()=>showTarget(null));
  world.addEventListener('keydown',e=>{
    if(e.target!==world||!available.length||(tool!=='build'&&!moveFrom))return;
    if(e.key==='Escape'){showTarget(null);return}
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(preview)dropAt(preview.x,preview.y,preview.z,moveFrom);
      return;
    }
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const delta=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1;
    const i=preview?available.indexOf(preview)+delta:0;
    const m=available[(i+available.length)%available.length];
    showTarget(m);
    find('[data-bench-status]').textContent=mountName(m.z)+', column '+(m.x+1)+', row '+(m.y+1);
  });
  world.addEventListener('click',e=>{
    if(!e.detail||e.button!==0)return;
    const start=press;
    press=null;
    if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>7){
      e.stopPropagation();return;
    }
    if(cameraTurn.active){e.stopPropagation();return}
    if(e.target.closest('button')&&tool!=='build'&&!moveFrom)return;
    e.stopPropagation();
    const m=targetFor(e);
    if(m)dropAt(m.x,m.y,m.z,moveFrom);

  },true);
}else{
  world.addEventListener('click',e=>{
    if(!choosing||!e.detail||showHand())return;
    const m=inferMount(aimAt(e),available,preview);
    if(m)dropAt(m.x,m.y,m.z,moveFrom);
  });
}
function trayPaintOrder(a,b){
  return projection(a.x,a.y,0)[1]-projection(b.x,b.y,0)[1] || a.z-b.z;
}
// Use a supported, preferably ground-level spot towards the front, clear of existing trays.
function suggestedSpot(){
  const occupied=assembly.pieces.map(p=>projection(p.x,p.y,p.z));
  function score(m){
    const clearance=Math.min(95,...occupied.map(([x,y])=>Math.hypot(x-m.u,(y-m.v)*1.35)));
    return clearance+(m.z===0?45:0)+m.v*.08;
  }
  return available.reduce((best,m)=>!best||score(m)>score(best)?m:best,null);
}
function attachGuide(b,seed){
  b.classList.add('guided-spot');
  const hand=document.createElement('img');hand.className='demo-hand';hand.alt='';hand.draggable=false;
  hand.src='assets/guide-hand.svg';hand.width=46;hand.height=52;
  b.append(hand);
  guideObserver=new IntersectionObserver(entries=>{
    if(!b.isConnected || !entries.some(entry=>entry.intersectionRatio>=.65))return;
    b.classList.add('first-tray-demo');guideObserver.disconnect();
  },{threshold:.65});
  guideObserver.observe(b);
}
function renderTargets(){
  stopGuideFlight();
  guideObserver?.disconnect();
  targets.replaceChildren();buttons=[];
  const add=(x,y,z)=>{
    const button=document.createElement('button');button.type='button';button.className='play-point';
    buttons.push({x,y,z,button});targets.append(button);return button;
  };
  if(choosing&&!intro)return;
  if(choosing){
    const m=lessonActive()?lessonSpot():preview||suggestedSpot();if(!m)return;
    preview=m;
    const {x,y,z}=m,b=add(x,y,z);
    b.classList.add('mount','place-preview');b.dataset.mount=key(x,y,z);b.textContent='+';
    b.setAttribute('aria-label','Place tray · '+mountName(z)+', column '+(x+1)+', row '+(y+1));
    if(showHand()&&!moveFrom)attachGuide(b,x+y);
    b.onclick=e=>{e.stopPropagation();dropAt(x,y,z,moveFrom);};
  }else{
    // DOM hit areas follow the same paint order as their tray sprites.
    const ordered=assembly.pieces.slice().sort(trayPaintOrder);
    for(const {x,y,z,pos,t} of ordered){
      const b=add(x,y,z), movable=tool==='build'||tool==='move';
      b.dataset.pos=pos;b.classList.toggle('tray-handle',movable);
      b.classList.toggle('remove-target',tool==='remove');
      b.textContent=movable?(tool==='build'?'+':'↔'):tool==='remove'?'−':'●';
      const name=(cropById.get(t.crop)?.name || 'Empty tray')+', '+mountName(z)+', column '+(x+1)+', row '+(y+1);
      b.setAttribute('aria-label',(tool==='build'?'Stack above or drag':tool)+' · '+name);
      b.disabled=tool==='remove' && !canRemove(pos);
      if(tool==='carry')b.setAttribute('aria-pressed',String(carried===pos));
      if(b.disabled)b.title='Remove the trays this frame supports first';
      b.onclick=e=>{e.stopPropagation();apply(x,y,z,!e.detail);};
    }

  }
}
function refresh(){
  carried=null;carryMotion=null;
  if(drag)finishDrag(false);
  resizePlan=null;
  if(find('[data-resize-confirm]'))find('[data-resize-confirm]').hidden=true;
  widthInput.value=columns;depthInput.value=rows;
  const oldParts=assembly?.parts;
  assembly=solve(garden);
  if(oldParts && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const start=performance.now();
    for(const [key,part] of oldParts) if(!assembly.parts.has(key)) transitions.set(key,{part,start,enter:false});
    for(const [key,part] of assembly.parts) if(!oldParts.has(key)) transitions.set(key,{part,start,enter:true});
  }
  updateLightCheck();
  available=dragMounts(moveFrom);
  if(moveFrom){
    const remaining=new Map(garden);remaining.delete(moveFrom);previewShafts=solve(remaining).shafts;
  }else previewShafts=assembly.shafts;
  preview=null;
  note.hidden=true;
  if(choosing)hideQuickUndo();
  const hints={carry:'Tap a tray to lift out its reservoir and greens together.',build:'Tap to plant. Drag sideways to rotate. Swipe up or down to scroll.',move:'Drag a tray, or tap it and pick a new spot.',plant:'Pick a seed mat, then tap a tray.',paint:'Pick a colour, then tap a tray.',remove:'Tap a tray to remove it. Remove dependent trays first.'};
  find('[data-hint]').textContent=choosing?(available.length?'Tap a spot to place your tray.':'There’s no open spot for this tray.'):hints[tool];
  if(intro){
    const pointToTool=showHand() && !choosing && tool==='build' && available.length>0;
    find('[data-add-hand]').hidden=!pointToTool;
    if(tool==='build' && !choosing)find('[data-hint]').textContent=!available.length?'Your garden is full. Remove a tray to make space.':pointToTool?'First, select Add tray.':'Select Add tray to place another tray.';
  }
  if(intro && choosing && available.length)find('[data-hint]').textContent=moveFrom?'Choose a new spot for this tray.':'Now select an open spot to place your tray.';
  find('.play-label').textContent=choosing?(available.length?'Pick a spot':'No open mounts'):'Your garden';
  if(find('[data-undo]'))find('[data-undo]').disabled=!previous.length;
  if(find('[data-redo]'))find('[data-redo]').disabled=!next.length;
  if(find('[data-crop-label]'))find('[data-crop-label]').hidden=!['build','plant'].includes(tool);
  if(find('[data-finishes]'))find('[data-finishes]').hidden=!['build','paint'].includes(tool);
  for(const b of builder.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed',String(tool===b.dataset.tool));
  for(const b of builder.querySelectorAll('[data-colour]')) b.setAttribute('aria-pressed',String(colour===b.dataset.colour));
  renderTargets();
  find('[data-inventory]').textContent=garden.size+' '+(garden.size===1?'tray':'trays');
  find('[data-inventory]').parentElement.setAttribute('aria-label','Whole garden parts');
  const posts=[...assembly.parts.values()].filter(p=>p.type==='post').length;
  const collars=[...assembly.parts.values()].filter(p=>p.type==='collar').length;
  const guides=[...assembly.parts.values()].filter(p=>p.type==='rail' || p.type==='arm').length;
  if(find('[data-structure]'))find('[data-structure]').textContent=posts+' post sections'+(guides?' · '+guides+' side guides':'')+(collars?' · '+collars+' mid-post clips':'');
  if(assembly.invalid.size)find('[data-hint]').textContent='This saved garden needs support. Add a frame beneath the unsupported trays or move them.';
  updateCropPhoto();updatePlanting();

  if(embedded){
    find('[data-hint]').textContent=tool==='remove'?'Tap a tray to remove it. Shared supports stay in place.':'Tap beside a post for a half shelf. Drag sideways to rotate. Swipe up or down to scroll.';
    const editor=!builder.hidden && document.querySelector('.studio-foot a');
    if(editor){
      const fits=[...garden.keys()].every(k=>+k.split(',')[2]<height);
      editor.textContent=fits?'Edit & price this design →':'Open separate tray editor';
      editor.href='builder.html?editor=trays#builder';
      if(fits && garden.size){
        const url=new URL('builder.html',location.href);
        url.searchParams.set('garden',btoa(JSON.stringify({version:1,revision,columns,rows,frame:'minimal',trays:[...garden]})));
        url.searchParams.set('view',String(rotation));url.searchParams.set('tilt',String(elevation));editor.href=url.href;
      }
    }
  }
  const continuation=find('[data-continue]');
  if(continuation){
    const url=new URL('builder.html',location.href);
    url.searchParams.set('garden',btoa(JSON.stringify({version:1,revision,columns,rows,frame:shared?.frame || 'minimal',trays:[...garden]})));
    url.searchParams.set('view',String(rotation));url.searchParams.set('tilt',String(elevation));
    continuation.href=url.href;
  }

  draw();
}
if(setup && Object.hasOwn(presets,setup)){
  save();
  const url=new URL(location.href);
  url.searchParams.delete('setup');
  history.replaceState(history.state,'',url);
}
find('.playground').hidden=false;
refresh(); new ResizeObserver(draw).observe(world);
if(intro)save();
if(embedded){
  builder.addEventListener('studio-refresh',()=>{resetPlacement();tool='build';refresh();});
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    garden=readGarden();restoreAngle();cameraTurn.reset(rotation,elevation);previous.length=next.length=0;
    resetPlacement();tool='build';refresh();
  });
}
find('[data-review]')?.addEventListener('click',()=>{carried=null;carryMotion=null;draw();},true);
find('[data-review]')?.addEventListener('click',()=>{if(!garden.size){find('[data-hint]').textContent='Place a tray to take your garden to the storefront.';return;}try{addGarden({version:1,revision,columns,rows,frame:shared?.frame || 'minimal',trays:[...garden]});}catch{find('[data-hint]').textContent='Could not save this garden. Check browser storage or remove a saved garden.';}});
if(shared){
  if(!intro && new URLSearchParams(location.search).has('view'))find('[data-editor-intro]').textContent='Your garden is open in the full editor. Choose Plant or Colour, then select a tray.';
  save();
  try{sessionStorage.setItem('mycelis-frame-mode',shared.frame);}catch{}
  const url=new URL(location.href);url.searchParams.delete('garden');url.searchParams.delete('review');history.replaceState(history.state,'',url);
}else if(shared===false)find('[data-hint]').textContent='This shared design could not be loaded. Your current garden is shown.';
