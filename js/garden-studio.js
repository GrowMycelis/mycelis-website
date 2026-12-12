const root=document.querySelector('#builder');
const sets=[
  {name:'Skyline Bench', start:['arch','low','mid','bower'], pieces:{arch:'Garden arch',low:'Low shelf',mid:'High shelf',bower:'Tall bower'}},
  {name:'Alderwick Village', start:['orchard','spire','hall'], pieces:{plain:'Terrace',orchard:'Orchard roof',spire:'Crown spire',hall:'Seed hall',window:'Bay window',gate:'Cloister'}}
];
const asset=(key,i=0)=>new URL('../assets/garden-studio/'+key+i+'.webp',import.meta.url).href;
const state=sets.map(s=>({row:s.start.slice(),past:[],angle:0}));
let family=0, selected=-1;
try{
 const saved=JSON.parse(sessionStorage.getItem('studio-v1'));
 if(saved){
  if(saved.family===1)family=1;
  sets.forEach(({pieces},i)=>{
   const row=saved.rows[i];
   if(Array.isArray(row)&&row.length<=6&&row.every(k=>Object.hasOwn(pieces,k)))state[i].row=row;
  });
 }
}catch{}
root.innerHTML=`
<header class="bench-heading"><p class="bench-label">Mycelis · The Microgreen Company</p>
<h1 id="builder-title">Grow <em>your way.</em></h1></header>
<section class="studio" aria-label="Garden designer">
<div class="studio-bar"><div class="studio-tabs">${sets.map(({name},i)=>`<button data-family="${i}">${name}</button>`).join('')}</div>
<div class="studio-actions"><button data-undo>↶ Undo</button><button data-turn>↻ Rotate</button></div></div>
<div class="studio-scene"><div class="studio-row"></div>
<div class="studio-edit" hidden><button data-left aria-label="Move earlier">←</button><button data-remove>Remove</button><button data-right aria-label="Move later">→</button><button data-done>Done</button></div></div>
<div class="studio-tray"><div class="studio-tip"><strong>Add a piece</strong><span>Select a piece in the garden to move or remove it.</span></div><div class="studio-list"></div></div>
<p class="visually-hidden" role="status"></p>
</section>
<div class="studio-foot"><span>Design preview · <a href="builder.html?editor=trays#builder">Plan individual trays and prices</a></span><a href="storefront.html#kits">Shop growing kits →</a></div>`;
const find=s=>root.querySelector(s);
const scene=find('.studio-scene'),stage=find('.studio-row'),list=find('.studio-list');
const dimensions={arch:215,bower:215,low:125,mid:160,plain:90,spire:360,hall:225,window:175,gate:175,orchard:175,bridge:145,path:50};
function draw(){
 const {row,angle}=state[family],{pieces}=sets[family];
 const t=angle*Math.PI/2+Math.atan(.36);
 const dx=Math.cos(t),dy=Math.sin(t)*.418;
 const step=family?200:100;
 const items=[];
 row.forEach((k,i)=>{
  const x=(i-(row.length-1)/2)*step;
  items.push({x,k,i});
  if(family&&i&&row[i-1])items.push({x:x-100,k:[k,row[i-1]].includes('plain')?'path':'bridge',i:-1});
 });
 items.sort((a,b)=>(a.x-b.x)*dy);
 stage.replaceChildren();
 const span=Math.max(0,(row.length-1)*step);
 const high=Math.max(60,...items.map(({x,k})=>dimensions[k]-x*dy));
 const bottom=span*Math.abs(dy)/2+34;
 const scale=Math.min((scene.clientWidth-22)/(span*Math.abs(dx)+164),(scene.clientHeight-72)/(high+bottom),2.8);
 for(const {x,k,i} of items){
  const el=document.createElement(i<0?'div':'button');
  el.className='studio-piece';
  el.style.cssText=`width:${200*scale}px;height:${400*scale}px;left:calc(50% + ${(x*dx-100)*scale}px);top:calc(50% + ${((high-bottom)/2+x*dy-332)*scale-8}px)`;
  const img=new Image();img.alt='';img.draggable=false;img.src=asset(k,angle);
  el.append(img);
  if(i>=0){
   el.setAttribute('aria-label',pieces[k]+' '+(i+1));
   el.setAttribute('aria-pressed',String(selected===i));
   el.dataset.index=i;
   el.style.setProperty('--cut',(331-dimensions[k])*.25+'%');
   el.style.setProperty('--side',family?'14%':'24%');
  }
  stage.append(el);
 }
 if(!row.length)stage.textContent='Choose your first piece below.';
 find('.studio-edit').hidden=selected<0;
 find('[data-left]').disabled=selected<=0;
 find('[data-right]').disabled=selected>=row.length-1;
 find('[data-undo]').disabled=!state[family].past.length;
 root.querySelectorAll('[data-family]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===family)));
 list.querySelectorAll('button').forEach(b=>b.disabled=row.length>=6);
 find('.studio-tip strong').textContent=row.length>=6?'Six pieces · remove one to add another':'Add a piece';
}
function palette(){
 list.innerHTML=Object.entries(sets[family].pieces).map(([k,label])=>`<button data-add="${k}"><img alt="" src="${asset(k)}" style="--h:${Math.min(210,31500/(dimensions[k]+35))}px;height:var(--h)"><span>${label}</span></button>`).join('');
}
function update(message){
 draw();
 find('[role=status]').textContent=message;
 try{sessionStorage.setItem('studio-v1',JSON.stringify({family,rows:state.map(s=>s.row)}))}catch{}
}
root.querySelector('.studio').addEventListener('click',e=>{
 const b=e.target.closest('button'),d=b?.dataset;
 const s=state[family],r=s.row;
 if(!d){selected=-1;draw();return}
 if('family' in d){family=Number(d.family);selected=-1;palette();update(sets[family].name);return}
 if('turn' in d){s.angle=(s.angle+1)%4;update('View rotated');return}
 if('index' in d){selected=selected===+d.index?-1:+d.index;draw();if(selected>=0)find('[data-remove]').focus({preventScroll:true});return}
 if('done' in d){selected=-1;draw();return}
 if('undo' in d){if(s.past.length)s.row=s.past.pop();selected=-1;update('Change undone');return}
 s.past.push(r.slice());if(s.past.length>40)s.past.shift();
 if(d.add){r.push(d.add);selected=-1;update(sets[family].pieces[d.add]+' added');return}
 if('remove' in d){r.splice(selected,1);selected=-1;update('Piece removed');return}
 const to=selected+('left' in d?-1:1);
 [r[to],r[selected]]=[r[selected],r[to]];selected=to;update('Piece moved to position '+(to+1));
});
root.addEventListener('keydown',e=>{if(e.key==='Escape'){selected=-1;draw()}});
palette();new ResizeObserver(draw).observe(scene);draw();
