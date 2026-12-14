import {packPolicy} from './pack-pricing.mjs';
import {catalogue,kits,retiredKits,community,validate,kitPricing,quote,kitStock,manualOffers,crops,bottleSku,bottlePrice} from './modular-catalog.mjs?v=15';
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
function componentVariant(c){
  if(c.category==='pack')return crops.find(crop=>crop.slug===c.variant).name;
  if(c.category==='plate')return c.variant.replace('x',' × ');
  if(c.category==='post')return c.variant==='half'?'short':'standard';
  return c.variant;
}
const money=n=>n==null?'Pricing pending':new Intl.NumberFormat('en-NZ',{style:'currency',currency:'NZD'}).format(n/100).replace(/\.00$/,'');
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
  else if(c.category==='connector')box(48,34,14,'#a7af9a',true);
  else if(c.category==='plate'){const [w,h]=c.variant.split('x').map(Number);box(45*w,45*h,6,'#bec5ac');}
  else box(91,88,22,palette[c.variant]||'#d2cdbd',true);
  return canvas;
}
export function installStore(getLayout){
  const tiers=packPolicy.tiers,top=tiers.at(-1);
  const hook=document.querySelector('[data-refill-hook]');if(hook)hook.textContent='Grow from just $'+Number((top.cents/100/(top.packs*packPolicy.mats)).toFixed(2))+' per mat with '+top.packs+' packs containing '+top.packs*packPolicy.mats+' mats.';
  for(const node of document.querySelectorAll('[data-manual-offer]'))node.textContent=money(manualOffers[node.dataset.manualOffer].price);
  const dialog=document.querySelector('#garden-review'),body=dialog.querySelector('[data-review-body]');
  let showingRefills=false,layout=null,owned={},extras={},spares={},refillExtras={},kitQuantities={},withBottles={};
  const kitListKey='mycelis-kit-list-v3';
  try{
    const previous=JSON.parse(sessionStorage.getItem('mycelis-kit-list-v2'))?.kitQuantities || JSON.parse(sessionStorage.getItem('mycelis-kit-list-v1')||'{}');
    const saved=JSON.parse(sessionStorage.getItem(kitListKey)) || {kitQuantities:previous,withBottles:{}};
    quote(saved);
    ({kitQuantities,withBottles}=saved);
  }catch{ /* A fresh list is always available. */ }
  function saveKits(){
    try{sessionStorage.setItem(kitListKey,JSON.stringify({kitQuantities,withBottles}));}catch{ /* Storage is optional. */ }
  }
  const bottleToggle=(checked,text)=>{
    const label=el('label');label.className='kit-bottle';
    const input=el('input');input.type='checkbox';input.checked=checked;
    label.append(input,el('span',text));
    return {label,input};
  };
  try{
    const saved=JSON.parse(sessionStorage.getItem('mycelis-spares-v1')||'{}');
    const previousParts={'M1-plate-sage':'M1-plate-1x1','M1-join-standard':'M1-connector-standard','M1-rail-standard':'M1-rail-short','M1-arm-standard':'M1-rail-clip-on','M1-clip-standard':'M1-connector-mid'};
    for(const [oldSku,n] of Object.entries(saved)){
      const sku=previousParts[oldSku] || oldSku.replace(/^M1-single-/,'M1-tray-');
      if(catalogue.has(sku) && sku!==bottleSku && Number.isSafeInteger(n) && n>0)spares[sku]=Math.min(1000,(spares[sku]||0)+n);
    }
    quote({extras:spares});
  }catch{spares={};}
  const refillKey='mycelis-refill-add-ons-v1';
  try{
    const saved=JSON.parse(sessionStorage.getItem(refillKey)||'{}');
    if(Object.keys(saved).every(sku=>catalogue.get(sku)?.category==='pack')){
      quote({extras:saved});refillExtras=saved;
    }
  }catch{ /* Optional storage. */ }
  function setAddOn(sku,count){
    if(sku)refillExtras[sku]=count;
    else if(sku===null) refillExtras={};
    extras={...spares};
    // Apply the shared limit even when the parts list contains retail packs.
    let remaining=packPolicy.maxPacks-Object.entries(spares).reduce((sum,[key,n])=>sum+(catalogue.get(key)?.category==='pack'?n:0),0);
    for(const [key,n] of Object.entries(refillExtras)){
      const allowed=Math.min(n,remaining);
      extras[key]=(extras[key]||0)+allowed;
      remaining-=allowed;
    }
    if(sku!==undefined)try{sessionStorage.setItem(refillKey,JSON.stringify(refillExtras));}catch{ /* Optional storage. */ }
  }
  function qty(value,max,change,label,step=1){
    const input=el('input');input.type='number';input.min=0;input.max=max;input.step=step;input.value=value;input.setAttribute('aria-label',label);
    input.onchange=()=>{const stride=Number(input.step),n=Math.min(max,Math.max(Number(input.min),Math.floor((Number(input.value)||0)/stride)*stride));input.value=n;change(n);};return input;
  }
  function open(d){
    layout=d;owned={};showingRefills=false;setAddOn();render();dialog.showModal();
  }
  function render(){
    const active=document.activeElement?.dataset.refillControl;
    const hadOwned=body.querySelector('[data-owned]')?.open;
    const q=quote({layout,kitQuantities,withBottles,owned,extras});body.replaceChildren();
    for(const k of [...kits,...retiredKits].filter(k=>kitQuantities[k.id])){
      const count=kitQuantities[k.id];
      const included=withBottles[k.id]||0;
      const label=el('label',k.name+' kits in this list ');
      label.append(qty(count,100,n=>{
        kitQuantities[k.id]=n;
        withBottles[k.id]=Math.min(included,n);
        saveKits();render();
      },k.name+' kit quantity'));
      body.append(label);
      if(count===1){
        const {label:option,input}=bottleToggle(Boolean(included),'Include water squirt bottle for '+k.name+' · '+money(bottlePrice));
        input.onchange=()=>{
          withBottles[k.id]=input.checked?1:0;
          saveKits();render();
          body.querySelector('[data-bottle-kit="'+k.id+'"]')?.focus({preventScroll:true});
        };
        input.dataset.bottleKit=k.id;
        body.append(option);
      }else{
        const option=el('label','Water squirt bottles for '+k.name+' · '+money(bottlePrice)+' each ');
        option.append(qty(included,count,n=>{
          withBottles[k.id]=n;
          saveKits();render();
        },'Water squirt bottles for '+k.name));
        body.append(option);
      }
    }
    if(q.bottles.included){
      const {included,subtotal}=q.bottles;
      const summary=el('p',included+' '+(included===1?'bottle':'bottles')+' · '+money(subtotal));
      summary.className='bottle-summary';
      summary.setAttribute('role','status');
      body.append(summary);
    }

    if(layout){
      const img=el('img');img.className='review-photo';img.alt='Your assembled garden';
      img.src=document.querySelector('.play-world canvas').toDataURL();body.append(img);
      body.append(el('p',layout.trays.length+' growing positions · '+layout.columns+' × '+layout.rows+' baseplate'));
      if(Object.values(spares).some(Boolean))body.append(el('p','Your selected individual parts are included below.'));
    }
    body.append(el('p',q.supported?'Concept parts list · Fit, print dimensions, wet load and tipping tests pending.':'Unsupported structure · Adjust your garden before assembly.'));
    const details=el('details');details.dataset.owned='';details.open=hadOwned;details.append(el('summary','I Already Own Some Parts'));
    for(const l of q.lines.filter(l=>l.sku!==bottleSku)){
      const label=el('label',l.name+' · '+l.variant+' ');label.append(qty(l.owned,l.required,n=>{owned[l.sku]=n;render();},'Owned '+l.sku));details.append(label);
    }
    body.append(details);
    const table=el('table'),head=table.createTHead().insertRow();for(const t of ['Component','Required','Owned','To order','Unit price'])head.append(el('th',t));
    for(const l of q.lines){const row=table.insertRow();row.append(el('th',l.name+' · '+l.variant));for(const n of [l.required,l.owned,l.quantity])row.append(el('td',n));row.append(el('td',money(l.price)));}
    body.append(table);
    if(q.standaloneShortfall)body.append(el('p','Standalone refills need '+q.standaloneShortfall+' more packs.'));
    const addOns=el('details');
    addOns.className='garden-add-ons';addOns.open=showingRefills;
    addOns.ontoggle=()=>{if(addOns.isConnected)showingRefills=addOns.open;};
    addOns.append(el('summary','Explore extra seed mat varieties'));
    addOns.append(el('p','Three mats per pack · '+money(packPolicy.tiers[0].cents)+' for one pack. Mix varieties for bundle pricing.'));
    const grid=el('div');grid.className='garden-refill-grid';
    const totalExtras=Object.entries(extras).reduce((sum,[sku,n])=>sum+(catalogue.get(sku)?.category==='pack'?n:0),0);
    for(const crop of crops){
      const sku='M1-pack-'+crop.slug;
      const count=(extras[sku]||0)-(spares[sku]||0);
      const card=el('article'),photo=el('img');photo.src=catalogue.get(sku).image;photo.alt='';photo.loading='lazy';
      const controls=el('div');controls.className='garden-refill-controls';
      for(const [delta,text] of [[-1,'−'],[1,count?'+':'Add']]){
        const control=button(text,()=>{setAddOn(sku,count+delta);render();});
        control.disabled=delta===1?totalExtras>=packPolicy.maxPacks:!count;
        control.dataset.refillControl=crop.slug+'-'+delta;
        control.setAttribute('aria-label',(delta===1?'Add':'Remove')+' one '+crop.name+' pack');
        controls.append(control);
      }
      controls.insertBefore(el('span',String(count)),controls.lastElementChild);
      card.append(photo,el('strong',crop.name),controls);grid.append(card);
    }
    addOns.append(grid);
    const packTotal=el('p',q.refills.packs?q.refills.packs+' packs in your list · '+money(q.refills.cents):'No packs selected');
    packTotal.setAttribute('role','status');addOns.append(packTotal);
    if(Object.entries(extras).some(([sku,n])=>n>(spares[sku]||0))) addOns.append(button('Clear additional packs',()=>{setAddOn(null);render();}));
    body.insertBefore(addOns,details);
    if(active){
      const focused=grid.querySelector('[data-refill-control="'+active+'"]');
      (focused?.disabled?focused.parentElement.querySelector('button:not(:disabled)'):focused)?.focus({preventScroll:true});
    }
    if(q.bundles.length)body.append(el('p','Kit pricing applied · '+q.bundles.map(k=>k.quantity+' × '+k.name).join(', ')+' · Save '+money(q.savings)));
    body.append(el('p','Estimated total · '+money(q.total)));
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
    const pricing=kitPricing(k);
    const price=el('p');
    const {label:option,input}=bottleToggle(false,'Add water squirt bottle · '+money(bottlePrice));
    const updatePrice=()=>{price.textContent=money(pricing.price+(input.checked?bottlePrice:0))+(pricing.savings?' · Save '+money(pricing.savings)+' vs individual parts':'');};
    input.onchange=updatePrice;updatePrice();
    card.append(img,el('h3',k.name),price,el('p',k.layout.trays.length+' growing positions · '+pricing.mats.mats+' seed mats'));
    price.setAttribute('aria-live','polite');
    if(k.id==='treehouse')card.append(el('p','Three heights with two separate top branches.'));
    const details=el('details');details.append(el('summary','Kit contents and assembly'));
    for(const [sku,n] of Object.entries(pricing.counts)){const c=catalogue.get(sku);details.append(el('div',n+' × '+c.name+' · '+componentVariant(c)));}
    details.append(el('p','Assembly and growing instructions are planned. Concept assembly sequence: join the base sections, lock the posts to the base, attach the side guides and slide each carry tray onto its guides. To carry a tray, lift its rim over the guide stops and withdraw the reservoir and planted insert together, then add seed mats. Supply water and suitable natural light. Release instructions follow physical testing.'));
    const link=el('a','Customise this design ↗');link.href=shareURL(k.layout,false,k.view);
    if(stock!=null)details.append(el('p',stock+' kits available from shared stock.'));
    const review=button('Add kit to list',()=>{
      const count=kitQuantities[k.id]||0;
      if(count<100){
        kitQuantities[k.id]=count+1;
        if(input.checked)withBottles[k.id]=(withBottles[k.id]||0)+1;
        saveKits();
      }
      open(null);
    });
    const buy=button('Buy this kit · coming soon',()=>{});buy.disabled=true;card.append(details,link,option,review,buy);grid.append(card);
  }
  const parts=document.querySelector('[data-parts]'),category=el('select'),variant=el('select'),info=el('p'),photo=el('div');photo.className='part-image';
  const groups=[...new Set([...catalogue.values()].map(c=>c.category).filter(id=>id!=='bottle'))];
  for(const id of groups)category.add(new Option([...catalogue.values()].find(c=>c.category===id).name,id));
  category.setAttribute('aria-label','Component');variant.setAttribute('aria-label','Colour, length or variety');
  const quantity=qty(1,1000,()=>{},'Quantity to add'),status=el('p');status.setAttribute('role','status');
  function describe(){
    const c=catalogue.get(variant.value);
    info.textContent=[c.dimensions||'Final dimensions pending',c.connection,money(c.price),'Stock pending'].join(' · ');
    photo.replaceChildren(partImage(c));quantity.step=1;quantity.min=quantity.step;quantity.value=quantity.min;
  }
  function variants(){variant.replaceChildren();for(const c of catalogue.values())if(c.category===category.value)variant.add(new Option(componentVariant(c),c.sku));describe();}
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
