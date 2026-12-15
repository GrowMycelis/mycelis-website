import {terraceAliases} from './current-parts.mjs?v=square1';
import {partsBrowser,partFit} from './parts-browser.mjs?v=square1';
import {createItemPreview} from './item-preview.mjs?v=balanced';
import {products} from './store-products.mjs?v=starter29';
import {catalogue,quoteStore,kitSku,varieties} from './store-quote.mjs?v=square1';
import {add,cart,change} from './store-cart.mjs?v=square1';
import {crops} from './modular-catalog.mjs?v=15';
import {dollars,packPolicy,rewardHint} from './pack-pricing.mjs?v=starter29';
import {commerce} from './retail.mjs';
import {alternatives} from './alternate-builds.mjs?v=orca56';

import {mixControls,coloured} from './mix-controls.mjs?v=square1';
import {expansionPacks} from './expansion-packs.mjs?v=square1';
import {matchedKit} from './kit-layouts.mjs';
const find=s=>document.querySelector(s);
const node=(tag,text)=>Object.assign(document.createElement(tag),text==null?{}:{textContent:text});
const link=(label,href)=>Object.assign(node('a',label),{href});
const button=(label,fn)=>{
  const b=node('button',label);b.type='button';b.onclick=fn;return b;
};
const kits=products.filter(p=>p.group==='Growing kits');

const bottleNames={'spray-bottle':'120 ml trigger sprayer'};
const name=p=>p.model==='Tray'?p.name+' · White':bottleNames[p.id]||(p.variant?p.name+' · '+p.variant:p.name);
const url=p=>p.group==='Seed mats'?'refills.html?q='+encodeURIComponent(p.variant)+'#bundle':'storefront.html?product='+encodeURIComponent(p.kitId||p.id)+'#product';
function partIcon(id){
  const shapes = {
    cart:'M8 14h7l6 26h26l7-19H18 M23 48a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M41 48a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    spray:'M14 10h24l10 5v5H36v6H25v-8H14z M24 18l-4 10 M25 26h11l6 9v21H19V35z M6 10h3 M5 16l4-1 M6 22l4-3',
    bottle:'M25 8h12v7H25z M28 15v8l-8 8v22h24V31l-9-8v-8',
    rod:'M18 47l26-35 5 4-26 35z',
    rail:'M8 37l41-16 6 5-41 16z M15 40v5l39-16v-4',
    tag:'M18 14h28v19H34l-3 19-3-19H18z M24 23h16',
    connector:'M12 40q22 1 27-24l10 2q-7 32-37 32z',
    base:'M6 35l28-17 24 12-29 19z M17 40l28-17 M19 27l25 13',
    holder:'M7 32l25-15 25 12-24 17z M17 32l15-9 15 7-15 10z',
    tray:'M6 29l24-13 27 12-25 16z M6 29l5 13 21 10 21-14 4-10 M32 44v8',
    garden:'M5 36l17-9 17 8-17 10z M29 20l14-8 16 7-16 10z M33 23v11 M53 23v17 M43 29v15'
  };
  const kind=id==='cart'?'cart':id==='spray-bottle'?'spray':id.includes('bottle')?'bottle':id.includes('rod')?'rod':id.includes('rail')?'rail':id.includes('tag')?'tag':id.includes('connector')?'connector':id.includes('holder')?'holder':id.includes('tray')?'tray':id==='garden'?'garden':'base';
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
  "variety-tag-amaranth-garnet-red",
  "variety-tag-broccoli-for-micros",
  "variety-tag-dark-dragon-pak-choi",
  "variety-tag-moss-curled-cress",
  "variety-tag-purple-kohlrabi",
  "variety-tag-radish-rambo",
]);
function photo(p){
  if(p.id==='spray-bottle')return Object.assign(node('img'),{src:'assets/accessories/trigger-120.webp',alt:'Illustration of a clear 120 ml bottle with a mini trigger',loading:'lazy'});
  if(p.darkImage){
    const frame=node('span');frame.className='kit-finish-picture';
    const light=Object.assign(node('img'),{src:p.image,alt:p.imageCaption||p.name+' garden layout',loading:'lazy'});
    const dark=Object.assign(node('img'),{src:p.darkImage,alt:'',loading:'lazy'});
    frame.append(light,dark);return frame;
  }
  if(p.model)return Object.assign(node('img'),{src:'assets/parts-fit/'+p.model+'-'+(p.fixedFinish||p.variant||'chalk')+'.webp?v=square1',alt:name(p),loading:'lazy'});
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
  try{action();return true;}catch{notice('Could not save that selection. Check the quantity or allow browser storage and try again.');return false;}
}
const gardenNotes={
 starter:'Two trays for trying a new flavour alongside a favourite.',
 window:'A row of three trays for a bright sill.',
 'long-window':'Spread four crops side by side along a longer sill.',
 steps:'Three planting spots step up from front to back.',
 tower:'Three trays share one footprint. Check that light reaches the lower leaves.',
 terrace:'Four trays at different heights keep several flavours within reach.',
 ladder:'Two staggered rows give six crops their own places.',
 canopy:'Seven growing spots branch out across two wings.',
 treehouse:'Nine growing spots at different heights for a bigger mix of crops.'
};
function chooseKit(p){
  return link('View kit →',url(p));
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
  if(p.held){panel.append(node('p',dollars(p.price)+' · Currently unavailable'));return panel;}
  if(coloured.includes(p.base||p.id)||p.name==='Variety tag'){
    panel.append(node('p',dollars(p.price)+' each'),mixControls(p.name==='Variety tag'?{labels:p.id}:{[p.base||p.id]:1},addedMix,null,display.update,p.id));return panel;
  }
  if(p.group==='Growing kits'){
    panel.append(node('p',dollars(p.price)+' per kit'));
    if(!detail){const a=chooseKit(p);a.className='go-cart';panel.append(a);return panel;}
    const qty=quantity(1,p.name+' kit quantity'),label=node('label','Kits ');label.append(qty);qty.oninput=()=>showQuantity(qty.value);
    panel.append(label,button('Add kit & choose included mats →',()=>{
      if(!qty.reportValidity())return;
      const finish='chalk',codes=Array(p.mats/3).fill('br');
      if(mutate(()=>add(kitSku(p.id,finish,codes),Number(qty.value)))){renderCart();location.hash='kit-mats';}
    }));return panel;
  }

  const step=1;
  const qty=quantity(step,name(p)+' quantity',step);qty.step=step;qty.oninput=()=>showQuantity(qty.value);
  const label=node('label','Quantity ');label.append(qty);
  const price=p.price!==null?dollars(p.price):'Price pending';
  const shortcuts={'removable-growing-tray':[1,2,4],'retaining-tray-holder':[1,2,4],'universal-support-rod':[1,4,8,16],'shelf-rail':[1,2,4,8]};
  const options=shortcuts[p.id]||(p.name==='Curved base connector'?[1,2,4]:[]);
  if(!find('.shop') || location.hash==='#product')for(const n of options)label.append(button(String(n),()=>{qty.value=n;showQuantity(n);}));
  panel.append(node('p',price),label,button('Add to cart',()=>{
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
  const list=node('ul');
  for(const [part,variant,n] of p.contents)list.append(node('li',n+' × '+part+' · '+(part==='Removable growing tray'?'White':variant)));
  if(p.group==='Growing kits'&&!p.held)list.append(node('li','1 × 120 ml mini trigger sprayer · optional at checkout'));
  details.append(list);
  if(p.heights)details.append(node('p',(p.heights.length>1?'Press the two D-shaped eyes onto the posts. ':'')+'Use the plugs to cap empty sockets. Two are spares. Seed mats and kit docking panels are sold separately.'));
  return details;
}
function layoutSwitcher(p,box){
  const alt=alternatives[p.kitId||p.id];
  if(!alt)return;
  const panel=node('div'),choices=node('div'),note=node('p'),guide=node('details'),list=node('ol');
  panel.className='kit-layouts';box.replaceWith(panel);
  const image=Object.assign(node('img'),{src:alt.image,alt:p.name+' assembled as '+alt.title,hidden:true});
  const original=button('Original',()=>select(false)),alternate=button(alt.title,()=>select(true));
  choices.setAttribute('role','group');choices.setAttribute('aria-label','Compare two builds of '+p.name);
  choices.append(original,alternate);
  note.setAttribute('aria-live','polite');
  for(const text of alt.notes.slice(1))list.append(node('li',text));
  guide.append(node('summary','How to build '+alt.title),list);
  if(p.id==='alderwick-village')guide.append(link('Full Promenade build guide →','alderwick-promenade.html'));
  else guide.append(node('small','Short rods are 40 mm and tall rods are 80 mm. Heights refer to rod stations. Test stability and tray access before adding water.'));
  panel.append(box,image,choices,note,guide);
  function select(second){
    const description=box.closest('#product').querySelector('h2 + p');
    if(description)description.textContent=second?'Build '+alt.title+' with the parts in this kit.':p.description;
    box.hidden=second;image.hidden=!second;guide.hidden=!second;
    original.setAttribute('aria-pressed',String(!second));alternate.setAttribute('aria-pressed',String(second));
    note.textContent=second?alt.notes[0]:'Two layouts in one kit. Select '+alt.title+' to see the alternate build.';
    const url=new URL(location.href);
    if(second)url.searchParams.set('layout','alternate');else url.searchParams.delete('layout');
    history.replaceState(history.state,'',url);
  }
  select(new URLSearchParams(location.search).get('layout')==='alternate');
}
function productPage(p){
  const page=find('#product'),section=node('div');
  const [label,dest]=p.group==='Growing kits'?['All gardens','kits']:p.group==='Accessories'?['Accessories','accessories']:(p.heights||new URLSearchParams(location.search).get('from')==='expansions')?['Expansion packs','expansions']:['Individual parts','individual-parts'];
  const back=new URL('storefront.html#'+dest,location.href);
  if(dest==='individual-parts'||dest==='expansions')for(const [key,value] of new URLSearchParams(location.search)){
    if(['kit','type','search','sort','scope','page'].includes(key))back.searchParams.set(key,value);
  }
  page.append(link('← '+label,back.href));
  document.title=name(p)+' | Mycelis storefront';
  const display=createItemPreview(photo,catalogue,p);page.append(display.box,section);
  if(p.imageCaption&&p.group!=='Growing kits')section.append(node('small',p.imageCaption));
  section.append(node('h2',name(p)),node('p',gardenNotes[p.id]||p.description));
  if(p.model)section.append(node('small',partFit(p)));
  if(p.group==='Growing kits')layoutSwitcher(p,display.box);
  if(p.group==='Growing kits')section.append(node('strong',p.positions+' trays · '+p.mats+' seed mats'));
  section.append(productControls(p,true,display));
  if(p.group==='Growing kits')section.append(node('p','Grow in a bright indoor spot and water your trays by hand.'),link('How to grow your first tray','guides.html#mats'));

  if(p.contents)section.append(contents(p));
  if(p.group==='Growing kits'){
    const base='storefront.html?kit='+encodeURIComponent(p.kitId||p.id);
    section.append(link('Find parts for '+p.name+' →',base+'#individual-parts'),link('Check expansion pack fit →',base+'#expansions'));
  }
}
function shopTile(product){
  const tile=node('article');
  const title=node('h3');
  title.append(link(product.name==='Variety tag'?'Variety labels':product.group==='Seed mats'?product.variant:name(product),url(product)));
  const display=createItemPreview(photo,catalogue,product);tile.append(display.box,title);
  if(bottleNames[product.id])tile.append(node('small',product.description));
  if(product.group==='Growing kits')tile.append(link('Second build · '+alternatives[product.id].title,url(product).replace('#product','&layout=alternate#product')));
  else if(product.imageCaption)tile.append(node('small',product.imageCaption));
  if(product.group==='Growing kits')tile.append(node('p',gardenNotes[product.id]||product.description),node('small',product.positions+' trays · '+product.mats+' seed mats'));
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
function renderSeedStep(c,q){
 const container=find('[data-included]');container.replaceChildren();
 for(const {id,n} of q.lines){
   const kit=catalogue.get(id);if(kit.group!=='Growing kits')continue;
   const finish=kit.finish||'chalk',codes=kit.codes||Array(kit.mats/3).fill('br'),box=node('fieldset');
   box.append(node('legend',kit.name+' · '+kit.mats+' mats included per kit'));
   if(n>1)box.append(node('p','These flavour choices apply to each of your '+n+' matching kits.'));
   if(!kit.kitId)box.append(node('small','Previously saved kit. Select a flavour to confirm the included mix.'));
   // Checkout groups identical mixes. Keep the shopper's numbered pack order separately.
   let ordered=codes;try{const saved=JSON.parse(localStorage.getItem('mycelis-pack-order:'+id));if(Array.isArray(saved)&&saved.every(k=>Object.hasOwn(varieties,k))&&saved.slice().sort().join('.')===codes.slice().sort().join('.'))ordered=saved;}catch{}
   function saveMix(next,i){
     const key=kitSku(kit.kitId||id,finish,next);
     if(!mutate(()=>change(c=>{delete c.items[id];c.items[key]=(c.items[key]||0)+n;})))return;
     try{localStorage.setItem('mycelis-pack-order:'+key,JSON.stringify(next));}catch{}
     renderCart();
     const group=Array.from(container.children).find(el=>el.dataset.kitLine===key);
     const summary=group?.querySelectorAll('summary')[i];
     summary?.focus({preventScroll:true});
     summary?.scrollIntoView({block:'nearest',behavior:'instant'});
   }
   if(new Set(ordered).size<Math.min(ordered.length,Object.keys(varieties).length)){
     const pick=button(ordered.length>Object.keys(varieties).length?'Try all varieties':'Give each pack a different variety',()=>{
       const spare=Object.keys(varieties).filter(k=>!ordered.includes(k));
       saveMix(ordered.map((k,i)=>ordered.indexOf(k)===i?k:(spare.shift()??k)),0);
     });
     pick.className='mix-suggestion';
     box.append(pick);
   }
   ordered.forEach((code,i)=>{
     const group=node('details'),summary=node('summary'),grid=node('div');group.className='kit-pack';grid.className='kit-varieties';
     const selected=catalogue.get(varieties[code]);if(kit.kitId)summary.append(photo(selected));summary.append(node('strong','Pack '+(i+1)),node('span',kit.kitId?selected.variant:'Choose a variety'),node('small',kit.kitId?'Change':'Choose'));
     group.append(summary,grid);box.append(group);
     for(const [k,sku] of Object.entries(varieties)){const p=catalogue.get(sku),tile=button('',()=>{
       const next=[...ordered];next[i]=k;saveMix(next,i);
     });tile.append(photo(p),node('span',p.variant));tile.setAttribute('aria-pressed',String(!!kit.kitId&&code===k));grid.append(tile);}
   });box.dataset.kitLine=id;container.append(box);
 }
}
function renderCart(){
  const target=find('[data-cart]');
  const selectedExtras=new Map([...target.querySelectorAll('.garden-extras select')].map(el=>[el.getAttribute('aria-label'),el.value]));
  const expanded=target.querySelector('[data-expansion]')?.open;
  let c;
  try{c=cart();}catch{target.replaceChildren(node('p','Your saved cart could not be opened.'),button('Start a new cart',()=>{localStorage.removeItem('mycelis-store-cart-v1');renderCart();}));return;}
  if(sessionStorage.getItem('mycelis-mats-changed')){
    notice('Some saved varieties are unavailable. We removed those mats and labels. Please review your kit choices before checkout.');
    sessionStorage.removeItem('mycelis-mats-changed');
  }
  if(sessionStorage.getItem('mycelis-retired-set')){notice('A discontinued item was removed. Your other selections are still in your cart.');sessionStorage.removeItem('mycelis-retired-set');}
  const q=quoteStore(c);
  const order={items:c.items||{},rural:q.rural};
  if(q.sprayers.skipped)order.skipSprayers=q.sprayers.skipped;
  const bill=q.designs.length?quoteStore(order):q;
  renderSeedStep(c,q);
  target.replaceChildren();
  if(!q.lines.length&&!q.designs.length){
    const empty=node('div');empty.className='cart-empty';
    empty.append(partIcon('cart'),node('h3','Your cart is empty'),link('Shop kits','#kits'),link('Browse parts','#individual-parts'),link('Seed mats','refills.html'));
    target.append(empty);return;
  }
  const list=node('div'),summary=node('aside'),designs=node('div');
  list.className='order-list';summary.className='order-summary';designs.className='saved-designs';
  summary.setAttribute('aria-label','Order summary');
  target.append(list,summary);
  const priced=q.lines.length>0;
  if(priced)list.append(node('h3','Items in your cart'),link(q.refill.packs?'Edit seed mats':'Add seed mats','refills.html'));
  function update(fn){
    if(mutate(()=>change(fn)))renderCart();
  }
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
    if(p.group==='Growing kits')detail.append(link('Edit included mats','#kit-mats'));
    if(matCount){
      // Rewards are shared across varieties. Show a mixed discount once, below the lines.
      const savings=mixedRefills?0:q.refill.savings;
      if(n>1)detail.append(node('small',matCount+' seed mats'+(savings?' · You save '+dollars(savings):'')));
      const picker=matStepper(p,n,n+packPolicy.maxPacks-q.refill.packs,by=>{update(c=>{c.items[id]+=by;});const controls=target.querySelector('[data-mat-line="'+id+'"]')?.querySelectorAll('button');if(controls){const b=controls[by>0?1:0];(b.disabled?controls[by>0?0:1]:b).focus({preventScroll:true});}});
      picker.dataset.matLine=id;row.append(detail,picker,refillPrice(total,savings),button('Remove',()=>update(c=>delete c.items[id])));list.append(row);continue;
    }
    const input=quantity(n,name(p)+' cart quantity');
    input.onchange=()=>{if(input.reportValidity())update(c=>{c.items[id]=Number(input.value);});};
    const label=node('div');label.className='cart-stepper';
    const adjust=(symbol,delta)=>{
      const b=button(symbol,()=>{input.value=Number(input.value)+delta;input.onchange();target.querySelector('[data-item="'+id+'"]')?.focus({preventScroll:true});});
      b.setAttribute('aria-label',(delta<0?'Decrease ':'Increase ')+name(p)+' quantity');
      b.disabled=delta<0?n===1:n>=1000;return b;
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
  q.designs.forEach((d,i)=>{
    const row=node('article');row.className='design-line';
    const match=catalogue.get(matchedKit(d));if(match&&!match.held){
 const offer=node('div');offer.append(node('p','Matching complete garden · '+match.name+' · '+dollars(match.price)+' with '+match.mats+' seed mats.'));
 offer.append(button('Choose complete '+match.name+' kit',()=>update(c=>{c.items[match.id]=(c.items[match.id]||0)+1;c.gardens.splice(i,1);const {required}=quoteStore({...c,owned:{}});for(const k of Object.keys(c.owned||{})){if(required[k])c.owned[k]=Math.min(c.owned[k],required[k]);else delete c.owned[k];}})));
 designs.append(offer);}
    const href='builder.html?garden='+encodeURIComponent(btoa(JSON.stringify(d)))+'#builder';
    const plan=node('div'),info=node('div');
    plan.className='plan-thumb';plan.setAttribute('aria-hidden','true');
    plan.style.gridTemplateColumns='repeat('+d.columns+',1fr)';
    plan.style.gridTemplateRows='repeat('+d.rows+',1fr)';
    for(const [pos] of d.trays){
      const [x,y]=pos.split(',').map(Number),cell=node('i');
      cell.style.gridArea=(y+1)+' / '+(x+1);plan.append(cell);
    }
    info.append(link('Custom garden '+(i+1),href),node('small',d.trays.length+' growing positions · '+d.columns+' × '+d.rows));
    row.append(plan,info,button('Remove',()=>update(c=>{
      c.gardens.splice(i,1);
      const {required}=quoteStore({...c,owned:{}});
      for(const id of Object.keys(c.owned||{})){
        if(required[id])c.owned[id]=Math.min(required[id],c.owned[id]);else delete c.owned[id];
      }
    })));
    designs.append(row);
  });
  if(q.designs.length){
    designs.prepend(node('h3','Saved gardens'),node('p',priced?'These designs are separate from your order.':'Add the parts you need to start your order.'));
    (priced?target:list).append(designs);
    const details=node('details');details.dataset.expansion='';details.open=Boolean(expanded);
    details.append(node('summary','Parts you already own'));
    for(const [id,n] of Object.entries(q.required)){
      if(!n)continue;
      const count=c.owned?.[id]||0,label=node('label'),text=node('span');
      text.append(name(catalogue.get(id)),node('small',n+' needed · '+(n-count)+' to add'));
      const input=quantity(count,'Owned '+catalogue.get(id).name,0);input.max=n;
      input.onchange=()=>{if(input.reportValidity())update(c=>{c.owned??={};c.owned[id]=Number(input.value);});};
      label.append(text,input);details.append(label);
    }
    designs.append(details);
    const estimate=priced?designs:summary;
    estimate.append(node('h3',q.unknownBase?'Parts estimate without custom bases':'Parts estimate'));
    if(q.unknownBase){
      const warning=node('p','You’ll need to supply a custom base for this layout. The parts below won’t make a complete garden on their own. ');
      warning.className='base-warning';
      warning.append(link('Browse complete kits →','storefront.html#kits'));
      estimate.append(warning);
    }
    for(const [id,n] of Object.entries(q.additional)){
      const p=catalogue.get(id);
      moneyRow(estimate,n+' × '+name(p),dollars(p.price*n));
    }
    moneyRow(estimate,'Parts subtotal',dollars(q.componentEstimate),true);
    if(!q.unknownBase)estimate.append(node('small','Includes any grid bases still needed.'));
    if(q.componentEstimate){
      const transfer=button(q.unknownBase?'Add parts without custom bases':'Add parts to cart',()=>update(c=>{
        for(const [id,n] of Object.entries(q.additional))c.items[id]=(c.items[id]||0)+n;
        c.gardens=[];c.owned={};
      }));
      transfer.className='cart-action';estimate.append(transfer,node('small','Replaces the saved designs in this cart with the parts listed above.'));
    }else estimate.append(node('p','You already have all the listed parts.'));
  }
  function moneyRow(parent,title,amount,total=false){
    const row=node('div');row.className='money-row'+(total?' total-row':'');
    row.append(node('span',title),node('strong',amount));parent.append(row);
  }
  if(!priced)return;
  const ordered=q.lines.map(line=>catalogue.get(line.id));
  const garden=ordered.some(p=>p.group==='Growing kits'&&!p.held);
  const extra=ordered.some(p=>p.heights);
  const repair=ordered.some(p=>p.model||p.name==='Variety tag')&&!garden&&!extra;
  if((garden||extra||repair)&&bill.subtotal!==null){
    const extras=node('section');extras.className='garden-extras';
    const offer=(title,choices,copy)=>{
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
    if(!bill.refill.packs){
      const included=new Set(ordered.flatMap(p=>p.codes||[]));
      const seeds=Object.entries(varieties).sort(([a],[b])=>Number(included.has(a))-Number(included.has(b))).map(([,id])=>catalogue.get(id));
      offer('Your next harvest',seeds,()=>garden?'One extra pack of three, separate from your included mats.':'One pack of three seed mats for your trays.');
    }
    if(garden&&!extra){
      offer('More growing space',expansionPacks,()=> 'Stands alone. Connecting to a kit needs two optional base panels. Mats sold separately.');
    }
    if(extras.childElementCount){
      const heading=node('h4',repair?'One delivery for parts and refills':'Optional extras');
      extras.prepend(heading,node('p','Add to this order without paying another delivery fee.'));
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
  const {sprayers}=bill;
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
  const amount=bill.subtotal;
  moneyRow(summary,bill.refill.savings?'Subtotal before rewards':'Subtotal',amount===null?'Unavailable':dollars(amount+bill.refill.savings+sprayers.savings));
  if(sprayers.savings)moneyRow(summary,'Sprayers skipped × '+sprayers.skipped,'−'+dollars(sprayers.savings));
  if(bill.refill.savings)moneyRow(summary,'Harvest Rewards','−'+dollars(bill.refill.savings));
  if(bill.refill.packs && bill.refill.next)summary.append(link(rewardHint(bill.refill)+' →','refills.html#bundle'));
  moneyRow(summary,'NZ delivery',dollars(bill.standardDelivery));
  const rural=Object.assign(node('input'),{id:'rural-delivery',type:'checkbox',checked:bill.rural});
  const label=node('label');label.className='rural-option';
  label.append(rural,node('span','Rural delivery (+'+dollars(commerce.ruralSurcharge)+')'));
  rural.onchange=()=>{
    const selected=rural.checked;
    if(!mutate(()=>change(c=>{c.rural=selected;}))){rural.checked=!selected;return;}
    renderCart();
    find('#rural-delivery').focus({preventScroll:true});
  };
  summary.append(label);
  if(bill.rural)moneyRow(summary,'Rural surcharge',dollars(bill.ruralAmount));
  moneyRow(summary,'Total',amount===null?'Unavailable':dollars(amount+bill.delivery),true);
  const checkout=button('Continue to test checkout →',()=>{
    const url=new URL('https://mycelis-virelis-private-store.growmycelis.workers.dev/store/modular-checkout.html');
    url.hash=new URLSearchParams({cart:JSON.stringify(order)}).toString();
    window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:'test_checkout_start'}}));
    location.assign(url);
  });
  checkout.className='cart-action';
  const needsMix=bill.lines.some(({id})=>catalogue.get(id).group==='Growing kits'&&!catalogue.get(id).kitId);
  checkout.disabled=needsMix||!!bill.held.length||!amount;
  if(needsMix)summary.append(link('Choose your included seed mats to continue →','#kit-mats'));
  else if(checkout.disabled)summary.append(node('p','Remove unavailable items to continue.'));
  summary.append(node('small','Testers need a password. No payment or shipment.'),checkout,link('Join the launch waitlist →','index.html#waitlist'));
}
if(find('.shop')){
  const kitGrid=find('[data-store-kits]');kitGrid.className='purchase-grid';kitGrid.append(...kits.filter(p=>!p.held).map(shopTile));
  const expansion=find('#expansions');
  expansion.append(node('p','Add 1–4 trays. Each pack stands on its own. Seed mats sold separately.'));
  const grid=node('div');grid.className='purchase-grid';
  for(const p of expansionPacks){
    const tile=node('article'),cost=node('div'),save=p.loose-p.price;
    tile.dataset.packId=p.id;
    const picture=Object.assign(node('img'),{src:p.image,loading:'lazy',alt:p.name+' assembled with '+p.positions+' growing positions'});
    cost.className='pack-price';
    cost.append(node('strong',dollars(p.price)),node('span','Save '+Math.round(100*save/p.loose)+'%'),node('small',dollars(p.loose)+' separately'));
    const detail=contents(p);
    detail.append(node('p','Support height · '+p.heights.join(' / ')+' mm'),node('p','Fit the rods before adding the shelf. Each shelf uses two rails and one holder.'));
    detail.append(link('Browse individual parts for '+p.name+' →','storefront.html?kit='+encodeURIComponent(p.name)+'#individual-parts'));
    tile.append(picture,node('small',p.positions+(p.positions===1?' tray':' trays')+' · '+p.pieces+' pieces'),node('h3',p.name),cost,node('p',p.description),detail,
      button('Add to cart',()=>{if(mutate(()=>add(p.id)))addedMix();}));
    grid.append(tile);
  }
  grid.classList.add('pack-options');expansion.append(grid);
  const enterParts=partsBrowser({section:find('#individual-parts'),shopTile,node,button,packs:expansion});
  const labels=products.filter(p=>p.name==='Variety tag');
  department('accessories',products.filter(p=>p.group==='Accessories'&&(p.name!=='Variety tag'||p===labels[0])));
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
  const requestedId=new URL(location.href).searchParams.get('product');
  const id=requestedId==='starter'?'half-landing':terraceAliases.includes(requestedId?.split('::')[0])?requestedId.replace(/^[^:]+/,'part-garden-terrace'):requestedId;
  const product=catalogue.get(id);
  if(product?.group==='Seed mats'&&location.hash==='#product')location.replace(url(product));
  else if(product&&!product.held&&product.group!=='Seed mats')productPage(product);
  else if(id)notice('This product could not be found. Browse the current range below.');
  renderCart();
  window.addEventListener('pageshow',renderCart);
  window.addEventListener('storage',renderCart);
  function showDepartment(event){
    let dest=location.hash.slice(1);
    if(dest==='refills'){
      const query=new URLSearchParams(location.search);
      query.delete('product');query.delete('from');
      location.replace('refills.html'+(query.size?'?'+query:'')+'#bundle');return;
    }
    if(dest==='expand')dest='kit-mats';

    if(dest==='kit-mats'&&!find('[data-included] fieldset'))dest='kits';
    if(dest==='product'&&(!product||product.held))dest=id==='watering-bottle'?'accessories':'kits';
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
