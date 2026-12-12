import {orbit} from './garden-orbit.js?v=orbit1';
const root=document.querySelector('[data-mini-studio]')||document.querySelector('#builder');
const mini=root.hasAttribute('data-mini-studio');
const asset=(key,i=0)=>new URL('../assets/garden-studio/'+key+i+'.webp',import.meta.url).href;
const names={low:'Low shelf',mid:'High shelf',arch:'Garden arch',bower:'Tall bower',plain:'Terrace',orchard:'Orchard roof',gate:'Cloister',window:'Bay window',hall:'Seed hall',spire:'Crown spire'};
const heights={low:108,mid:136,arch:190,bower:180,plain:64,orchard:154,gate:154,window:154,hall:213,spire:305};
// Each increment is a half storey. Alderwick starts with a ground terrace.
const limit=[7,10];
const boards=[Array(16).fill(0),Array(16).fill(0)];
boards[0].splice(4,4,3,1,2,3);
boards[1].splice(4,3,3,6,4);boards[1][8]=3;
const past=[[],[]];
let family=0, angle=0, mode='full';
try{
 const current=JSON.parse(sessionStorage.getItem('studio-grid-v3'));
 const old=JSON.parse(sessionStorage.getItem('studio-grid-v2'));
 const saved=current||old;
 if(Number.isInteger(saved?.angle)&&saved.angle>=0&&saved.angle<4)angle=saved.angle;
 if(saved?.family===1)family=1;
 boards.forEach((board,f)=>{
  const values=saved?.boards?.[f];
  if(Array.isArray(values)&&values.length===16&&values.every(n=>Number.isInteger(n)&&n>=0&&n<=(current?limit[f]:3+f))){
   boards[f]=!current&&f?values.map(h=>[0,1,3,4,6][h]):values;
  }
 });
}catch{}
root.innerHTML=mini?`<section class="studio" aria-label="Try the garden builder">
<div class="studio-scene"><div class="studio-row"></div></div>
<div class="studio-bar"><strong role="status"></strong><div class="studio-actions"><button data-turn>Home position</button><button data-undo>↶ Undo</button></div></div>
</section>`:`<header class="bench-heading"><p class="bench-label">Mycelis · Modular Microgreens</p><h1 id="builder-title">Grow <em>your way.</em></h1></header>
<section class="studio" aria-label="Garden designer">
<div class="studio-bar"><div class="studio-tabs"><button data-family="0">Skyline Bench</button><button data-family="1">Alderwick Village</button></div>
<div class="studio-actions"><button data-mode="full">＋ Add</button><button data-mode="remove">− Remove</button><button data-turn>Home position</button><button data-undo>↶ Undo</button></div></div>
<div class="studio-scene"><div class="studio-row"></div></div>
<div class="studio-tip"><strong role="status"></strong><span></span></div></section>
<div class="studio-foot"><span>Design preview · <a href="builder.html?editor=trays#builder">Plan individual trays and prices</a></span><a href="storefront.html#kits">Shop growing kits →</a></div>`;
const studio=root.querySelector('.studio');
const classic=document.createElement('div');
classic.dataset.classic='';
classic.innerHTML=`<div class="classic-panel" hidden>
<div class="classic-actions">
<button data-tool="build">＋ Add tray</button>
${mini?'':'<button data-tool="remove">− Remove</button>'}
<button data-turn>Home position</button><button data-undo>↶ Undo</button>
</div>
<div class="play-world" role="group" aria-label="Garden and tray positions"><canvas aria-hidden="true"></canvas><div class="play-targets"></div>
<output class="snap-note" hidden data-snap></output></div>
<div class="classic-info"><span data-hint></span><span><strong data-inventory></strong>${mini?'':'<span data-structure></span>'}</span></div>
<span class="play-label" hidden></span><span data-bench-status class="visually-hidden" role="status"></span></div>`;
classic.querySelector('.classic-panel').classList.add('playground');
const find=s=>studio.querySelector(s), scene=find('.studio-scene'), stage=find('.studio-row');
const hint=find('[role="status"]');
function assembly(board,i){
 const h=board[i], x=i%4, y=i>>2;
 if(!h)return [];
 const left=x&&board[i-1],right=x<3&&board[i+1],back=y&&board[i-4],front=y<3&&board[i+4];
 const stack=[];
 let z=0;
 function frame(k,mm){stack.push({k,z});z+=mm}
 if(!family){
  let n=h;
  while(n>3){frame('tallFrame',80);n-=2}
  frame(n===1?'low':n===2?'mid':left&&!right?'bower':'arch',0);
 }else{
  let n=h-1;
  while(n>5||n===4){frame('vaultFrame',95);n-=2}
  if(n===1)frame('galleryFrame',55);
  const roof=(left||right)&&(back||front)?'window':left||back?'gate':'orchard';
  frame(n===5?'spire':n===3?'hall':n===2?roof:'plain',0);
 }
 return stack;
}
function extent(board,i){
 const top=assembly(board,i).at(-1);
 return top?heights[top.k]+top.z*.909:0;
}
function parts(board){
 const list=[];
 board.forEach((h,i)=>{
  if(!h)return;
  const x=i%4,y=i>>2;
  for(const part of assembly(board,i))list.push({x,y,i,...part});
  if(!family)return;
  for(const [j,dx,dy] of [[i+1,1,0],[i+4,0,1]]){
   if(x+dx>=4||y+dy>=4||!board[j])continue;
   list.push({x:x+dx/2,y:y+dy/2,k:Math.min(h,board[j])>=3?'bridge':'path',turn:dy});
  }
 });
 return list;
}
function heightLabel(h){
 if(family&&h===1)return 'Ground terrace';
 const n=h-family;
 return (n>=2?Math.floor(n/2):'')+(n%2?'½':'')+(n<=2?' storey':' storeys');
}
function change(h,half=false){
 if(mode==='remove')return h-1;
 const step=half?1:2;
 return Math.min(limit[family],(family&&!h?1:h)+step);
}
const kitTurn=orbit(stage,angle,()=>draw());
const frames=new Map(),turnCanvas=document.createElement('canvas');
turnCanvas.style.cssText='width:100%;height:100%;pointer-events:none;display:block';
function frameFor(k,index){
 const src=asset(k,((index%4)+4)%4);
 if(!frames.has(src)){
  const image=new Image();image.src=src;frames.set(src,image);
 }
 return frames.get(src);
}
function draw(){
 if(studio.hidden)return;
 const board=boards[family], pitch=family?200:100;
 const view=kitTurn.position;
 const t=Math.atan(.36)+view*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
 const proj=(x,y)=>[(x-1.5)*c-(y-1.5)*s,((x-1.5)*s+(y-1.5)*c)*.418];
 const span=4*(Math.abs(c)+Math.abs(s)), envelope=4*Math.SQRT2;
 const rise=Math.max(family?315:200,...board.map((h,i)=>{
  const preview=board.slice();
  preview[i]=Math.min(limit[family],Math.max(h,change(h)));
  return extent(preview,i)+14+(Math.hypot(i%4-1.5,(i>>2)-1.5)*.418-envelope*.209)*pitch;
 }))/pitch;
 const scale=Math.min((scene.clientWidth-26)/(envelope+.2),(scene.clientHeight-32)/(envelope*.418+rise));
 const px=scale/pitch;
 const point=(x,y)=>{const [u,v]=proj(x,y);return [scene.clientWidth/2+u*scale,scene.clientHeight/2+(v+rise/2)*scale]};
 const pos=(x,y)=>{const [u,v]=point(x,y);return 'left:'+u+'px;top:'+v+'px;'};
 const diamond=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>{const [a,b]=proj(x+1.5,y+1.5);return (50+100*a/(span/4))+'% '+(50+100*b/(span*.418/4))+'%'}).join(',');
 if(kitTurn.active){
  // Reuse one drawing surface throughout the turn. Restore interactive targets at rest.
  if(turnCanvas.parentNode!==stage)stage.replaceChildren(turnCanvas);
  const dpr=Math.min(devicePixelRatio,2),w=scene.clientWidth,h=scene.clientHeight;
  if(turnCanvas.width!==Math.round(w*dpr)||turnCanvas.height!==Math.round(h*dpr)){
   turnCanvas.width=Math.round(w*dpr);turnCanvas.height=Math.round(h*dpr);
  }
  const ctx=turnCanvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  function square(x,y,r,offset,fill){
   ctx.beginPath();
   for(const [dx,dy] of [[-r,-r],[r,-r],[r,r],[-r,r]]){
    const [u,v]=point(x+dx,y+dy);ctx.lineTo(u,v+offset);
   }
   ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  square(1.5,1.5,2+3/(scale*span/4),3,'#a5b094');
  board.forEach((n,i)=>square(i%4,i>>2,.5-.8/(scale*span/4),0,n?'#cbd4ae':'#d9dfc3'));
  const models=parts(board).sort((a,b)=>proj(a.x,a.y)[1]-proj(b.x,b.y)[1]);
  for(const {x,y,k,z=0,turn=0} of models){
   const [u,v]=point(x,y),a=Math.floor(view),mix=view-a;
   const first=frameFor(k,a+turn),second=frameFor(k,a+turn+1);
   const paint=(img,opacity)=>{
    if(!img.naturalWidth||opacity<=0)return;
    ctx.globalAlpha=opacity;
    ctx.drawImage(img,u-100*px,v-(331.8+z*.909)*px,200*px,400*px);
   };
   if(first.naturalWidth&&second.naturalWidth){
    const fade=Math.max(0,Math.min(1,(mix-.22)/.56));
    paint(first,1-fade);paint(second,fade);
   }else paint(first.naturalWidth?first:second,1);
  }
  ctx.globalAlpha=1;
  return;
 }
 stage.replaceChildren();

 function tile(x,y,sz){
  const b=document.createElement('button');
  b.className='iso-cell';
  b.style.cssText=pos(x,y)+'width:'+sz+'px;height:'+sz*.418+'px;clip-path:polygon('+diamond+')';
  return b;
 }
 const pad=tile(1.5,1.5,span*scale+6);
 pad.disabled=true;pad.classList.add('iso-pad');stage.append(pad);
 const layer=document.createElement('div');layer.className='iso-models';stage.append(layer);
 function paint(values,changed=-1){
  const models=parts(values).sort((a,b)=>proj(a.x,a.y)[1]-proj(b.x,b.y)[1]);
  layer.replaceChildren(...models.map(({x,y,k,i,turn=0,z=0})=>{
   const img=new Image();img.alt='';if(mini)img.loading='lazy';img.src=asset(k,(angle+turn)%4);
   img.dataset.owner=i;img.style.cssText=pos(x,y)+'margin-top:'+(-z*.909*px)+'px;'+'width:'+200*px+'px;height:'+400*px+'px';
   if(i===changed)img.className='iso-ghost';
   return img;
  }));
 }
 paint(board);
 for(const {k,turn=0} of parts(board)){
  for(let i=0;i<4;i++)frameFor(k,i);
 }
 const title=mode==='remove'?'Remove a piece':'Tap to build';
 const idle=()=>{hint.textContent=title;paint(board)};
 if(!mini)find('.studio-tip span').textContent=mode==='remove'?'Tap a stack to lower it.':'Tap low for half a storey, high for a full one, or outside to rotate.';
 hint.textContent=title;
 board.forEach((h,i)=>{
  const x=i%4,y=i>>2;
  const next=board.slice();next[i]=change(h);
  const valid=next[i]>=0&&next[i]!==h;
  const describe=()=>next[i]?(mini?'':heightLabel(next[i])+' · ')+names[assembly(next,i).at(-1).k]:'Clear tile';
  const label=valid?describe():!h?'Empty':'Full height';
  const cell=tile(x,y,span*scale/4-1.6);
  cell.classList.toggle('filled',!!h);
  const controls=[cell];
  if(h){
   const face=document.createElement('button');
   face.className='iso-hit';
   face.style.cssText=pos(x,y)+'width:'+Math.max(25,px*85)+'px;height:'+Math.max(26,extent(board,i)*px)+'px;z-index:'+Math.round(500+100*proj(x,y)[1]);
   controls.push(face);cell.tabIndex=-1;cell.setAttribute('aria-hidden','true');
  }
  for(const b of controls){
   b.dataset.cell=i;b.dataset.height=h;
   b.setAttribute('aria-label',label+' at '+String.fromCharCode(65+x)+(y+1));
   b.disabled=!valid;
   let shown=null;
   const pick=e=>{
    const bounds=b.getBoundingClientRect();
    const half=e && e.clientY>bounds.top+bounds.height*.5;
    next[i]=change(h,half);
   };
   const preview=e=>{
    if(!valid)return;
    pick(e);
    if(shown===next[i])return;
    shown=next[i];
    hint.textContent=describe();
    cell.classList.add('aim');
    if(mode!=='remove')paint(next,i);
    else layer.querySelectorAll('img').forEach(img=>{if(img.dataset.owner===String(i))img.classList.add('iso-ghost')});
   };
   const leave=()=>{shown=null;cell.classList.remove('aim');idle()};
   b.onpointermove=e=>{if(e.pointerType!=='touch')preview(e)};
   b.onpointerleave=leave;
   b.onfocus=()=>{if(b.matches(':focus-visible'))preview()};
   b.onblur=leave;
   b.onclick=e=>{
    if(!valid)return;
    pick(e.detail?e:null);
    past[family].push(board);if(past[family].length>60)past[family].shift();
    boards[family]=next;update();hint.textContent=describe();
    if(!e.detail)find('[data-cell="'+i+'"]:not([aria-hidden])')?.focus({preventScroll:true});
   };
   stage.append(b);
  }
 });
 studio.querySelectorAll('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.family===family)));
 root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 find('[data-undo]').disabled=!past[family].length;
}
function update(turn=false,home=false){
 try{sessionStorage.setItem('studio-grid-v3',JSON.stringify({family,boards,angle}))}catch{}
 if(turn)kitTurn.move(angle,home);
 else {kitTurn.reset(angle);draw()}
}
let backgroundPress=null;
stage.tabIndex=0;
stage.setAttribute('aria-label','Tap the background or press R to rotate the plate.');
stage.addEventListener('pointerdown',e=>{
 backgroundPress=e.target===stage&&e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;
});
stage.addEventListener('pointercancel',()=>{backgroundPress=null});
function turnPlate(){
 angle=(angle+1)%4;
 update(true);
 hint.textContent=angle?'View rotated '+angle*90+'°':'Home position';
}
stage.addEventListener('click',e=>{
 const start=backgroundPress;
 backgroundPress=null;
 if(e.target===stage&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<=7)turnPlate();
});
stage.addEventListener('keydown',e=>{
 if(e.target===stage&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.toLowerCase()==='r'){
  e.preventDefault();turnPlate();
 }
});
find('.studio-bar').onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if('family' in d){family=+d.family;mode='full'}
 if('mode' in d)mode=d.mode;
 if('turn' in d){angle=0;update(true,true);return}
 if('undo' in d&&past[family].length)boards[family]=past[family].pop();
 update();
};
window.addEventListener('pageshow',event=>{
 if(!event.persisted)return;
 try{
  const saved=JSON.parse(sessionStorage.getItem('studio-grid-v3'));
  if(!saved)return;
  boards.forEach((board,i)=>{
   if(JSON.stringify(board)!==JSON.stringify(saved.boards[i])){
    boards[i]=saved.boards[i];past[i]=[];
   }
  });
  family=saved.family;angle=saved.angle||0;kitTurn.reset(angle);draw();
 }catch{}
});
new ResizeObserver(draw).observe(scene);
const shell=document.createElement('div');
shell.className='studio-switch';
studio.before(shell);
const tabs=find('.studio-tabs');
if(tabs){
 tabs.insertAdjacentHTML('afterbegin','<button data-classic-tab>Classic</button>');
 shell.append(tabs);
}
shell.append(classic,studio);
let started=false;
function showClassic(active){
 classic.hidden=!active;studio.hidden=active;
 if(tabs){
  tabs.querySelector('[data-classic-tab]').setAttribute('aria-pressed',String(active));
  tabs.querySelectorAll('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(!active&&+b.dataset.family===family)));
 }
 try{sessionStorage.setItem('studio-view-v1',active?'classic':'kits')}catch{}
 if(active){
  if(!started){
   started=true;
   import('./bench-builder.js?v=orbit1').catch(error=>{
    console.error(error);showClassic(false);
   });
  }
  else classic.dispatchEvent(new Event('studio-refresh'));
 }else{
  const editor=root.querySelector('.studio-foot a');
  if(editor){editor.href='builder.html?editor=trays#builder';editor.textContent='Plan individual trays and prices'}
  draw();
 }
}
tabs?.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-family')){family=+b.dataset.family;mode='full';update()}
 showClassic(b.hasAttribute('data-classic-tab'));
});
function restoreView(){
 let active=true;
 try{active=sessionStorage.getItem('studio-view-v1')!=='kits'}catch{}
 showClassic(active);
}
restoreView();
window.addEventListener('pageshow',e=>{if(e.persisted)restoreView()});
