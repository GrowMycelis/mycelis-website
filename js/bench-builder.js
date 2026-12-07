import { solve, unsupported, size as side, height as levels } from './tray-structure.js?v=1';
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
const storage = 'mycelis-playground-1';
const cropById = new Map(crops.map(c=>[c.slug,c]));
function readGarden() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storage));
    if (Array.isArray(saved) && saved.length <= side*side*levels && saved.every(([pos,t])=>
      /^[0-3],[0-3],[0-3]$/.test(pos) && Object.hasOwn(finishes,t.finish) && (!t.crop || cropById.has(t.crop)))) return new Map(saved);
    const old = JSON.parse(sessionStorage.getItem('mycelis-bench-preview-v1'));
    if (old && Number.isInteger(old.pairs) && old.pairs>=1 && old.pairs<=4)
      return new Map(Array.from({length:old.pairs*2},(_,i)=>tile(i%side,Math.floor(i/side),0,old.kit==='starter' && i<2 && cropById.has(old.variety)?old.variety:'',Object.hasOwn(finishes,old.finishes?.[i])?old.finishes[i]:'chalk')));
  } catch { /* Storage is optional. */ }
  return new Map(presets.playground);
}
const setup = new URLSearchParams(location.search).get('setup');
let garden = setup && Object.hasOwn(presets,setup) ? new Map(presets[setup]) : readGarden();
let overview=false;
let level=0, rotation=0, tool='build', colour='sage', hover=null;
const previous=[], next=[];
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
function remember(){
  previous.push(new Map(garden)); if(previous.length>60) previous.shift();
  next.length=0;
}
function save(){try{sessionStorage.setItem(storage,JSON.stringify([...garden]));}catch{}}
let motion=null,frame;
function apply(x,y){
  if(overview)return;
  const pos=key(x,y,level), old=garden.get(pos);
  if(tool==='build' ? old : !old) return;
  if((tool==='build'||tool==='remove') && !canChange(pos,tool==='remove')) return;
  const value=tool==='build'?{crop:select.value,finish:colour}:tool==='plant'?{...old,crop:select.value}:{...old,finish:colour};
  if(tool!=='remove' && old?.crop===value.crop && old?.finish===value.finish) return;
  remember();
  if(tool==='remove') garden.delete(pos); else garden.set(pos,value);
  motion=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{pos,old,tool,start:performance.now()};
  save(); refresh();
  find('[data-bench-status]').textContent=find('[data-inventory]').textContent+'. '+find('[data-structure]').textContent;
}
function travel(from,to){if(!from.length)return; to.push(garden); garden=from.pop(); motion=null; save(); refresh();}
find('[data-undo]').onclick=()=>travel(previous,next);
find('[data-redo]').onclick=()=>travel(next,previous);
find('[data-turn]').onclick=()=>{rotation=(rotation+1)%4; refresh();};
find('[data-up]').onclick=()=>{overview=false;level=Math.min(level+1,levels-1);refresh();};
find('[data-down]').onclick=()=>{overview=false;level=Math.max(level-1,0);refresh();};
for(const b of builder.querySelectorAll('[data-tool]')) b.onclick=()=>{overview=false;tool=b.dataset.tool;refresh();};
select.onchange=()=>{updateCropPhoto();draw();};
document.querySelectorAll('[data-preset]').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault(); remember();garden=new Map(presets[a.dataset.preset]);overview=false;level=0;motion=null;save();refresh();builder.scrollIntoView();find('[data-turn]').focus({preventScroll:true});
});
find('[data-overview]').onclick=()=>{overview=!overview;hover=null;refresh();};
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
  for(let i=0;i<rotation;i++) [x,y]=[side-1-y,x];
  return [x,y];
}
const ca=Math.cos(-.48), sa=Math.sin(-.48);
function projection(x,y,z){
  const [a,b]=rotated(x,y);
  return [(ca*(a-1.5)-sa*(b-1.5))*113,(sa*(a-1.5)+ca*(b-1.5))*63-z*82];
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
function canChange(pos,remove){
  const candidate=new Map(garden);
  if(remove) candidate.delete(pos); else candidate.set(pos,{crop:'',finish:'chalk'});
  return allowed(candidate);
}
function suggestedMove() {
  // Move a planted tray first. A wholly empty column also keeps lower trays clear.
  const tray=assembly.covered.find(piece=>piece.t.crop) || assembly.covered[0];
  if(!tray) return null;
  const occupied=new Set(assembly.pieces.map(piece=>piece.x+','+piece.y));
  let nearest=null, distance=Infinity;
  for(let y=0;y<side;y++) for(let x=0;x<side;x++){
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
  overview=false;level=tray.z;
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
  let scale=Math.min((w-20)/620,(h-15)/375);
  const plane=overview?0:level;
  let ox=w/2,oy=h/2+(18+plane*82)*scale;
  if(overview && assembly.pieces.length){
    const points=assembly.pieces.map(p=>projection(p.x,p.y,p.z));
    const left=Math.min(...points.map(p=>p[0]))-78, right=Math.max(...points.map(p=>p[0]))+78;
    const top=Math.min(...points.map(p=>p[1]))-83;
    const bottom=Math.max(...assembly.pieces.map(p=>projection(p.x,p.y,0)[1]))+56;
    scale=Math.min(w*.91/(right-left),h*.88/(bottom-top),3.3);
    ox=(w-(right+left)*scale)/2; oy=(h-(top+bottom)*scale)/2;
  }
  ctx.translate(ox,oy);ctx.scale(scale,scale);
  function line(a,b,ink,width){
    ctx.beginPath();ctx.moveTo(...projection(...a));ctx.lineTo(...projection(...b));ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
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
  function grid(z,ink){
    for(let i=-.5;i<=side-.5;i++){line([i,-.5,z],[i,side-.5,z],ink,1.4);line([-.5,i,z],[side-.5,i,z],ink,1.4);}
  }
  if(!overview){
  ctx.beginPath();
  for(const [i,corner] of [[-.5,-.5],[side-.5,-.5],[side-.5,side-.5],[-.5,side-.5]].entries()){
    const point=projection(...corner,plane);
    if(i===0)ctx.moveTo(...point); else ctx.lineTo(...point);
  }
  ctx.closePath();ctx.fillStyle=overview?'#dfd9cd':'#f0ede4';ctx.shadowColor='#695d4d55';ctx.shadowBlur=9;ctx.shadowOffsetY=4;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  grid(plane,'#ccc8bc');
  }else{
    for(const p of assembly.pieces){
      const [x,y]=projection(p.x,p.y,0);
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
  for(let floor=0;floor<levels;floor++){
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
      boxMember(part.a,end,post);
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
    button.style.left=(ox+cx*scale)+'px'; button.style.top=(oy+cy*scale)+'px';
  }
  if(!overview && hover && tool==='build'&&!garden.has(key(...hover,level)) && canChange(key(...hover,level),false)){
    const [cx,cy]=projection(...hover,level);ctx.globalAlpha=.30;ctx.drawImage(sprite({crop:select.value,finish:colour},0),cx-80,cy-84.8,160,160);ctx.globalAlpha=1;
  }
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
  const oldParts=assembly?.parts;
  assembly=solve(garden,frameMode.value==='perimeter');
  if(oldParts && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const start=performance.now();
    for(const [key,part] of oldParts) if(!assembly.parts.has(key)) transitions.set(key,{part,start,enter:false});
    for(const [key,part] of assembly.parts) if(!oldParts.has(key)) transitions.set(key,{part,start,enter:true});
  }
  updateLightCheck();
  const hints={build:'Tap a + to place a tray. Raise the level to build upwards.',plant:'Pick a seed mat, then tap a tray on this level.',paint:'Pick a colour, then tap a tray on this level.',remove:'Tap a tray to remove it. Its neighbours keep their supports.'};
  find('[data-hint]').textContent=hints[tool];
  find('[data-level]').textContent='Level '+(level+1);
  find('[data-up]').disabled=level===levels-1;find('[data-down]').disabled=!level;
  find('[data-undo]').disabled=!previous.length;find('[data-redo]').disabled=!next.length;
  find('[data-crop-label]').hidden=overview || !['build','plant'].includes(tool);
  find('[data-finishes]').hidden=overview || !['build','paint'].includes(tool);
  for(const b of builder.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed',String(tool===b.dataset.tool));
  for(const b of builder.querySelectorAll('[data-colour]')) b.setAttribute('aria-pressed',String(colour===b.dataset.colour));
  for(const {x,y,button} of buttons){
    const t=garden.get(key(x,y,level));
    button.hidden=overview || (tool==='build'?Boolean(t)||!canChange(key(x,y,level),false):!t);
    button.disabled=tool==='remove' && Boolean(t) && !canChange(key(x,y,level),true);
    button.title=button.disabled?'Remove the dependent upper trays first':'';
    button.textContent=tool==='build'?'+':tool==='remove'?'−':'●';
    button.setAttribute('aria-label',tool+' at column '+(x+1)+', row '+(y+1)+', level '+(level+1));
  }
  find('[data-inventory]').textContent=garden.size+' '+(garden.size===1?'tray':'trays');
  find('[data-inventory]').parentElement.setAttribute('aria-label','Whole garden parts');
  const posts=[...assembly.parts.values()].filter(p=>p.type==='post').length;
  find('[data-structure]').textContent=posts+' post sections · '+(assembly.parts.size-posts)+' docking rails';
  const visible=buttons.filter(({button})=>!button.hidden).length;
  if(assembly.invalid.size) find('[data-hint]').textContent='This saved layout has unsupported upper trays. Add a supporting level below or remove those trays.';
  else if(tool==='build' && !visible && level>1) find('[data-hint]').textContent='Build on the level below to support all four corners here.';
  else if(tool==='remove') find('[data-hint]').textContent='Remove upper trays first where a lower tray supports them.';
  updateCropPhoto();updatePlanting();
  find('[data-view-label]').textContent=overview?'Assembled garden':'Editing level '+(level+1);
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
