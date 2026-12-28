import {productFilm,seconds} from './layout-films.mjs?v=flight27'
import {kitAction,ordersOpen,kitsSoldOut} from './kit-opening.mjs?v=tracked1'
import {stories} from './garden-stories.mjs?v=sakura168'
import {illustratedContents,partImage} from './kit-box.mjs?v=wings255';
import {harvestMeter} from './harvest-meter.mjs?v=harvest1';

import {retiredParts} from './current-parts.mjs?v=wings255';
import {partsBrowser,partDetails} from './parts-browser.mjs?v=wings255&parts=78';
import {createItemPreview} from './item-preview.mjs?v=balanced';
import {products} from './store-products.mjs?v=wings255';
import {catalogue,quoteStore,varieties,firstRelease,openingCaps,batchKey,varietyLimit,refillLimit} from './store-quote.mjs?v=wings255';
import {add,cart,change} from './store-cart.mjs?v=wings255';
import {crops} from './modular-catalog.mjs?v=15';
import {dollars,packPolicy,rewardHint} from './pack-pricing.mjs?v=starter29';
import {commerce} from './retail.mjs?v=parcel4';


import {mixControls,coloured} from './mix-controls.mjs?v=wings255&parts=78';
import {expansionPacks} from './expansion-packs.mjs?v=wings255';
const find=s=>document.querySelector(s);
const node=(tag,text)=>Object.assign(document.createElement(tag),text==null?{}:{textContent:text});
const link=(label,href)=>Object.assign(node('a',label),{href});
const button=(label,fn)=>{
  const b=node('button',label);b.type='button';b.onclick=fn;return b;
};
const kits=products.filter(p=>p.group==='Growing kits').map(p=>catalogue.get(p.id));
const planSizes={
  'half-landing':['22 × 12 × 10','2–3','about the width of the short edge of A4 paper'],
  'corner-nook':['22 × 22 × 10','2–3','a square just wider than the short edge of A4 paper'],
  'sakura-steps':['24 × 13 × 20','3–5','about 4 cm shorter than the long edge of A4 paper'],
  'lantern-district':['32 × 13 × 23','3–5','a little wider than the long edge of A4 paper'],
  watermill:['56 × 19 × 19','4–6','a little smaller than two landscape A4 sheets side by side'],
  citadel:['51 × 29 × 28','4–8','about as deep as the long edge of A4 paper'],
  'alderwick-village':['57 × 55 × 39','5–10','about two lengths of A4 paper across, allowing height for the flower to open']
};
function soonLabel(){
  const status=node('span','Coming soon');
  status.className='release-label';
  return status;
}

const bottleNames={'spray-bottle':'120 ml trigger sprayer'};
const name=p=>['Tray','Cover'].includes(p.model)?p.name+' · White':bottleNames[p.id]||(p.variant?p.name+' · '+p.variant:p.name);
const url=p=>p.shopPage||(p.group==='Seed mats'?'refills.html?q='+encodeURIComponent(p.variant)+'#bundle':'storefront.html?product='+encodeURIComponent(p.kitId||p.id)+'#product');
function partIcon(id){
  const shapes = {
    cart:'M8 14h7l6 26h26l7-19H18 M23 48a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M41 48a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    spray:'M14 10h24l10 5v5H36v6H25v-8H14z M24 18l-4 10 M25 26h11l6 9v21H19V35z M6 10h3 M5 16l4-1 M6 22l4-3',
    bottle:'M25 8h12v7H25z M28 15v8l-8 8v22h24V31l-9-8v-8',
    rod:'M18 47l26-35 5 4-26 35z',
    rail:'M8 37l41-16 6 5-41 16z M15 40v5l39-16v-4',
    connector:'M12 40q22 1 27-24l10 2q-7 32-37 32z',
    base:'M6 35l28-17 24 12-29 19z M17 40l28-17 M19 27l25 13',
    holder:'M7 32l25-15 25 12-24 17z M17 32l15-9 15 7-15 10z',
    tray:'M6 29l24-13 27 12-25 16z M6 29l5 13 21 10 21-14 4-10 M32 44v8',
    garden:'M5 36l17-9 17 8-17 10z M29 20l14-8 16 7-16 10z M33 23v11 M53 23v17 M43 29v15'
  };
  const kind=id==='cart'?'cart':id==='spray-bottle'?'spray':id.includes('bottle')?'bottle':id.includes('rod')?'rod':id.includes('rail')?'rail':id.includes('connector')?'connector':id.includes('holder')?'holder':id.includes('tray')?'tray':id==='garden'?'garden':'base';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');svg.classList.add('part-icon');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',shapes[kind]);svg.append(path);return svg;
}
const cadParts=new Set([
  "grid-base-1-x-1",
  "grid-base-2-x-1",
  "grid-base-2-x-2",
  "grid-base-3-x-1",
  "grid-base-3-x-2",
  "grid-base-3-x-3",
  "canopy-base-panel-centre-infill",
  "canopy-base-panel-left-wing",
  "canopy-base-panel-right-wing",
  "contour-base-set-canopy",
  "contour-base-set-treehouse",
  "curved-base-connector-30",
  "curved-base-connector-60",
  "curved-base-connector-90",
  "removable-growing-tray",
  "retaining-tray-holder",
  "shelf-rail",
  "treehouse-base-panel-centre-infill",
  "treehouse-base-panel-left-wing",
  "treehouse-base-panel-right-wing",
  "treehouse-base-panel-tail-extension",
  "universal-support-rod",
]);
function photo(p){
  if(p.id==='spray-bottle')return Object.assign(node('img'),{src:'assets/accessories/trigger-120.webp',alt:'Illustration of a clear 120 ml bottle with a mini trigger',loading:'lazy'});
  if(p.group==='Growing kits'&&p.image){
    const frame=node('span');frame.className='kit-finish-picture';
    const light=Object.assign(node('img'),{src:p.image,alt:p.imageCaption||p.name+' garden layout',loading:'lazy'});
    light.width=1200;light.height=900;
    frame.append(light);return frame;
  }
  if(p.model){
    const finish=p.fixedFinish||p.variant||p.finish;
    const src=partImage(p.model,finish);
    return Object.assign(node('img'),{src,alt:name(p),loading:'lazy'});
  }
  if(p.heights)return Object.assign(node('img'),{src:p.image,alt:p.name,loading:'lazy'});
  if(p.parts)return photo(catalogue.get(Object.keys(p.parts)[0]));
  if(cadParts.has(p.base||p.id))return Object.assign(node('img'),{src:'assets/parts-cad/'+(p.base||p.id)+'.webp',alt:'CAD rendering of '+name(p),loading:'lazy'});
  const variety=crops.find(c=>c.name===p.variant);
  const src=p.image||(p.group==='Seed mats'&&variety?'assets/virelis/varieties/greens/'+variety.slug+'.webp':null);
  return src?Object.assign(node('img'),{src,alt:'',loading:'lazy'}):partIcon(p.id);
}
function notice(message){
  const output=find('[data-notice]')||find('[data-preview-status]');
  output.textContent=message;
}
function mutate(action){
  try{action();return true;}catch(err){notice(err.batch?err.message:'Could not save that selection. Check the quantity or allow browser storage and try again.');return false;}
}
function chooseKit(p){
  const action=kitAction(p)
  return action.open?link(action.label,action.href):link('View kit →',url(p));
}
function quantity(start,label,min=1){
  const input=Object.assign(node('input'),{type:'number',min,max:1000,step:1,value:start,required:true});
  input.setAttribute('aria-label',label);return input;
}
function matStepper(p,packs,max,adjust){
  const wrap=node('div'),output=node('output',packs+(packs===1?' pack':' packs'));
  wrap.className='pack-stepper cart-stepper';wrap.setAttribute('role','group');wrap.setAttribute('aria-label',p.variant+' pack quantity');
  const down=button('−',()=>adjust(-1)),up=button('+',()=>adjust(1));
  down.setAttribute('aria-label','Remove one pack of '+p.variant);up.setAttribute('aria-label','Add one pack of '+p.variant);
  down.disabled=packs<=1;up.disabled=packs>=max;wrap.append(down,output,up);return wrap;
}
function productControls(p,detail,display){
  const showQuantity=n=>display.update({[p.id]:Number(n)});
  showQuantity(1);
  const panel=node('div');panel.className='product-controls';
  if(p.comingSoon){
    panel.append(soonLabel());
    if(detail&&p.group!=='Parts')panel.append(link('Get release updates →','index.html#waitlist'));
    else if(!detail&&p.group==='Growing kits')panel.append(link('Preview kit →',url(p)));
    return panel;
  }
  if(p.held){panel.append(node('p',dollars(p.price)+' · Currently unavailable'));return panel;}
  if(coloured.includes(p.base||p.id)){
    panel.append(node('p',dollars(p.price)+' each'),mixControls({[p.base||p.id]:1},addedMix,null,display.update,p.id));return panel;
  }
  if(p.group==='Growing kits'){
    panel.append(node('p',dollars(p.price)+' per kit'));
    if(!detail){
      const action=kitAction(p)
      panel.append(node('small',action.note))
      const a=chooseKit(p)
      a.className='go-cart'
      panel.append(a)
      return panel
    }
    panel.append(node('p',p.mats/3+' of each · Purple Kohlrabi, Broccoli for Micros and Moss Curled Cress.'));
    if(p.curated&&p.shopPage){
      const action=kitAction(p)
      const a=link(action.label,action.href)
      panel.append(node('p',action.note))
      a.className='go-cart';panel.append(a);return panel
    }
    const qty=quantity(1,p.name+' kit quantity'),label=node('label','Kits ');
    label.append(qty);
    panel.append(label,button('Add kit to cart →',()=>{
      if(!qty.reportValidity())return;
      if(mutate(()=>add(p.id,Number(qty.value)))){renderCart();location.hash='cart';}
    }));return panel;
  }
  const step=1;
  const qty=quantity(step,name(p)+' quantity',step);qty.step=step;qty.max=openingCaps[batchKey(p.id)]||1;qty.oninput=()=>showQuantity(qty.value);
  const label=node('label','Quantity ');label.append(qty);
  const price=p.price!==null?dollars(p.price)+(p.model?' each':''):'Price pending';
  const shortcuts={'removable-growing-tray':[1,2,4],'retaining-tray-holder':[1,2,4],'universal-support-rod':[1,4,8,16],'shelf-rail':[1,2,4,8]};
  const options=shortcuts[p.id]||(p.model==='Cover'?[1,2,4]:[]);
  panel.append(node('p',price),label);
  if(options.length&&(!find('.shop')||location.hash==='#product')){
    const picks=node('div');picks.className='part-quantities';
    for(const n of options){
      const pick=button(String(n),()=>{qty.value=n;showQuantity(n);});
      pick.setAttribute('aria-label','Set quantity to '+n);
      picks.append(pick);
    }
    panel.append(picks);
  }
  panel.append(button('Add to cart',()=>{
    if(!qty.reportValidity())return;
    if(mutate(()=>add(p.id,Number(qty.value)/step)))addedMix();
  }));
  return panel;
}
function addedMix(){
  renderCart();
  notice('');
}
function contents(p){
  const details=node('details');details.append(node('summary',p.heights?'Inside the pack · '+p.pieces+' pieces':'Included in this kit'));
  if(p.group==='Growing kits'||p.heights){
    details.append(illustratedContents(p))
    if(p.heights)details.append(node('p',p.layout),node('p','Needs a pair of outward grips on an existing garden. Seed mats and sprayer sold separately.'))
    return details
  }
  const list=node('ul');
  for(const [part,variant,n] of p.contents)list.append(node('li',n+' × '+part+' · '+(['Removable growing tray','Nestable germination cover'].includes(part)?'White':variant)));
  if(p.group==='Growing kits'&&!p.held)list.append(node('li','1 × 120 ml mini trigger sprayer · optional at checkout'));
  details.append(list);
  return details;
}
function productPage(p){
  const page=find('#product'),section=node('div');
  const [label,dest]=p.group==='Growing kits'?['All gardens','kits']:p.group==='Accessories'?['Accessories','accessories']:(p.heights||new URLSearchParams(location.search).get('from')==='expansions')?['Expansion packs','expansions']:['Individual parts','individual-parts'];
  const back=new URL('storefront.html#'+dest,location.href);
  if(dest==='individual-parts'||dest==='expansions')for(const [key,value] of new URLSearchParams(location.search)){
    if(['kit','setup','type','search','sort','scope','page'].includes(key))back.searchParams.set(key,value);
  }
  page.append(link('← '+label,back.href));
  document.title=name(p)+' | Mycelis storefront';
  const display=p.comingSoon && stories[p.id]?{box:node('div'),update(){}}:createItemPreview(photo,catalogue,p);page.append(display.box,section);
  if(p.imageCaption&&p.group!=='Growing kits')section.append(node('small',p.imageCaption));
  section.append(node('h2',p.model?p.name:name(p)));
  const story=stories[p.id];
  if(story){
    const copy=node('div');copy.className='garden-story';copy.dataset.garden=p.id;
    const hook=node('p',story.hook),close=node('p',story.close);
    hook.className='story-hook';close.className='story-close';
    copy.append(hook,node('p',story.body),close);
    const film=button('Watch '+p.name,()=>document.dispatchEvent(new CustomEvent('watch-garden',{detail:p.id})));
    film.className='story-watch';film.dataset.time=seconds(story.slug)+' sec';film.setAttribute('aria-haspopup','dialog');
    section.append(copy,film);
    if(p.comingSoon)productFilm(display.box,story.slug);
  }else section.append(node('p',p.description));
  if(p.heights)section.append(link('Assembly booklet (PDF)','assets/manuals/'+p.name+'-Read.pdf?v=wings255'),link('Find your layout (PDF)','assets/manuals/expansion-fit.pdf?v=wings255'),node('p','Fits six side-snap gardens. Does not fit Alderwick. The white base, mats and sprayer are not included.'),node('p','Save '+dollars(p.loose-p.price)+' compared with buying the parts separately.'));
  if(p.model)partDetails(p,page,section,display);

  if(p.group==='Growing kits'){
    section.append(node('strong',p.positions+' trays · '+p.covers+' covers · '+p.mats+' seed mats'));
    const spare=p.mats-p.positions;
    section.append(node('p','One mat per tray'+(spare?', plus '+spare+' spare'+(spare===1?'':'s')+'.':'.')));
  }
  const plan=planSizes[p.id];
  if(plan){
    const [size,minutes,scale]=plan;
    const facts=node('div');facts.className='shop-facts';
    const status=p.comingSoon?'3D design preview · No dispatch date yet':kitAction(p).note+(p.id==='sakura-steps'?' · Planted kit':' · 3D preview');
    facts.append(node('small',status),node('strong','Approx. '+size+' cm'),
      node('p','Model width × depth × height. The footprint is '+scale+'. Allow room for growth.'),
      node('p','Allow '+minutes+' minutes a day. Kohlrabi and broccoli can be ready in about 10–14 days.'),
      link('See harvest times and grow with your own seeds ↓','#grow-again'),
      node('small','Mycelis Limited · Christchurch, New Zealand'));
    facts.querySelector('a').onclick=event=>{
      event.preventDefault()
      const guide=find('#grow-again')
      guide.focus({preventScroll:true})
      guide.scrollIntoView({block:'start'})
    }
    if (p.group==='Growing kits') {
      const kit=p.id==='half-landing'?'starter':p.id;
      facts.append(link('See two alternative builds →','builds.html#'+kit));
    }
    section.append(facts);
  }
  section.append(productControls(p,true,display));
  if(!p.comingSoon)section.append(node('small','Tracked delivery · '+(p.group==='Growing kits'?'First kit NZ$8 South Island or NZ$10 North Island. Each additional kit adds NZ$4.':'Extras only, '+dollars(commerce.nonKitDelivery)+' South Island or '+dollars(commerce.nonKitDelivery+commerce.northSurcharge)+' North Island. Add to a kit for no extra delivery charge.')+' Rural +NZ$6 per order.'));
  if(p.group==='Growing kits'&&!plan)section.append(node('p','Start with the covered tray off the frame. Once uncovered, gently tilt the tray to pour off any pooled water before shelving it. Keep the mat damp.'),link('How to grow your first tray','discover.html#mats'));

  if(plan)section.append(find('#grow-again-template').content.cloneNode(true));
  if(p.contents)section.append(contents(p));
  if(p.group==='Growing kits'){
    const materials=find('#kit-mats .mat-materials');
    if(materials)section.append(materials.cloneNode(true));
    const base='storefront.html?kit='+encodeURIComponent(p.kitId||p.id);
    section.append(link('Find parts for '+p.name+' →',base+'#individual-parts'),link('See how to connect an expansion →',base+'#expansions'));
  }
}
function shopTile(product){
  const tile=node('article');
  const title=node('h3');
  title.append(link(product.group==='Seed mats'?product.variant:name(product),url(product)));
  const display=createItemPreview(photo,catalogue,product);
  if(product.group==='Growing kits'){
    const view=link('',url(product));
    view.className='garden-photo';view.setAttribute('aria-label','View '+product.name);
    view.append(display.box);tile.append(view,title);
  }else tile.append(display.box,title);
  if(bottleNames[product.id])tile.append(node('small',product.description));
  if(product.group==='Growing kits')tile.append(Object.assign(node('p',stories[product.id]?.hook||product.description),{className:'story-short'}),node('small',product.positions+' trays · '+product.covers+' covers · '+product.mats+' seed mats'));
  tile.append(productControls(product,false,display));
  return tile;
}
function department(id,choices){
  const section=find('#'+id);
  const grid=node('div');grid.className='purchase-grid';section.append(grid);
  const replacements=node('details');
  const secondary=node('div');secondary.className='purchase-grid';
  replacements.append(node('summary','Kit-specific replacements'),secondary);
  for(const product of choices){
    const isReplacement=/^(contour-base-set-|canopy-base-panel-|treehouse-base-panel-)/.test(product.id);
    const tile=shopTile(product);tile.dataset.family=product.group==='Bases'?'bases':'pieces';(isReplacement?secondary:grid).append(tile);
  }
  if(secondary.childElementCount)section.append(replacements);
}
function renderCart(){
  const target=find('[data-cart]');
  const selectedExtras=new Map([...target.querySelectorAll('.garden-extras select')].map(el=>[el.getAttribute('aria-label'),el.value]));
  let c;
  try{c=cart();}catch{target.replaceChildren(node('p','Your saved cart could not be opened.'),button('Start a new cart',()=>{localStorage.removeItem('mycelis-store-cart-v1');renderCart();}));return;}
  if(sessionStorage.getItem('mycelis-kit-resized')){
    notice('Kits now include our curated mix. Starter and Corner Nook have 3 mats each. Sakura Steps and Lantern District have 6 each. Your extra refill packs are unchanged.');
    sessionStorage.removeItem('mycelis-kit-resized');
  }
  if(sessionStorage.getItem('mycelis-mats-changed')){
    notice('Some saved seed mats are no longer available. Please review your selections.');
    sessionStorage.removeItem('mycelis-mats-changed');
  }
  if(sessionStorage.getItem('mycelis-retired-set')){notice(Object.keys(c.items).length?'Discontinued items were removed. Your other selections are still in your cart.':'The items you saved are no longer available.');sessionStorage.removeItem('mycelis-retired-set');}
  const q=quoteStore(c);
  const order={items:c.items||{},island:q.island,rural:q.rural};
  if(q.sprayers.skipped)order.skipSprayers=q.sprayers.skipped;

  target.replaceChildren();
  if(!q.lines.length){
    const empty=node('div');empty.className='cart-empty';
    empty.append(partIcon('cart'),node('h3','Your cart is empty'),link('Shop kits','#kits'),link('Browse parts','#individual-parts'),link('Seed mats','refills.html'));
    target.append(empty);return;
  }
  const list=node('div'),summary=node('aside');
  list.className='order-list';summary.className='order-summary';
  summary.setAttribute('aria-label','Order summary');
  target.append(list,summary);
  list.append(node('h3','Items in your cart'),link(q.refill.packs?'Edit seed mats':'Add seed mats','refills.html'));
  function update(fn){
    if(mutate(()=>change(fn)))renderCart();
  }
  const {stock,extras,warning}=firstRelease(q);
  const mixedRefills=q.lines.filter(line=>line.matCount).length>1;
  function refillPrice(total,savings){
    const price=node('strong');
    price.className='refill-price';
    if(savings)price.append(node('del',dollars(total)));
    price.append(node('span',dollars(total-savings)));
    return price;
  }
  for(const {id,n,unit,total,includedMats,matCount} of q.lines){
    const p=catalogue.get(id),row=node('article');row.className='cart-line';
    const display=createItemPreview(photo,catalogue,p);
    display.update(p.parts&&!p.heights?Object.fromEntries(Object.entries(p.parts).map(([sku,qty])=>[sku,qty*n])):{[id]:n*(p.group==='Seed mats'?packPolicy.mats:1)});
    row.append(display.box);
    const detail=node('div');detail.append(p.heights?link(p.name,'#expansions'):p.parts?node('strong',p.name):link(name(p),url(p)));
    if(unit!=null)detail.append(node('small',matCount?packPolicy.mats+' seed mats per pack · '+dollars(unit)+' per pack':dollars(unit)+' each'));
    if(includedMats){
      const caption=n>1?'Mats per kit':'Included mats';
      if(includedMats.length>55){
        const mix=node('details');
        mix.append(node('summary',caption+' · '+p.mats),node('small',includedMats));
        detail.append(mix);
      }else detail.append(node('small',caption+' · '+includedMats));
    }
    if(p.contents)detail.append(contents(p));
    if(p.comingSoon){
      detail.append(soonLabel());
      row.append(detail,node('span','× '+n),node('strong',dollars(total)),button('Remove',()=>update(c=>delete c.items[id])));
      list.append(row);continue;
    }

    if(matCount){
      // Rewards are shared across varieties. Show a mixed discount once, below the lines.
      const savings=mixedRefills?0:q.refill.savings;
      if(n>1)detail.append(node('small',matCount+' seed mats'+(savings?' · You save '+dollars(savings):'')));
      const picker=matStepper(p,n,Math.min(varietyLimit,n+refillLimit-q.refill.packs),by=>{update(c=>{c.items[id]+=by;});const controls=target.querySelector('[data-mat-line="'+id+'"]')?.querySelectorAll('button');if(controls){const b=controls[by>0?1:0];(b.disabled?controls[by>0?0:1]:b).focus({preventScroll:true});}});
      picker.dataset.matLine=id;row.append(detail,picker,refillPrice(total,savings),button('Remove',()=>update(c=>delete c.items[id])));list.append(row);continue;
    }
    const input=quantity(n,name(p)+' cart quantity');
    const key=batchKey(id);
    input.max=Math.max(n,n+(openingCaps[key]||0)-(stock[key]??extras[key]??0));
    input.onchange=()=>{if(input.reportValidity())update(c=>{c.items[id]=Number(input.value);});};
    const label=node('div');label.className='cart-stepper';
    const adjust=(symbol,delta)=>{
      const b=button(symbol,()=>{input.value=Number(input.value)+delta;input.onchange();target.querySelector('[data-item="'+id+'"]')?.focus({preventScroll:true});});
      b.setAttribute('aria-label',(delta<0?'Decrease ':'Increase ')+name(p)+' quantity');
      b.disabled=delta<0?n===1:n>=Number(input.max);return b;
    };
    input.dataset.item=id;
    label.append(adjust('−',-1),input,adjust('+',1));

    row.append(detail,label,node('strong',unit===null?'Price pending':dollars(total)),button('Remove',()=>update(c=>delete c.items[id])));list.append(row);
  }
  if(mixedRefills){
    const {packs,mats,cents,savings}=q.refill;
    const combined=node('div'),info=node('div');
    combined.className='refill-total';
    info.append(node('strong','Seed mats · '+packs+' packs · '+mats+' mats'));
    if(savings)info.append(node('small','You save '+dollars(savings)+' across all varieties'));
    combined.append(info,refillPrice(cents+savings,savings));
    list.append(combined);
  }
  function moneyRow(parent,title,amount,total=false){
    const row=node('div');row.className='money-row'+(total?' total-row':'');
    row.append(node('span',title),node('strong',amount));parent.append(row);
  }
  const ordered=q.lines.map(line=>catalogue.get(line.id));
  const garden=ordered.some(p=>p.group==='Growing kits'&&!p.held);
  const extra=ordered.some(p=>p.heights);
  const repair=ordered.some(p=>p.model)&&!garden&&!extra;
  if((garden||extra||repair)&&q.subtotal!==null){
    const extras=node('section');extras.className='garden-extras';
    const offer=(title,choices,copy)=>{
      if(!choices.length)return;
      const card=node('article'),select=node('select'),picture=node('div'),hint=node('small');
      select.setAttribute('aria-label',title);
      for(const p of choices)select.add(new Option(p.heights?p.name+' · '+p.positions+(p.positions===1?' tray':' trays'):p.variant,p.id));
      if(choices.some(p=>p.id===selectedExtras.get(title)))select.value=selectedExtras.get(title);
      const addOne=button('',()=>{
        const id=select.value;
        if(!mutate(()=>add(id)))return;
        renderCart();
        const field=target.querySelector('[data-item="'+id+'"],[data-mat-line="'+id+'"] button:not(:disabled)');
        field?.focus({preventScroll:true});
      });
      select.onchange=()=>{
        const p=catalogue.get(select.value);
        picture.replaceChildren(photo(p));
        hint.textContent=copy(p);
        addOne.textContent=(p.heights?'Add expansion':'Add 1 pack')+' · '+dollars(p.heights?p.price:commerce.matPack);
      };
      select.onchange();
      card.append(picture,node('strong',title),select,hint,addOne);
      extras.append(card);
    };
    if(!q.refill.packs){
      const included=new Set(ordered.filter(p=>p.curated).flatMap(p=>
        p.contents.filter(([part])=>part==='Seed mat').map(([,variety])=>variety)));
      const seeds=Object.values(varieties).map(id=>catalogue.get(id)).sort((a,b)=>Number(included.has(a.variant))-Number(included.has(b.variant)));
      offer('Your next harvest',seeds,()=>garden?'One extra pack of three, separate from your included mats.':'One pack of three seed mats for your trays.');
    }
    if(garden&&!extra){
      offer('More growing space',expansionPacks.filter(p=>!catalogue.get(p.id).held && ordered.some(item=>p.compatibleGardens.includes(item.id))),()=> 'Requires an existing side-snap base. Covers included. Seed mats sold separately.');
    }
    if(extras.childElementCount){
      const heading=node('h4',repair?'One delivery for parts and refills':'Optional extras');
      extras.prepend(heading,node('p',garden&&!q.refill.packs?'Add seed mats at no extra shipping cost.':'Add to this order without paying another delivery fee.'));
      target.append(extras);
    }
  }
  let bottleOffer;
  if(!garden&&!c.items['spray-bottle']){
    const bottle=catalogue.get('spray-bottle'),offer=node('aside');offer.className='spray-offer';
    offer.append(node('strong','Need a 120 ml trigger sprayer?'),button('Add sprayer · '+dollars(bottle.price),()=>{
      update(c=>{if(!c.items[bottle.id])c.items[bottle.id]=1;});
      target.querySelector('[data-item="spray-bottle"]')?.focus({preventScroll:true});
    }));bottleOffer=offer;
  }
  if(bottleOffer)target.append(bottleOffer);
  summary.append(node('h3','Order summary'));
  const {sprayers}=q;
  if(sprayers.kits){
    const box=node('div'),label=node('label');
    box.className='sprayer-choice';
    box.append(node('strong','120 ml mini trigger sprayer'));
    const single=sprayers.kits===1;
    const choice=single?Object.assign(node('input'),{type:'checkbox',checked:!!sprayers.skipped}):quantity(sprayers.skipped,'Sprayers to skip',0);
    choice.id='skip-sprayers';
    if(!single)choice.max=sprayers.kits;
    const saving=dollars(sprayers.credit);
    label.append(choice,node('span',single?'Skip the sprayer and save '+saving:'Sprayers to skip · save '+saving+' each'));
    choice.onchange=()=>{
      if(!choice.reportValidity())return;
      const n=single?Number(choice.checked):choice.valueAsNumber;
      update(c=>{if(n)c.skipSprayers=n;else delete c.skipSprayers;});
      find('#skip-sprayers')?.focus({preventScroll:true});
    };
    box.append(label);
    if(!single)box.append(node('small',sprayers.included+' of '+sprayers.kits+' kit sprayers included'));
    summary.append(box);
  }
  const amount=q.subtotal;
  moneyRow(summary,q.refill.savings?'Subtotal before rewards':'Subtotal',amount===null?'Unavailable':dollars(amount+q.refill.savings+sprayers.savings));
  if(sprayers.savings)moneyRow(summary,'Sprayers skipped × '+sprayers.skipped,'−'+dollars(sprayers.savings));
  if(q.refill.savings)moneyRow(summary,'Harvest Rewards','−'+dollars(q.refill.savings));
  if(q.refill.packs){
    const progress=harvestMeter();
    progress.update(q.refill.packs);
    summary.append(progress.meter);
    if(q.refill.next)summary.append(link(rewardHint(q.refill)+' →','refills.html#bundle'));
  }
  const base=(q.containsKit?commerce.delivery:commerce.nonKitDelivery)+q.additionalKitAmount;
  const island=Object.assign(node('select'),{id:'delivery-island',required:true});
  const destination=node('label','Tracked delivery');
  destination.htmlFor=island.id;
  destination.className='delivery-choice';
  island.append(new Option('Choose an island',''),new Option('South Island · '+dollars(base),'south'),
    new Option('North Island · '+dollars(base+commerce.northSurcharge),'north'));
  island.options[0].disabled=true;
  island.value=q.island||'';
  island.onchange=()=>{
    const selected=island.value;
    if(!mutate(()=>change(c=>{c.island=selected;}))){island.value=q.island||'';return;}
    renderCart();
    find('#delivery-island').focus({preventScroll:true});
  };
  destination.append(island);
  summary.append(destination);
  const deliveryPrice=n=>q.island?dollars(n):dollars(n)+'–'+dollars(n+commerce.northSurcharge);
  if(q.additionalKits){
    moneyRow(summary,'First kit delivery',deliveryPrice(q.standardDelivery-q.additionalKitAmount));
    moneyRow(summary,'Additional kits × '+q.additionalKits,dollars(q.additionalKitAmount));
  }else{
    moneyRow(summary,'Delivery',deliveryPrice(q.standardDelivery));
    if(q.containsKit)summary.append(node('small','Each additional garden kit adds '+dollars(commerce.additionalKitDelivery)+' to delivery.'));
  }
  const rural=Object.assign(node('input'),{id:'rural-delivery',type:'checkbox',checked:q.rural});
  const label=node('label');label.className='rural-option';
  label.append(rural,node('span','Rural delivery (+'+dollars(commerce.ruralSurcharge)+')'));
  rural.onchange=()=>{
    const selected=rural.checked;
    if(!mutate(()=>change(c=>{c.rural=selected;}))){rural.checked=!selected;return;}
    renderCart();
    find('#rural-delivery').focus({preventScroll:true});
  };
  summary.append(label);
  if(q.rural)moneyRow(summary,'Rural surcharge',dollars(q.ruralAmount));
  moneyRow(summary,'Total',amount===null?'Unavailable':deliveryPrice(amount+q.delivery),true);
  const checkout=button('Continue to test checkout →',()=>{
    const url=new URL('https://mycelis-virelis-private-store.growmycelis.workers.dev/store/modular-checkout.html');
    url.hash=new URLSearchParams({cart:JSON.stringify(order)}).toString();
    window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:'test_checkout_start'}}));
    location.assign(url);
  });
  const gardens=ordered.filter(kit=>kit?.curated && kit.shopPage)
  const chosen=gardens.length===1?gardens[0]:null
  const action=chosen && kitAction(chosen)
  const join=link(action?.label||'Email me at launch',action?.href||'index.html#shop-opening');
  join.className='launch-action';
  const testing=node('details');
  testing.hidden=new URLSearchParams(location.search).get('test')!=='1'
  testing.append(node('summary','Tester access'),node('small','Password required. No payment or shipment.'),checkout);
  checkout.disabled=!!q.held.length||!amount||!!warning;
  if(warning)summary.append(node('p',warning));
  else if(checkout.disabled)summary.append(node('p','Remove unavailable items to continue.'));
  if(!q.island)checkout.disabled=true;
  const terms=node('p',garden
    ? (ordersOpen?'Garden pre-order. Pay in full at checkout.':'Kit pre-orders open soon. You’ll pay in full when you order.')
    : (ordersOpen?'Pay in full at checkout.':'Orders open soon.'));
  terms.append(' We’ll dispatch within 4 weeks of ordering. Allow extra time for delivery.');
  summary.append(terms);
  if(garden&&kitsSoldOut)summary.append(node('p','All kits are reserved. Remove kits to order other items.'));
  if(!ordersOpen){
    summary.append(join,node('small','Signing up doesn’t reserve stock or take payment. Your cart stays on this device.'),testing);
    return;
  }
  const message=node('p');message.setAttribute('role','alert');
  const pay=button(garden?'Continue to pre-order →':'Continue to checkout →',async()=>{
    if(pay.disabled)return;
    pay.disabled=true;message.textContent='Opening Stripe…';
    try{
      const {startOrder}=await import('./checkout-client.mjs');
      if(JSON.stringify(cart())!==JSON.stringify(c)){renderCart();return;}
      await startOrder(order);
    }catch(error){
      message.textContent=error.publicMessage||'Checkout is unavailable. Check your cart and try again.';
      pay.disabled=false;
    }
  });
  pay.className='launch-action';pay.disabled=checkout.disabled||(garden&&kitsSoldOut);
  summary.append(link('Ordering and delivery','shopping-info.html#terms'),link('Order privacy','privacy.html#orders'),pay,message);
  window.addEventListener('pageshow',()=>{pay.disabled=checkout.disabled||(garden&&kitsSoldOut);message.textContent='';},{once:true});
}
if(find('.shop')){
  const kitGrid=find('[data-store-kits]');
  kitGrid.className='purchase-grid';
  const firstBatch=kits.filter(p=>!p.held&&!p.comingSoon)
  const accepting=firstBatch.filter(p=>kitAction(p).open)
  if(kitsSoldOut){
    const bar=find('.shop-preview')
    bar.querySelector('span').textContent='All garden kits are reserved. Refills and parts are still available while stocks last.'
    bar.querySelector('a').href='refills.html'
    bar.querySelector('a').textContent='See refills →'
  }
  if(accepting.length){
    const bar=find('.shop-preview')
    bar.querySelector('span').textContent=kitAction(accepting[0]).note
    const link=bar.querySelector('a')
    link.href='#kits'
    link.textContent='See available kits →'
  }
  firstBatch.sort((a,b)=>Number(b.id==='lantern-district')-Number(a.id==='lantern-district'))
  kitGrid.append(...firstBatch.map(shopTile));
  const future=kits.filter(p=>p.comingSoon);
  if(future.length){
    const previews=node('div');
    previews.className='purchase-grid';
    previews.dataset.storeKits='future';
    previews.append(...future.map(shopTile));
    kitGrid.after(node('h2','Planned for later'),previews);
  }
  const expansion=find('#expansions');
  expansion.append(node('p','Rise and Canopy fit Starter, Corner Nook, Sakura Steps, Lantern District, Waterway and The Citadel. Neither fits Alderwick. The white base in each picture shows your existing garden. Seed mats and sprayers are sold separately. Canopy is still in testing.'));
  const packGrid=node('div');
  for(const pack of expansionPacks){
    const p=catalogue.get(pack.id);
    const tile=node('article'),cost=node('div'),save=p.loose-p.price;
    tile.dataset.packId=p.id;
    const picture=Object.assign(node('img'),{src:p.image,loading:'lazy',alt:p.name+' with '+p.positions+' trays attached to an existing white base on the left'});
    cost.className='pack-price';
    cost.append(node('strong',dollars(p.price)),node('span','Save '+dollars(save)),node('small',dollars(p.loose)+' in individual parts'));
    const detail=contents(p);
    detail.append(link('Assembly booklet (PDF)','assets/manuals/'+p.name+'-Read.pdf?v=wings255'),link('Browse individual parts for '+p.name+' →','storefront.html?kit='+encodeURIComponent(p.name)+'#individual-parts'));
    tile.append(picture,node('small',p.positions+' trays · '+p.covers+' covers · '+p.pieces+' pieces'),node('h3',p.name),cost,...(p.comingSoon?[soonLabel()]:[]),node('p',p.description),detail,
      p.comingSoon?link('Preview pack →',url(p)):
      button('Add to cart',()=>{if(mutate(()=>add(p.id)))addedMix();}));
    packGrid.append(tile);
  }
  packGrid.className='purchase-grid pack-options';expansion.append(packGrid,link('Where to attach your pack · 18 layouts (PDF)','assets/manuals/expansion-fit.pdf?v=wings255'));
  const enterParts=partsBrowser({
    section:find('#individual-parts'),button,packs:expansion,
    addOne(id){if(mutate(()=>add(id)))addedMix();}
  });
  department('accessories',products.filter(p=>p.group==='Accessories'));
  const departments=find('.departments');
  const aisles=[...departments.querySelectorAll('a')].map(a=>document.querySelector(a.hash));
  const library=find('#parts'),header=find('.site-header');
  function markSection(){
    if(library.hidden)return;
    const edge=departments.getBoundingClientRect().bottom+48;
    const current=aisles.filter(s=>s.getBoundingClientRect().top<=edge).at(-1)||aisles[0];
    for(const a of departments.children){
      if(a.hash==='#'+current.id)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  function measureMenu(){
    const height=['fixed','sticky'].includes(getComputedStyle(header).position)?header.offsetHeight:0;
    library.style.setProperty('--header-h',height+'px');
    library.style.setProperty('--menu-h',departments.offsetHeight+'px');
    markSection();
  }
  const observer=new ResizeObserver(measureMenu);
  for(const el of [header,departments,...aisles])observer.observe(el);
  window.addEventListener('scroll',markSection,{passive:true});
  function visit(id){
    const target=document.getElementById(id);
    measureMenu();
    const top=target.querySelector('h2').getBoundingClientRect().top+window.scrollY;
    const offset=parseFloat(library.style.getPropertyValue('--header-h'))+departments.offsetHeight+16;
    window.scrollTo({top:top-offset,behavior:'instant'});
    markSection();
  }
  departments.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a&&a.hash===location.hash){e.preventDefault();visit(a.hash.slice(1));}
  });
  const currentUrl=new URL(location.href);
  const outdated=currentUrl.searchParams.get('product')?.split('::')[0];
  if(retiredParts.has(outdated)){
    currentUrl.searchParams.delete('product');
    if(!currentUrl.hash||currentUrl.hash==='#product')currentUrl.hash='individual-parts';
    history.replaceState(history.state,'',currentUrl);
    find('#individual-parts h2').after(node('p','That earlier design has been retired. Choose your kit to see its current parts.'));
  }
  if(currentUrl.searchParams.get('product')?.startsWith('variety-tag-')){
    currentUrl.searchParams.delete('product');
    if(!currentUrl.hash||currentUrl.hash==='#product')currentUrl.hash='accessories';
    history.replaceState(history.state,'',currentUrl);
    notice('This product has been discontinued.');
  }
  const requestedId=currentUrl.searchParams.get('product');
  const id=requestedId==='starter'?'half-landing':requestedId;
  const product=catalogue.get(id);
  if(product?.group==='Seed mats'&&location.hash==='#product')location.replace(url(product));
  else if(product&&(!product.held||product.comingSoon)&&product.group!=='Seed mats')productPage(product);
  else if(id)notice('This product could not be found. Browse the current range below.');
  renderCart();
  window.addEventListener('pageshow',renderCart);
  window.addEventListener('mycelis:cart-changed',()=>{if(document.querySelector('.kit-film[open]'))renderCart()});
  window.addEventListener('storage',renderCart);
  function showDepartment(event){
    let dest=location.hash.slice(1);
    if(dest==='refills'){
      const query=new URLSearchParams(location.search);
      query.delete('product');query.delete('from');
      location.replace('refills.html'+(query.size?'?'+query:'')+'#bundle');return;
    }
    if(dest==='expand'||dest==='kit-mats')dest='cart';
    if(dest==='product'&&(!product||(product.held&&!product.comingSoon)))dest=id==='watering-bottle'?'accessories':'kits';
    const legacy=dest==='parts'&&['kit','search','page','scope','type','sort'].some(k=>new URLSearchParams(location.search).has(k));
    if(legacy||dest==='kit-parts')dest='individual-parts';
    const active=aisles.some(s=>s.id===dest)?'parts':['kits','parts','product','kit-mats','cart'].includes(dest)?dest:'kits';
    if(event)notice('');
    find('.shop').dataset.screen=active;
    for(const section of document.querySelectorAll('.shop > section'))section.hidden=section.id!==active;
    if(active==='parts')enterParts();
    const section=document.getElementById(active);
    if(active==='cart')find('.cart-head a').href='storefront.html#kits';
    const navDest=active==='cart'?null:active==='kits'||active==='kit-mats'||active==='product'&&product.group==='Growing kits'?'kits':'parts';
    for(const a of document.querySelectorAll('.primary-nav a')){
      if(a.hash==='#'+navDest)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    const title=(active==='parts'&&dest!=='parts'?document.getElementById(dest):section).querySelector('h2');
    document.title=(title?.textContent||'Shop')+' | Mycelis';
    if(event&&title){title.tabIndex=-1;title.focus({preventScroll:true});}
    if(active==='parts'&&dest!=='parts'){
      visit(dest);
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!library.hidden)visit(dest);}));
    }else if(location.hash||event)window.scrollTo({top:0,behavior:'instant'});
  }
  showDepartment();window.addEventListener('hashchange',showDepartment);
  window.addEventListener('storage',()=>{if(location.hash==='#kit-mats')showDepartment();});
}
