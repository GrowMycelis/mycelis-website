import { solve, unsupported, size as side, height as levels } from './tray-structure.js?v=2';
import { drawTray, finishes, photoClusters } from './bench-scene.js?v=5';

const builder = document.querySelector('#builder');
const find = selector => builder.querySelector(selector);
const crops = [
  ['Broccoli for Micros','broccoli',88,40,1,1],
  ['Radish Rambo','radish-rambo',315,34,1.15,1,'#b6899d'],
  ['Tasty Tendrils Pea','tasty-tendrils-pea',90,44,1.5,1.15],
  ['Dark Dragon Pak Choi','micro-pak-choy',101,32,.92,1],
  ['Purple Kohlrabi','kohlrabi-purple',86,33,1.1,.95,'#ae779e'],
  ['Moss Curled Cress','cress-moss',81,48,1,1.28],
  ['Sunflower','sunflower',87,40,1.3,1.24],
  ['Coriander Picante','coriander-picante',99,43,1.06,1.35],
  ['Basil Sweet Genovese','sweet-genovese-basil',96,42,.91,1.1],
  ['Bull’s Blood Beet','bulls-blood-beet',341,43,1.2,1.5,'#b96378'],
  ['Spinach Santana F1','santana-spinach',97,43,1.08,1.45],
  ['Amaranth Garnet Red','garnet-red-amaranth',332,56,1.17,1.3,'#ae536e']
].map(([name,slug,hue,saturation,height,length,stem='#c4c8a4'])=>({name,slug,hue,saturation,height,length,stem}));


const key = (x,y,z) => [x,y,z].join(',');

const tile = (x,y,z,crop='broccoli',finish='chalk') => [key(x,y,z),{crop,finish}];
const presets = {
  starter:[tile(1,1,0),tile(2,1,0)],
  expanded:[tile(1,1,0),tile(2,1,0),tile(1,2,0,''),tile(2,2,0,'')],
  trays:[tile(1,1,0,''),tile(2,1,0,'')],
  playground:[tile(1,1,0,'broccoli'),tile(1,2,0,'radish-rambo','clay'),tile(2,1,1,'tasty-tendrils-pea','sage')]
};
const storage = 'mycelis-baseplate-1';
const defaultSize=4;
let columns=defaultSize, rows=defaultSize;
const cropById = new Map(crops.map(c=>[c.slug,c]));
function readGarden() {
  try {
    const snapshot=JSON.parse(sessionStorage.getItem(storage));
    const saved=snapshot?snapshot.trays:JSON.parse(sessionStorage.getItem('mycelis-playground-1'));
    const w=snapshot?snapshot.columns:defaultSize, h=snapshot?snapshot.rows:defaultSize;
    if([w,h].every(n=>Number.isInteger(n) && n>=1 && n<=side) && Array.isArray(saved) &&
      saved.length<=w*h*(2*levels-1) && saved.every(([pos,t])=>{
        if(!/^[0-4],[0-4],(?:[0-3]|[0-2]\.5)$/.test(pos))return false;
        const [x,y]=pos.split(',').map(Number);
        return x<w && y<h && Object.hasOwn(finishes,t.finish) && (!t.crop || cropById.has(t.crop));
      })){
      columns=w;rows=h;return new Map(saved);
    }
    const old = JSON.parse(sessionStorage.getItem('mycelis-bench-preview-v1'));
    if (old && Number.isInteger(old.pairs) && old.pairs>=1 && old.pairs<=4)
      return new Map(Array.from({length:old.pairs*2},(_,i)=>tile(i%defaultSize,Math.floor(i/defaultSize),0,old.kit==='starter' && i<2 && cropById.has(old.variety)?old.variety:'',Object.hasOwn(finishes,old.finishes?.[i])?old.finishes[i]:'chalk')));
  } catch { /* Storage is optional. */ }
  return new Map(presets.playground);
}
const setup = new URLSearchParams(location.search).get('setup');
let garden = setup && Object.hasOwn(presets,setup) ? new Map(presets[setup]) : readGarden();
let overview=false;
let level=0, rotation=0, tool='build', colour='sage', hover=null;
const previous=[], next=[];
let moveFrom=null, drag=null, camera=null;
const heightName=z=>Number.isInteger(z)?String(z+1):(Math.floor(z)+1)+'½';
const canvas=find('canvas'), ctx=canvas.getContext('2d'), world=find('.play-world');
const targets=find('.play-targets'), select=find('[data-crop]');
select.add(new Option('Empty tray',''));
for(const crop of crops) select.add(new Option(crop.name,crop.slug));
select.value='broccoli';
const buttons=[];
for(let y=0;y<side;y++) for(let x=0;x<side;x++){
  const button=document.createElement('button');
  button.type='button';
  button.className='play-point';
  button.onclick=()=>apply(x,y);
  button.onpointerenter=()=>{hover=[x,y]; draw();};
  button.onpointerleave=()=>{hover=null; draw();};
  button.onfocus=button.onpointerenter;
  button.onblur=button.onpointerleave;
  targets.append(button); buttons.push({x,y,button});
}
for(const [name,finish] of Object.entries(finishes)){
  const b=document.createElement('button'); b.type='button'; b.dataset.colour=name;
  b.setAttribute('aria-label',name); b.title=name; b.style.setProperty('--sample',finish.rim);
  b.onclick=()=>{colour=name; refresh();}; find('.swatch-row').append(b);
}
function snapshot(){return {columns,rows,garden:new Map(garden)};}
function remember(){
  previous.push(snapshot()); if(previous.length>60) previous.shift();
  next.length=0;
}
function save(){try{sessionStorage.setItem(storage,JSON.stringify({columns,rows,trays:[...garden]}));}catch{}}
let motion=null,frame;
function apply(x,y){
  if(overview)return;
  const pos=key(x,y,level), old=garden.get(pos);
  if(tool==='move' || (tool==='build' && old)){
    if(old){moveFrom=moveFrom===pos?null:pos;tool='move';refresh();return;}
    if(moveFrom) dropAt(x,y,level,moveFrom);
    return;
  }
  if(tool==='build'){dropAt(x,y,level,null);return;}
  if(!old || (tool==='remove' && !canRemove(pos)))return;
  const value=tool==='plant'?{...old,crop:select.value}:{...old,finish:colour};
  if(tool!=='remove' && old?.crop===value.crop && old?.finish===value.finish) return;
  remember();
  if(tool==='remove') garden.delete(pos); else garden.set(pos,value);
  motion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{pos,old,tool,start:performance.now()};
  save(); refresh();
  find('[data-bench-status]').textContent=find('[data-inventory]').textContent+'. '+find('[data-structure]').textContent;
}
function travel(from,to){
  if(!from.length)return;
  moveFrom=null;to.push(snapshot());({columns,rows,garden}=from.pop());
  motion=null;save();refresh();
}
find('[data-undo]').onclick=()=>travel(previous,next);
find('[data-redo]').onclick=()=>travel(next,previous);
find('[data-turn]').onclick=()=>{rotation=(rotation+1)%4; refresh();};
find('[data-up]').onclick=()=>{overview=false;level=Math.min(level+.5,levels-1);refresh();};
find('[data-down]').onclick=()=>{overview=false;level=Math.max(level-.5,0);refresh();};
for(const b of builder.querySelectorAll('[data-tool]')) b.onclick=()=>{moveFrom=null;overview=false;tool=b.dataset.tool;refresh();};
select.onchange=()=>{updateCropPhoto();draw();};
document.querySelectorAll('[data-preset]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();moveFrom=null;remember();columns=rows=defaultSize;garden=new Map(presets[a.dataset.preset]);overview=false;level=0;motion=null;save();refresh();builder.scrollIntoView();find('[data-turn]').focus({preventScroll:true});
});
find('[data-overview]').onclick=()=>{overview=!overview;moveFrom=null;hover=null;refresh();};
const sprites=new Map(), photographs=new Map();
function foliage(slug){
  if(!slug)return null;
  if(!photographs.has(slug)){
    photographs.set(slug,null);
    const image=new Image();
    image.onload=()=>{
      photographs.set(slug,photoClusters(image,slug));
      for(const id of sprites.keys()) if(id.startsWith(slug+'/')) sprites.delete(id);
      draw();
    };
    image.src='assets/virelis/varieties/greens/'+slug+'.webp';
  }
  return photographs.get(slug);
}
function sprite(t,i){
  const id=[t.crop,t.finish,i%2].join('/');
  if(!sprites.has(id)){
    const c=document.createElement('canvas');c.width=c.height=400;
    const brush=c.getContext('2d');brush.setTransform(2.5,0,0,2.5,200,212);
    drawTray(brush,false,Boolean(t.crop),cropById.get(t.crop),i%2,finishes[t.finish],foliage(t.crop));
    if(sprites.size>40)sprites.delete(sprites.keys().next().value);
    sprites.set(id,c);
  }
  return sprites.get(id);
}
function rotated(x,y){
  x-=(columns-1)/2;y-=(rows-1)/2;
  for(let i=0;i<rotation;i++) [x,y]=[-y,x];
  return [x,y];
}
const ca=Math.cos(-.48), sa=Math.sin(-.48);
function projection(x,y,z){
  const [a,b]=rotated(x,y);
  return [(ca*a-sa*b)*113,(sa*a+ca*b)*63-z*82];
}
let assembly, transitions=new Map();
const frameMode=find('[data-frame-mode]');
try { if(sessionStorage.getItem('mycelis-frame-mode')==='perimeter') frameMode.value='perimeter'; } catch {}
frameMode.onchange=()=>{
  try { sessionStorage.setItem('mycelis-frame-mode',frameMode.value); } catch {}
  refresh();
};
function allowed(candidate){
  for(const pos of unsupported(candidate)){
    if(!assembly.invalid.has(pos)) return false;
  }
  return true;
}
const widthInput=find('[data-columns]'), depthInput=find('[data-rows]');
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
  remember();({columns,rows,garden}=resizePlan);moveFrom=null;hover=null;motion=null;
  save();refresh();
  find('[data-bench-status]').textContent='Baseplate resized to '+columns+' by '+rows+'.'+(turned?' Trays turned to fit.':'');
}
find('[data-resize-apply]').onclick=applyFootprint;
find('[data-resize-cancel]').onclick=()=>{refresh();widthInput.focus();};
function canRemove(pos){
  const candidate=new Map(garden);
  candidate.delete(pos);
  return allowed(candidate);
}
function validDrop(x,y,z,source){
  const target=key(x,y,z);
  if(x<0 || x>=columns || y<0 || y>=rows || garden.has(target) || (source && !garden.has(source))) return false;
  const layout=new Map(garden);
  const tray=source?layout.get(source):{crop:select.value,finish:colour};
  if(source)layout.delete(source);
  layout.set(target,tray);
  return allowed(layout);
}
function dropAt(x,y,z,source){
  if(!validDrop(x,y,z,source))return;
  const pos=key(x,y,z), tray=source?garden.get(source):{crop:select.value,finish:colour};
  remember();
  if(source)garden.delete(source);
  garden.set(pos,tray);
  level=z;moveFrom=null;hover=null;
  motion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{pos,tool:'build',start:performance.now()};
  save();refresh();
  find('[data-bench-status]').textContent='Tray '+(source?'moved':'placed')+' at level '+heightName(z)+', column '+(x+1)+', row '+(y+1)+'.';
}
const note=find('[data-snap]');
function startDrag(e){
  if(drag || overview || !e.isPrimary || e.button!==0)return;
  swallowedClick=null;
  const owner=e.target.closest('.tray-handle,[data-tool="build"]');
  if(!owner || owner.hidden)return;
  drag={owner,id:e.pointerId,source:owner.dataset.pos || null,startX:e.clientX,startY:e.clientY,active:false};
  owner.setPointerCapture(e.pointerId);
}
function dragMounts(source){
  const mounts=[];
  // Show the editing plane and nearby clip points on existing frames.
  const heights=[level];
  if(Number.isInteger(level)){
    if(level>0)heights.push(level-.5);
    if(level<levels-1)heights.push(level+.5);
  }
  for(const z of heights)for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
    if(!validDrop(x,y,z,source))continue;
    const [u,v]=projection(x,y,z);
    mounts.push({x,y,z,u,v});
  }
  return mounts;
}
function trackDrag(e){
  if(!drag || drag.id!==e.pointerId || !camera)return;
  if(!drag.active){
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6)return;
    drag.active=true;
    drag.mounts=dragMounts(drag.source);
    const remaining=new Map(garden);
    remaining.delete(drag.source);
    drag.shafts=drag.source?solve(remaining).shafts:assembly.shafts;
    drag.tray=drag.source?garden.get(drag.source):{crop:select.value,finish:colour};
    world.classList.add('is-dragging');hover=null;
  }
  const rect=world.getBoundingClientRect(), {ox,oy,scale}=camera;
  const left=e.clientX-rect.left, top=e.clientY-rect.top;
  drag.inside=left>=0 && top>=0 && left<=rect.width && top<=rect.height;
  drag.u=(left-ox)/scale;drag.v=(top-oy)/scale;drag.snap=null;
  let best=Math.min(30,Math.max(14,scale*28));
  if(drag.inside)for(const m of drag.mounts){
    const distance=Math.hypot(m.u-drag.u,m.v-drag.v)*scale;
    if(distance<best){drag.snap=m;best=distance;}
  }
  const snap=drag.snap;
  const message=snap?'Release to '+(Number.isInteger(snap.z)?'place':'clip')+' · Level '+heightName(snap.z):
    drag.mounts.length?'Drag to a highlighted mount':'No available mounts at this height';
  if(note.textContent!==message)note.textContent=message;
  note.hidden=false;draw();
}
function drawDrag(brush){
  const {snap,mounts,inside,u,v,tray}=drag;
  const scale=camera.scale;
  for(const m of mounts){
    const selected=m===snap;
    brush.beginPath();brush.arc(m.u,m.v,(selected?10:4)/scale,0,2*Math.PI);
    brush.fillStyle=selected?'#314e37':Number.isInteger(m.z)?'#f7f6ec':'#bf8d51';
    brush.fill();brush.lineWidth=(selected?2:1.4)/scale;brush.strokeStyle=selected?'#fff':'#53654c';brush.stroke();
  }
  if(!inside)return;
  const cx=snap?snap.u:u, cy=snap?snap.v:v;
  brush.save();
  if(snap){
    if(!Number.isInteger(snap.z)){
      // Show exactly which existing shafts receive the mid-height clips.
      for(const dx of [0,1])for(const dy of [0,1]){
        if(!drag.shafts[snap.z].has([snap.x+dx,snap.y+dy].join(',')))continue;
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
  brush.globalAlpha=snap ? .84 : .48;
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
  if(drag.active)trackDrag(e);
  finishDrag(true);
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
  if(moveFrom){moveFrom=null;refresh();}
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
find('[data-light-move]').onclick=()=>{
  const move=suggestedMove();
  if(!move) return;
  const {tray,x,y}=move;
  remember();
  garden.delete(tray.pos);
  garden.set(key(x,y,tray.z),tray.t);
  overview=false;moveFrom=null;level=tray.z;
  motion=null;
  save();
  refresh();
  (assembly.covered.length ? find('#light-check') : find('[data-undo]')).focus({preventScroll:true});
};
function updateLightCheck(){
  const count=assembly.covered.length;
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
  advice.textContent=move?'A tray directly overhead and neighbours on three or more sides may leave little daylight. Try an open column.':'Stagger the levels or consider a light beneath the upper tray.';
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
  const extentX=Math.max(...outline.map(([x])=>Math.abs(x)));
  const extentY=Math.max(...outline.map(([,y])=>Math.abs(y)));
  let scale=Math.min((w-20)/(extentX*2+25),(h-15)/(extentY*2+76),2.6);
  const plane=overview?0:level;
  let ox=w/2,oy=h/2+(18+plane*82)*scale;
  if(overview && assembly.pieces.length){
    const points=assembly.pieces.map(p=>projection(p.x,p.y,p.z));
    const left=Math.min(-extentX,...points.map(p=>p[0]-78)), right=Math.max(extentX,...points.map(p=>p[0]+78));
    const top=Math.min(-extentY,...points.map(p=>p[1]-83));
    const bottom=extentY+8;
    scale=Math.min(w*.91/(right-left),h*.88/(bottom-top),3.3);
    ox=(w-(right+left)*scale)/2; oy=(h-(top+bottom)*scale)/2;
  }
  camera={ox,oy,scale};
  ctx.translate(ox,oy);ctx.scale(scale,scale);
  if(overview || !level){
    ctx.save();
    function plateFace(offset,fill){
      ctx.beginPath();
      outline.forEach(([x,y],i)=>i?ctx.lineTo(x,y+offset):ctx.moveTo(x,y+offset));
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    }
    ctx.shadowColor='rgba(46,54,41,.24)';ctx.shadowBlur=8*scale;ctx.shadowOffsetY=4*scale;
    plateFace(4,'#929d83');ctx.shadowColor='transparent';
    for(let i=0;i<outline.length;i++){
      const [ax,ay]=outline[i], [bx,by]=outline[(i+1)%outline.length];
      ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineTo(bx,by+4);ctx.lineTo(ax,ay+4);
      ctx.closePath();ctx.fillStyle=i%2?'#99a58e':'#a4af99';ctx.fill();
    }
    const surface=ctx.createLinearGradient(-extentX,-extentY,extentX,extentY);
    surface.addColorStop(0,'#e1e6d8');surface.addColorStop(1,'#c6cfba');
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
    for(const [i,j] of faces)face([base[i],base[j],cap[j],cap[i]],post?(i%2?'#b79c7c':'#927658'):(i%2?'#666f62':'#424a42'));
    face(cap,post?'#ccba9e':'#929a8b');
  }
  {

    for(const p of assembly.pieces){
      if(!overview && p.z!==level)continue;
      const [x,y]=projection(p.x,p.y,plane);
      ctx.save();ctx.translate(x+4,y+4);ctx.scale(1,.48);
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
  for(let floor=0;floor<=levels-1;floor+=.5){
    const members=[...assembly.parts.values(),...[...transitions.values()].filter(t=>!t.enter).map(t=>t.part)];
    for(const part of members){
      if(part.b[2]!==floor) continue;
      const tween=transitions.get(part.key);
      let fraction=1;
      if(tween){
        const time=Math.min(1,(performance.now()-tween.start)/200);
        fraction=tween.enter?time:1-time;
        if(time>=1) transitions.delete(part.key);
      }
      if(!overview && (floor!==level || part.type==='post')) continue;
      const end=part.a.map((v,i)=>v+(part.b[i]-v)*fraction);
      ctx.save();
      ctx.globalAlpha=fraction;
      const post=part.type==='post';
      if(part.type==='collar')boxMember(part.a,end,true,.07);
      else boxMember(part.a,end,post);
      if(post && fraction>.95){
        const [x,y,z]=end;
        boxMember([x,y,z-.085],[x,y,z],true,.055);
      }
      ctx.restore();
    }
    if(!overview && floor!==level) continue;
    for(const p of pieces.filter(p=>p.z===floor).sort((a,b)=>projection(a.x,a.y,0)[1]-projection(b.x,b.y,0)[1])){
      const {x,y,z}=p;
      ctx.save();
      if(drag?.active && p.pos===drag.source)ctx.globalAlpha=.24;

      const [cx,cy]=projection(x,y,z);
      let lift=0;
      if(p.pos===motion?.pos){lift=motion.tool==='remove'?progress*12:(1-progress)**2*18; if(motion.tool==='remove')ctx.globalAlpha*=1-progress;}
      ctx.drawImage(sprite(p.t,x+y),cx-80,cy-84.8-lift,160,160);
      ctx.restore();
    }
  }
  // Draw markers after all tiers so a tray above cannot hide the feedback.
  for(const {x,y,z} of assembly.covered){
    if(!overview && z!==level)continue;
    const [cx,cy]=projection(x,y,z);
    const r=Math.min(13,6/scale+3);
    ctx.fillStyle='#ffe2a1';ctx.strokeStyle='#775119';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(cx,cy+20,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#52360c';ctx.font='bold '+(r*1.55)+'px system-ui';ctx.textAlign='center';
    ctx.fillText('☀',cx,cy+20+r*.52);
  }
  for(const {x,y,button} of buttons){
    const [cx,cy]=projection(x,y,level);
    if(button.classList.contains('tray-handle')){
      button.style.setProperty('--tray-width',110*scale+'px');
      button.style.setProperty('--tray-height',75*scale+'px');
    }
    button.style.left=(ox+cx*scale)+'px'; button.style.top=(oy+cy*scale)+'px';
  }
  if(!drag?.active && !overview && hover && tool==='build' && validDrop(...hover,level,null)){
    const [cx,cy]=projection(...hover,level);ctx.globalAlpha=.30;ctx.drawImage(sprite({crop:select.value,finish:colour},0),cx-80,cy-84.8,160,160);ctx.globalAlpha=1;
  }
  if(!overview && !Number.isInteger(level)){
    for(const node of assembly.shafts[level]){
      const [x,y]=node.split(',').map(Number).map(v=>v-.5);
      ctx.save();ctx.globalAlpha=.55;
      boxMember([x,y,level-.18],[x,y,level+.18],true);
      ctx.restore();
    }
  }
  if(drag?.active) drawDrag(ctx);
  if(progress===1) motion=null;
  cancelAnimationFrame(frame);
  if(motion || transitions.size) frame=requestAnimationFrame(draw);
}
function updateCropPhoto(){
  const img=find('[data-crop-image]');
  img.hidden=!select.value;
  if(select.value) img.src='assets/virelis/varieties/greens/'+select.value+'.webp';
}
function updatePlanting(){
  const list=find('[data-planting]');
  list.hidden=!overview;
  find('[data-tools-title]').textContent=overview?'Your planting':'Toolbox';
  find('.tool-list').hidden=overview;
  find('.play-bar').hidden=overview;
  find('[data-hint]').hidden=overview;
  find('[data-base-size]').hidden=overview;
  find('.play-tools details').hidden=overview;
  if(!overview)return;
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
function refresh(){
  if(drag)finishDrag(false);
  resizePlan=null;find('[data-resize-confirm]').hidden=true;
  widthInput.value=columns;depthInput.value=rows;
  const oldParts=assembly?.parts;
  assembly=solve(garden,frameMode.value==='perimeter');
  if(oldParts && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const start=performance.now();
    for(const [key,part] of oldParts) if(!assembly.parts.has(key)) transitions.set(key,{part,start,enter:false});
    for(const [key,part] of assembly.parts) if(!oldParts.has(key)) transitions.set(key,{part,start,enter:true});
  }
  updateLightCheck();
  const hints={build:'Drag Place tray into the garden, or drag an existing tray to move it. You can also tap +.',move:moveFrom?'Choose a height and tap a mount for this tray.':'Drag a tray, or tap one to pick it up.',plant:'Pick a seed mat, then tap a tray on this level.',paint:'Pick a colour, then tap a tray on this level.',remove:'Tap a tray to remove it. Its neighbours keep their supports.'};
  find('[data-hint]').textContent=hints[tool];
  find('[data-level]').textContent='Level '+heightName(level);
  find('[data-up]').disabled=level===levels-1;find('[data-down]').disabled=!level;
  find('[data-undo]').disabled=!previous.length;find('[data-redo]').disabled=!next.length;
  find('[data-crop-label]').hidden=overview || !['build','plant'].includes(tool);
  find('[data-finishes]').hidden=overview || !['build','paint'].includes(tool);
  for(const b of builder.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed',String(tool===b.dataset.tool));
  for(const b of builder.querySelectorAll('[data-colour]')) b.setAttribute('aria-pressed',String(colour===b.dataset.colour));
  for(const {x,y,button} of buttons){
    const t=garden.get(key(x,y,level));
    const pos=key(x,y,level);
    const placing=tool==='build' || tool==='move';
    const landing=!t && (tool==='build' || moveFrom) && validDrop(x,y,level,tool==='move'?moveFrom:null);
    button.hidden=overview || (!t && (!placing || !landing));
    button.classList.toggle('tray-handle',Boolean(t) && placing);
    button.classList.toggle('picked',moveFrom===pos);
    button.dataset.pos=pos;
    button.dataset.occupied=String(Boolean(t));
    button.disabled=tool==='remove' && Boolean(t) && !canRemove(pos);
    button.title=button.disabled?'Remove the dependent upper trays first':'';
    button.textContent=placing?(t?'↔':'+'):tool==='remove'?'−':'●';
    const action=placing?(t?'Move tray':moveFrom?'Move tray here':'Place tray'):tool;
    button.setAttribute('aria-label',action+' at column '+(x+1)+', row '+(y+1)+', level '+(level+1));
  }
  find('[data-inventory]').textContent=garden.size+' '+(garden.size===1?'tray':'trays');
  find('[data-inventory]').parentElement.setAttribute('aria-label','Whole garden parts');
  const posts=[...assembly.parts.values()].filter(p=>p.type==='post').length;
  const collars=[...assembly.parts.values()].filter(p=>p.type==='collar').length;
  find('[data-structure]').textContent=posts+' post sections · '+(assembly.parts.size-posts-collars)+' docking rails'+(collars?' · '+collars+' mid-post clips':'');
  const visible=buttons.filter(({button})=>!button.hidden && button.dataset.occupied==='false').length;
  if(assembly.invalid.size) find('[data-hint]').textContent='This saved layout has unsupported upper trays. Add a supporting level below or remove those trays.';
  else if((tool==='build'||tool==='move') && !Number.isInteger(level)) find('[data-hint]').textContent=visible?'Clip a tray midway along a pair of posts. Outer feet are added as needed.':'A half-height shelf needs a raised tray beside it and room for its outer feet.';
  else if(tool==='build' && !visible && level>1) find('[data-hint]').textContent='Build on the level below to support all four corners here.';
  else if(tool==='remove') find('[data-hint]').textContent='Remove upper trays first where a lower tray supports them.';
  updateCropPhoto();updatePlanting();
  find('[data-view-label]').textContent=overview?'Assembled garden':'Editing level '+heightName(level);
  find('[data-overview]').textContent=overview?'Back to editing':'See whole garden';
  find('[data-overview]').setAttribute('aria-pressed',String(overview));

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
