const root=document.querySelector('#builder');
const asset=(key,i=0)=>new URL('../assets/garden-studio/'+key+i+'.webp',import.meta.url).href;
const names={low:'Low shelf',mid:'High shelf',arch:'Garden arch',bower:'Tall bower',plain:'Terrace',orchard:'Orchard roof',gate:'Cloister',window:'Bay window',hall:'Seed hall',spire:'Crown spire'};
const heights={low:108,mid:136,arch:190,bower:180,plain:64,orchard:154,gate:154,window:154,hall:213,spire:305};
const levels=[['low','mid','arch'],['plain','orchard','hall','spire']];
const boards=[Array(16).fill(0),Array(16).fill(0)];
boards[0].splice(4,4,3,1,2,3);
boards[1].splice(4,3,2,4,3);boards[1][8]=2;
const past=[[],[]];
let family=0, angle=0, removing=false, plan=false;
try{
 const saved=JSON.parse(sessionStorage.getItem('studio-grid-v2'));
 const old=JSON.parse(sessionStorage.getItem('studio-v1'));
 if((saved||old)?.family===1)family=1;
 boards.forEach((board,f)=>{
  const values=saved?.boards?.[f];
  if(Array.isArray(values)&&values.length===16&&values.every(n=>Number.isInteger(n)&&n>=0&&n<=levels[f].length))boards[f]=values;
  else if(Array.isArray(old?.rows?.[f])){
   board.fill(0);
   old.rows[f].slice(0,6).forEach((k,i)=>board[[4,5,6,7,11,10][i]]=({low:1,mid:2,arch:3,bower:3,plain:1,orchard:2,window:2,gate:2,hall:3,spire:4})[k]||1);
  }
 });
}catch{}
root.innerHTML=`<header class="bench-heading"><p class="bench-label">Mycelis · The Microgreen Company</p><h1 id="builder-title">Grow <em>your way.</em></h1></header>
<section class="studio" aria-label="Garden designer">
<div class="studio-bar"><div class="studio-tabs"><button data-family="0">Skyline Bench</button><button data-family="1">Alderwick Village</button></div>
<div class="studio-actions"><button data-mode="add">＋ Add</button><button data-mode="remove">− Remove</button><button data-turn>↻ Rotate</button><button data-undo>↶ Undo</button></div></div>
<div class="studio-scene"><div class="studio-row"></div><button data-plan>Top view</button></div>
<div class="studio-tip"><strong role="status"></strong><span></span></div></section>
<div class="studio-foot"><span>Design preview · <a href="builder.html?editor=trays#builder">Plan individual trays and prices</a></span><a href="storefront.html#kits">Shop growing kits →</a></div>`;
const find=s=>root.querySelector(s), scene=find('.studio-scene'), stage=find('.studio-row');
const hint=find('.studio-tip strong');
function piece(board,i){
 const h=board[i],x=i%4,y=i>>2;
 if(!h)return null;
 const left=x&&board[i-1],right=x<3&&board[i+1],back=y&&board[i-4],front=y<3&&board[i+4];
 if(!family&&h===3)return left&&!right?'bower':'arch';
 if(family&&h===2){
  if((left||right)&&(front||back))return 'window';
  if(left||back)return 'gate';
 }
 return levels[family][h-1];
}
function parts(board){
 const list=[];
 board.forEach((h,i)=>{
  if(!h)return;
  const x=i%4,y=i>>2;
  list.push({x,y,k:piece(board,i),i});
  if(!family)return;
  for(const [j,dx,dy] of [[i+1,1,0],[i+4,0,1]]){
   if(x+dx>=4||y+dy>=4||!board[j])continue;
   list.push({x:x+dx/2,y:y+dy/2,k:Math.min(h,board[j])>=2?'bridge':'path',turn:dy});
  }
 });
 return list;
}
function draw(){
 const board=boards[family], pitch=family?200:100;
 const t=Math.atan(.36)+angle*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
 const proj=(x,y)=>[(x-1.5)*c-(y-1.5)*s,((x-1.5)*s+(y-1.5)*c)*.418];
 const span=4*(Math.abs(c)+Math.abs(s)), rise=(family?315:200)/pitch;
 const scale=Math.min((scene.clientWidth-26)/(span+.2),(scene.clientHeight-32)/(span*.418+rise));
 const px=scale/pitch;
 const point=(x,y)=>{const [u,v]=proj(x,y);return [scene.clientWidth/2+u*scale,scene.clientHeight/2+(v+rise/2)*scale]};
 const pos=(x,y)=>{const [u,v]=point(x,y);return 'left:'+u+'px;top:'+v+'px;'};
 const diamond=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>{const [a,b]=proj(x+1.5,y+1.5);return (50+100*a/(span/4))+'% '+(50+100*b/(span*.418/4))+'%'}).join(',');
 stage.replaceChildren();
 stage.classList.toggle('iso-plan',plan);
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
  layer.replaceChildren(...models.map(({x,y,k,i,turn=0})=>{
   const img=new Image();img.alt='';img.src=asset(k,(angle+turn)%4);
   img.style.cssText=pos(x,y)+'width:'+200*px+'px;height:'+400*px+'px';
   if(i===changed)img.className='iso-ghost';
   return img;
  }));
 }
 paint(board);
 const idle=()=>{hint.textContent=removing?'Remove one level':'Choose a spot';paint(board)};
 find('.studio-tip span').textContent=removing?'Select a piece to lower it.':'Tap a tile to plant it, or a piece to build up.';
 hint.textContent=removing?'Remove one level':'Choose a spot';
 board.forEach((h,i)=>{
  const x=i%4,y=i>>2,k=piece(board,i);
  const next=board.slice();next[i]+=removing?-1:1;
  const valid=next[i]>=0&&next[i]<=levels[family].length;
  const label=valid?(removing?'Remove '+names[k]:'Add '+names[piece(next,i)]):h?'Full height':'Empty';
  const cell=tile(x,y,span*scale/4-1.6);
  cell.classList.toggle('filled',!!h);
  const controls=[cell];
  if(h){
   const face=document.createElement('button');
   face.className='iso-hit';
   face.style.cssText=pos(x,y)+'width:'+Math.max(25,px*85)+'px;height:'+Math.max(26,heights[k]*px)+'px;z-index:'+Math.round(500+100*proj(x,y)[1]);
   controls.push(face);cell.tabIndex=-1;cell.setAttribute('aria-hidden','true');
  }
  for(const b of controls){
   b.dataset.cell=i;b.dataset.height=h;
   b.setAttribute('aria-label',label+' at '+String.fromCharCode(65+x)+(y+1));
   b.disabled=!valid;
   const preview=()=>{
    if(!valid)return;
    hint.textContent=label;
    cell.classList.add('aim');
    if(!removing)paint(next,i);
    else layer.querySelectorAll('img').forEach(img=>{if(img.style.left===cell.style.left&&img.style.top===cell.style.top)img.classList.add('iso-ghost')});
   };
   const leave=()=>{cell.classList.remove('aim');idle()};
   b.onpointerenter=e=>{if(e.pointerType==='mouse')preview()};
   b.onpointerleave=leave;
   b.onfocus=()=>{if(b.matches(':focus-visible'))preview()};
   b.onblur=leave;
   b.onclick=e=>{
    if(!valid)return;
    past[family].push(board);if(past[family].length>60)past[family].shift();
    boards[family]=next;update();hint.textContent=removing?'Removed '+names[k]:'Added '+names[piece(next,i)];
    if(!e.detail)find('[data-cell="'+i+'"]:not([aria-hidden])')?.focus({preventScroll:true});
   };
   if(!plan)stage.append(b);
  }
  if(plan){
   const target=controls.at(-1);
   target.className='iso-square';
   target.removeAttribute('style');
   const [u,v]=[[x,y],[3-y,x],[3-x,3-y],[y,3-x]][angle];
   target.style.gridArea=(v+1)+' / '+(u+1);
   if(h){
    const img=new Image();img.src=asset(k,angle);img.alt=names[k];
    const badge=document.createElement('span');badge.textContent=h;
    target.append(img,badge);
   }else target.textContent=removing?'':'＋';
   stage.append(target);
  }
 });
 root.querySelectorAll('[data-family]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.family===family)));
 root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='remove')===removing)));
 find('[data-undo]').disabled=!past[family].length;
}
function update(){
 try{sessionStorage.setItem('studio-grid-v2',JSON.stringify({family,boards}))}catch{}
 draw();
}
find('.studio-bar').onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if('family' in d){family=+d.family;removing=false}
 if('mode' in d)removing=d.mode==='remove';
 if('turn' in d)angle=(angle+1)%4;
 if('undo' in d&&past[family].length)boards[family]=past[family].pop();
 update();
};
find('[data-plan]').onclick=e=>{
 plan=!plan;e.currentTarget.textContent=plan?'3D view':'Top view';draw();
};
new ResizeObserver(draw).observe(scene);draw();
