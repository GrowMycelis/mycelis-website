import {packPolicy} from './pack-pricing.mjs';
import {catalogue,kits,retiredKits,community,validate,bill,quote,kitStock,manualOffers,crops} from './modular-catalog.mjs?v=11';
const el=(tag,text)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;return node;};
function button(label,action){const b=el('button',label);b.type='button';b.onclick=action;return b;}
function shareURL(layout,review=false,view=0){
  const url=new URL('index.html',location.href);url.searchParams.set('garden',btoa(JSON.stringify(validate(layout))));
  if(view)url.searchParams.set('view',String(view));
  if(review)url.searchParams.set('review','1');url.hash='builder';return url.href;
}
export function sharedGarden(){
  const raw=new URL(location.href).searchParams.get('garden');
  if(!raw)return null;
  try{if(raw.length>24000)throw Error();return validate(JSON.parse(atob(raw)));}catch{return false;}
}
const money=n=>n==null?'Pricing pending':new Intl.NumberFormat('en-NZ',{style:'currency',currency:'NZD'}).format(n/100);
function partImage(c){
  if(['mat','pack'].includes(c.category)){const img=el('img');img.src=c.image;img.alt=c.variant+' microgreens';return img;}
  const canvas=el('canvas');canvas.width=250;canvas.height=170;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',c.name+' concept geometry');
  const g=canvas.getContext('2d');g.translate(125,100);
  const palette={sage:'#a8b092',ochre:'#ccaa69',clay:'#cc9278',chalk:'#e4dfce',graphite:'#73776e'};
  function box(w,d,h,colour,open=false){
    const pts=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,y])=>[x*.9+y*.48,-x*.22+y*.49]);
    function face(points,ink){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=ink;g.fill();}
    const cap=pts.map(([x,y])=>[x,y-h]);
    face([pts[2],pts[3],cap[3],cap[2]],'#8c927e');face([pts[3],pts[0],cap[0],cap[3]],'#767b68');face(cap,colour);
    if(open)face(cap.map(([x,y])=>[x*.84,(y+h)*.84-h]),'#686f5e');
  }
  if(c.category==='post')box(18,18,c.variant==='full'?84:43,'#d7ba91');
  else if(['rail','arm'].includes(c.category))box(160,14,12,'#929d84');
  else if(c.category==='clip'||c.category==='join')box(48,34,14,'#a7af9a',true);
  else if(c.category==='plate')box(130,130,6,'#bec5ac');
  else box(c.category==='double'?142:91,88,c.category==='cover'?10:22,palette[c.variant]||'#d2cdbd',c.category!=='cover');
  return canvas;
}
export function installStore(getLayout){
  const tiers=packPolicy.tiers,top=tiers.at(-1);
  const hook=document.querySelector('[data-refill-hook]');if(hook)hook.textContent='Grow from just $'+Number((top.cents/100/(top.packs*packPolicy.mats)).toFixed(2))+' per mat with '+top.packs+' packs containing '+top.packs*packPolicy.mats+' mats.';
  for(const node of document.querySelectorAll('[data-manual-offer]'))node.textContent=money(manualOffers[node.dataset.manualOffer].price);
  const dialog=document.querySelector('#garden-review'),body=dialog.querySelector('[data-review-body]');
  let chosenPack=null,layout=null,owned={},extras={},spares={},kitQuantities={};
  try{const saved=JSON.parse(sessionStorage.getItem('mycelis-kit-list-v1')||'{}');quote({kitQuantities:saved});kitQuantities=saved;}catch{}
  try{const saved=JSON.parse(sessionStorage.getItem('mycelis-spares-v1')||'{}');quote({extras:saved});spares=saved;}catch{}
  function qty(value,max,change,label,step=1){
    const input=el('input');input.type='number';input.min=0;input.max=max;input.step=step;input.value=value;input.setAttribute('aria-label',label);
    input.onchange=()=>{const stride=Number(input.step),n=Math.min(max,Math.max(Number(input.min),Math.floor((Number(input.value)||0)/stride)*stride));input.value=n;change(n);};return input;
  }
  function open(d){
    layout=d;owned={};extras={...spares};render();dialog.showModal();
  }
  function render(){
    const hadOwned=body.querySelector('[data-owned]')?.open;
    const q=quote({layout,kitQuantities,owned,extras});body.replaceChildren();
    for(const k of [...kits,...retiredKits].filter(k=>kitQuantities[k.id])){
      const label=el('label',k.name+' kits in this list ');
      label.append(qty(kitQuantities[k.id],100,n=>{kitQuantities[k.id]=n;sessionStorage.setItem('mycelis-kit-list-v1',JSON.stringify(kitQuantities));render();},k.name+' kit quantity'));body.append(label);
    }
    if(layout){
      const img=el('img');img.className='review-photo';img.alt='Your assembled garden';
      img.src=document.querySelector('.play-world canvas').toDataURL();body.append(img);
      body.append(el('p',layout.trays.length+' growing positions · '+layout.columns+' × '+layout.rows+' baseplate'));
      if(Object.values(spares).some(Boolean))body.append(el('p','Your selected individual parts are included below.'));
    }
    body.append(el('p',q.supported?'Concept parts list · Fit, print dimensions, wet load and tipping tests pending.':'Unsupported structure · Adjust your garden before assembly.'));
    const details=el('details');details.dataset.owned='';details.open=hadOwned;details.append(el('summary','I Already Own Some Parts'));
    for(const l of q.lines){
      const label=el('label',l.name+' · '+l.variant+' ');label.append(qty(l.owned,l.required,n=>{owned[l.sku]=n;render();},'Owned '+l.sku));details.append(label);
    }
    body.append(details);
    const table=el('table'),head=table.createTHead().insertRow();for(const t of ['Component','Required','Owned','To order','Unit price'])head.append(el('th',t));
    for(const l of q.lines){const row=table.insertRow();row.append(el('th',l.name+' · '+l.variant));for(const n of [l.required,l.owned,l.quantity])row.append(el('td',n));row.append(el('td',money(l.price)));}
    body.append(table);
    if(q.standaloneShortfall)body.append(el('p','Standalone refills need '+q.standaloneShortfall+' more packs.'));
    const mats=el('select');mats.setAttribute('aria-label','Extra seed mat variety');
    for(const c of catalogue.values())if(c.category==='pack')mats.add(new Option(crops.find(v=>v.slug===c.variant).name,c.sku));
    if(chosenPack)mats.value=chosenPack;
    const label=el('label','Optional refill packs · three mats of one variety ');label.append(mats);
    const addPack=button('Add one pack',()=>{extras[mats.value]=(extras[mats.value]||0)+1;render();});
    addPack.disabled=Object.entries(extras).reduce((sum,[sku,n])=>sum+(catalogue.get(sku).category==='pack'?n:0),0)>=packPolicy.maxPacks;
    const removePack=button('Remove one pack',()=>{extras[mats.value]--;render();});
    const updatePack=()=>{chosenPack=mats.value;removePack.disabled=!(extras[chosenPack]>(spares[chosenPack]||0));};
    mats.onchange=updatePack;updatePack();body.append(label,addPack,removePack);
    if(q.refills.packs)body.append(el('p',q.refills.packs+' packs · '+q.refills.mats+' mats · '+money(q.refills.cents)+' · Save '+money(q.refills.savings)));
    if(Object.keys(extras).some(s=>extras[s]>(spares[s]||0)))body.append(button('Clear additional packs',()=>{extras={...spares};render();}));
    body.append(el('p','Order total · '+money(q.total)),el('p',q.bundles.length?'Kit pricing applied · '+q.bundles.join(', ')+(q.savings?' · Total savings '+money(q.savings):''):'No confirmed kit discount.'));
    const buy=button('Ordering opens after validation',()=>{});buy.disabled=true;body.append(buy);
    if(layout){
      const share=button('Share this garden',async()=>{
        const url=shareURL(layout);try{await navigator.clipboard.writeText(url);share.textContent='Garden link copied';}catch{const field=el('input');field.value=url;body.append(field);field.select();}
      });body.append(share);
    }
    const packing=el('section');packing.className='packing-sheet';packing.append(el('h2','Packing list · preview'));
    for(const l of q.packing)packing.append(el('p',l.quantity+' × '+l.name+' · '+l.variant+' · '+l.sku+' · '+(l.dimensions||'Dimensions pending')+' · '+l.revision));
    body.append(button('Print packing list',()=>window.print()),packing);
  }
  document.querySelector('[data-review]').onclick=()=>open(getLayout());
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  const grid=document.querySelector('[data-kits]');
  for(const k of kits){
    const card=el('article'),img=el('img');img.src=k.image;img.alt=k.name+' modular garden concept';img.loading='lazy';
    const stock=kitStock(k);
    card.append(img,el('h3',k.name),el('p',k.layout.trays.length+' growing positions · '+money(k.price)));
    if(k.id==='treehouse')card.append(el('p','Nine growing positions across three heights, with two separate top branches.'));
    const details=el('details');details.append(el('summary','Kit contents and assembly'));
    for(const [sku,n] of Object.entries(bill(k.layout).counts)){const c=catalogue.get(sku);details.append(el('div',n+' × '+c.name+' · '+c.variant));}
    details.append(el('p','Assembly and growing instructions are planned. Concept assembly sequence: join the base sections, lock the posts to the base, attach the side guides and slide each carry tray onto its guides. To carry a tray, lift its rim over the guide stops and withdraw the reservoir and planted insert together, then add seed mats. Supply water and suitable natural light. Release instructions follow physical testing.'));
    const link=el('a','Customise this design ↗');link.href=shareURL(k.layout,false,k.view);
    if(stock!=null)details.append(el('p',stock+' kits available from shared stock.'));
    const review=button('Add kit to list',()=>{
      kitQuantities[k.id]=Math.min(100,(kitQuantities[k.id]||0)+1);
      sessionStorage.setItem('mycelis-kit-list-v1',JSON.stringify(kitQuantities));open(null);
    });
    const buy=button('Buy this kit · coming soon',()=>{});buy.disabled=true;card.append(details,link,review,buy);grid.append(card);
  }
  const parts=document.querySelector('[data-parts]'),category=el('select'),variant=el('select'),info=el('p'),photo=el('div');photo.className='part-image';
  const groups=[...new Set([...catalogue.values()].map(c=>c.category).filter(id=>!['mat','double','side-clip'].includes(id)))];
  for(const id of groups)category.add(new Option([...catalogue.values()].find(c=>c.category===id).name,id));
  category.setAttribute('aria-label','Component');variant.setAttribute('aria-label','Colour, length or variety');
  const quantity=qty(1,1000,()=>{},'Quantity to add'),status=el('p');status.setAttribute('role','status');
  function describe(){
    const c=catalogue.get(variant.value);
    info.textContent=[c.dimensions||'Final dimensions pending',c.connection,money(c.price),'Stock pending'].join(' · ');
    photo.replaceChildren(partImage(c));quantity.step=1;quantity.min=quantity.step;quantity.value=quantity.min;
  }
  function variants(){variant.replaceChildren();for(const c of catalogue.values())if(c.category===category.value)variant.add(new Option(c.variant,c.sku));describe();}
  category.onchange=variants;variant.onchange=describe;variants();
  parts.append(photo,category,variant,quantity,info,button('Add to parts list',()=>{
    if(!quantity.reportValidity())return;
    const sku=variant.value;if(catalogue.get(sku).category==='pack' && quote({extras:spares}).refills.packs+Number(quantity.value)>packPolicy.maxPacks){status.textContent='Pack selection limit reached.';return;}spares[sku]=Math.min(1000,(spares[sku]||0)+Number(quantity.value));sessionStorage.setItem('mycelis-spares-v1',JSON.stringify(spares));status.textContent=spares[sku]+' × '+catalogue.get(sku).name+' in your list.';
  }),button('Review parts list',()=>open(null)),button('Clear parts list',()=>{spares={};sessionStorage.removeItem('mycelis-spares-v1');status.textContent='Parts list cleared.';}),status);
  const gallery=document.querySelector('[data-community]');
  if(!community.length)gallery.append(el('p','The first household gardens will appear here with their growers’ permission.'));
  for(const d of community.filter(d=>d.permission)){
    const card=el('article'),img=el('img');img.src=d.photo;img.alt=d.name;
    card.append(img,el('h3',d.name),el('p',d.creator+(d.gifted?' · Gifted prototype':'')));
    for(const [text,review] of [['Open in Builder',false],['Build This Garden',true]]){const a=el('a',text);a.href=shareURL(d.layout,review);card.append(a);}gallery.append(card);
  }
  if(new URL(location.href).searchParams.get('review')==='1' && sharedGarden())open(getLayout());
}
