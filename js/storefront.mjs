import {partsBrowser} from './parts-browser.mjs';
import {createItemPreview} from './item-preview.mjs?v=balanced';
import {products} from './store-products.mjs';
import {catalogue,quoteStore,kitSku,varieties} from './store-quote.mjs';
import {add,cart,change} from './store-cart.mjs';
import {crops} from './modular-catalog.mjs?v=15';
import {dollars,packPolicy} from './pack-pricing.mjs';

import {mixControls,coloured} from './mix-controls.mjs?v=current-parts';
import {expansionPacks} from './expansion-packs.mjs';
import {matchedKit} from './kit-layouts.mjs';
const find=s=>document.querySelector(s);
const node=(tag,text)=>Object.assign(document.createElement(tag),text==null?{}:{textContent:text});
const link=(label,href)=>Object.assign(node('a',label),{href});
const button=(label,fn)=>{
  const b=node('button',label);b.type='button';b.onclick=fn;return b;
};
const kits=products.filter(p=>p.group==='Growing kits');
const preview=find('[data-kit-previews]');
const name=p=>p.variant?p.name+' · '+p.variant:p.name;
const url=p=>'storefront.html?product='+encodeURIComponent(p.kitId||p.base||p.id)+'#product';
function partIcon(id){
  const shapes = {
    cart:'M8 14h7l6 26h26l7-19H18 M23 48a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M41 48a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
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
  const kind=id==='cart'?'cart':id.includes('bottle')?'bottle':id.includes('rod')?'rod':id.includes('rail')?'rail':id.includes('tag')?'tag':id.includes('connector')?'connector':id.includes('holder')?'holder':id.includes('tray')?'tray':id==='garden'?'garden':'base';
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
  "variety-tag-basil-sweet-genovese",
  "variety-tag-broccoli-for-micros",
  "variety-tag-bulls-blood-beet",
  "variety-tag-coriander-picante",
  "variety-tag-dark-dragon-pak-choi",
  "variety-tag-moss-curled-cress",
  "variety-tag-purple-kohlrabi",
  "variety-tag-radish-rambo",
  "variety-tag-spinach-santana-f1",
  "variety-tag-sunflower",
  "variety-tag-tasty-tendrils-pea"
]);
function photo(p){
  if(p.darkImage){
    const frame=node('span');frame.className='kit-finish-picture';
    const light=Object.assign(node('img'),{src:p.image,alt:p.imageCaption||p.name+' garden layout',loading:'lazy'});
    const dark=Object.assign(node('img'),{src:p.darkImage,alt:'',loading:'lazy'});
    frame.append(light,dark);return frame;
  }
  if(p.model)return Object.assign(node('img'),{src:'assets/parts-current/'+p.model+'-'+(p.variant||'chalk')+'.webp',alt:name(p),loading:'lazy'});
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
  return button('Choose kit',()=>{
    if(p.held||!mutate(()=>add(kitSku(p.id,'chalk',Array(p.mats/3).fill('br')),1)))return;
    if(!find('.shop')){location.assign('storefront.html#expand');return;}
    renderCart();location.hash='expand';
  });
}
function kitCard(p){
  const card=node('article');
  const a=link('',url(p));a.append(photo(p));a.setAttribute('aria-label','Explore '+p.name);
  card.append(a,node('h3',p.name),node('p',p.positions+' growing positions · '+p.mats+' seed mats'),node('strong',dollars(p.price)));
  if(p.imageCaption)card.append(node('small',p.imageCaption));
  if(preview&&p.held){card.append(node('small','Currently unavailable'));}else if(preview){
    card.append(chooseKit(p));
  }else { a.append(...Array.from(card.children).slice(1)); }
  return card;
}
function quantity(start,label,min=1){
  const input=Object.assign(node('input'),{type:'number',min,max:1000,step:1,value:start});
  input.setAttribute('aria-label',label);return input;
}
function matStepper(p,packs,max,adjust){
  const wrap=node('div'),output=node('output',String(packs*packPolicy.mats));
  wrap.className='pack-stepper cart-stepper';wrap.setAttribute('role','group');wrap.setAttribute('aria-label',p.variant+' mat quantity');
  const down=button('−',()=>adjust(-1)),up=button('+',()=>adjust(1));
  down.setAttribute('aria-label','Remove three '+p.variant+' mats');up.setAttribute('aria-label','Add three '+p.variant+' mats');
  down.disabled=packs<=1;up.disabled=packs>=max;wrap.append(down,output,up);return wrap;
}
function refillPicker(p,display){
  const picker=matStepper(p,0,packPolicy.maxPacks,by=>{
    if(mutate(()=>change(c=>{const next=(c.items[p.id]||0)+by;if(next>0)c.items[p.id]=next;else delete c.items[p.id];}))){
      renderCart();const buttons=picker.querySelectorAll('button');if(buttons[by>0?1:0].disabled)buttons[by>0?0:1].focus({preventScroll:true});
    }
  });
  picker.updatePicture=n=>display.update({[p.id]:n*packPolicy.mats});
  picker.dataset.refill=p.id;return picker;
}
function productControls(p,detail,display){
  const showQuantity=n=>display.update({[p.id]:Number(n)});
  showQuantity(1);
  const panel=node('div');panel.className='product-controls';
  if(p.held){panel.append(node('p',dollars(p.price)+' · Currently unavailable'));return panel;}
  if(coloured.includes(p.base||p.id)||p.name==='Variety tag'){
    panel.append(node('p',dollars(p.price)+' each'),mixControls(p.name==='Variety tag'?{labels:p.id}:{[p.base||p.id]:1},addedMix,null,display.update));return panel;
  }
  if(p.group==='Growing kits'){
    panel.append(node('p',dollars(p.price)+' per kit'));
    if(!detail){panel.append(chooseKit(p));return panel;}
    const qty=quantity(1,p.name+' kit quantity'),label=node('label','Kits ');label.append(qty);qty.oninput=()=>showQuantity(qty.value);
    panel.append(label,button('Add kit & continue →',()=>{
      if(!qty.reportValidity())return;
      const finish='chalk',codes=Array(p.mats/3).fill('br');
      if(mutate(()=>add(kitSku(p.id,finish,codes),Number(qty.value)))){renderCart();location.hash='expand';}
    }));return panel;
  }
  if(p.group==='Seed mats')return refillPicker(p,display);
  const step=1;
  const qty=quantity(step,name(p)+' quantity',step);qty.step=step;qty.oninput=()=>showQuantity(qty.value);
  const label=node('label','Quantity ');label.append(qty);
  const price=p.price!==null?dollars(p.price):'Price pending';
  const shortcuts={'removable-growing-tray':[1,2,4],'retaining-tray-holder':[1,2,4],'universal-support-rod':[1,4,8,16],'shelf-rail':[1,2,4,8]};
  const options=shortcuts[p.id]||(p.name==='Curved base connector'?[1,2,4]:[]);
  if(!find('.shop') || location.hash==='#product')for(const n of options)label.append(button(String(n),()=>{qty.value=n;showQuantity(n);}));
  panel.append(node('p',price),label,button('Add to cart',()=>{
    if(!qty.reportValidity())return;
    if(mutate(()=>add(p.id,Number(qty.value)/step)))addedMix(name(p)+' added. ');
  }));
  return panel;
}
const kitParts=()=>location.hash==='#kit-parts'||(location.hash==='#product'&&new URLSearchParams(location.search).get('from')==='kit-parts');
function addedMix(message){renderCart();const extra=['#accessories','#refills'].includes(location.hash)||location.hash==='#product'&&catalogue.get(new URLSearchParams(location.search).get('product'))?.group==='Seed mats';notice(typeof message==='string'?message:'Added to cart. ');find('[data-notice]').append(link(extra?'Review your cart →':kitParts()?'Choose included kit mats →':'Continue to optional refills →',extra?'#cart':kitParts()?'#kit-mats':'#refills'));}
function contents(p){
  const details=node('details');details.append(node('summary',p.heights?'Inside the pack · '+p.pieces+' pieces':'Included in this kit'));
  const list=node('ul');
  for(const [part,variant,n] of p.contents)list.append(node('li',n+' × '+part+' · '+variant));
  details.append(list);return details;
}
function productPage(p){
  const section=find('#product');section.hidden=false;section.append(link('← '+(p.group==='Growing kits'?'Choose a garden':'Browse items'),p.group==='Growing kits'?'#kits':p.group==='Seed mats'?'#refills':p.group==='Accessories'?'#accessories':kitParts()?'#kit-parts':'#parts'));
  document.title=name(p)+' | Mycelis storefront';
  const display=createItemPreview(photo,catalogue,p);section.append(display.box);
  if(p.imageCaption)section.append(node('small',p.imageCaption));
  section.append(node('h2',name(p)),node('p',gardenNotes[p.id]||p.description));
  if(p.group==='Growing kits')section.append(node('strong',p.positions+' trays · '+p.mats+' seed mats'),node('p','Grow in a bright indoor spot and water your trays by hand.'),link('How to grow your first tray','guides.html#mats'));
  if(p.group==='Seed mats')section.append(link('Explore meal pairings in the seed library','refills.html#bundle'));
  if(p.contents)section.append(contents(p));
  section.append(productControls(p,true,display));
}
function shopTile(product){
  const tile=node('article');
  const title=node('h3');
  title.append(link(product.name==='Variety tag'?'Variety labels':product.group==='Seed mats'?product.variant:name(product),url(product)));
  const display=createItemPreview(photo,catalogue,product);tile.append(display.box,title);
  if(product.imageCaption)tile.append(node('small',product.imageCaption));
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
   box.append(node('legend',kit.name+' · '+kit.mats+' mats included per kit'),node('p',n>1?'These flavour choices apply to each of your '+n+' matching kits.':'Each pack has three mats of one variety. Included in your kit price.'));
   if(!kit.kitId)box.append(node('small','Previously saved kit. Select a flavour to confirm the included mix.'));
   // Checkout groups identical mixes. Keep the shopper's numbered pack order separately.
   let ordered=codes;try{const saved=JSON.parse(localStorage.getItem('mycelis-pack-order:'+id));if(Array.isArray(saved)&&saved.every(k=>Object.hasOwn(varieties,k))&&saved.slice().sort().join('.')===codes.slice().sort().join('.'))ordered=saved;}catch{}
   ordered.forEach((code,i)=>{
     const group=node('details'),summary=node('summary'),grid=node('div');group.className='kit-pack';grid.className='kit-varieties';
     const selected=catalogue.get(varieties[code]);if(kit.kitId)summary.append(photo(selected));summary.append(node('strong','Pack '+(i+1)),node('span',kit.kitId?selected.variant:'Choose a variety'),node('small',kit.kitId?'Change':'Choose'));
     group.append(summary,grid);box.append(group);
     for(const [k,sku] of Object.entries(varieties)){const p=catalogue.get(sku),tile=button('',()=>{
       const next=[...ordered];next[i]=k;const key=kitSku(kit.kitId||id,finish,next);
       if(mutate(()=>change(c=>{delete c.items[id];c.items[key]=(c.items[key]||0)+n;}))){
         localStorage.setItem('mycelis-pack-order:'+key,JSON.stringify(next));renderCart();
         Array.from(container.children).find(el=>el.dataset.kitLine===key)?.querySelectorAll('summary')[i]?.focus({preventScroll:true});
       }
     });tile.append(photo(p),node('span',p.variant));tile.setAttribute('aria-pressed',String(!!kit.kitId&&code===k));grid.append(tile);}
   });box.dataset.kitLine=id;container.append(box);
 }
 for(const picker of document.querySelectorAll('[data-refill]')){
   const n=c.items[picker.dataset.refill]||0,buttons=picker.querySelectorAll('button');picker.updatePicture(n);picker.querySelector('output').textContent=n*packPolicy.mats;buttons[0].disabled=!n;buttons[1].disabled=q.refill.packs>=packPolicy.maxPacks;
 }
 const base=packPolicy.tiers[0],saving=t=>base.cents*t.packs/base.packs-t.cents,offers=packPolicy.tiers.filter(t=>t===base||saving(t)>0);
 const prices=find('[data-refill-prices]');if(!prices.children.length)for(const t of offers){const item=node('li');item.append(node('strong',t.packs*packPolicy.mats+' mats · '+dollars(t.cents)),node('small',saving(t)?'Save '+dollars(saving(t)):'Standard price'));prices.append(item);}
 const info=find('[data-pack-summary]');info.replaceChildren(node('strong','Your refills · '+q.refill.mats+' mats · '+dollars(q.refill.cents)));
 if(q.refill.savings)info.append(node('small','You save '+dollars(q.refill.savings)+' compared with buying three mats at a time.'));
 const next=offers.find(t=>saving(t)>0&&t.packs>q.refill.packs);
 if(next&&q.refill.packs)info.append(node('small','Add '+(next.packs-q.refill.packs)*packPolicy.mats+' more mats for '+next.packs*packPolicy.mats+' at '+dollars(next.cents)+' total.'));

}
function renderCart(){
  const target=find('[data-cart]');
  const expanded=target.querySelector('[data-expansion]')?.open;
  let c;
  try{c=cart();}catch{target.replaceChildren(node('p','Your saved cart could not be opened.'),button('Start a new cart',()=>{localStorage.removeItem('mycelis-store-cart-v1');renderCart();}));return;}
  if(sessionStorage.getItem('mycelis-retired-set')){notice('A discontinued item was removed. Your other selections are still in your cart.');sessionStorage.removeItem('mycelis-retired-set');}
  const q=quoteStore(c);
  const order={items:c.items||{}};
  const bill=q.designs.length?quoteStore(order):q;
  renderSeedStep(c,q);
  target.replaceChildren();
  if(!q.lines.length&&!q.designs.length){
    const empty=node('div');empty.className='cart-empty';
    empty.append(partIcon('cart'),node('h3','Your cart is empty'),link('Shop kits','#kits'),link('Browse parts','#parts'),link('Seed mats','#refills'));
    target.append(empty);return;
  }
  const list=node('div'),summary=node('aside'),designs=node('div');
  list.className='order-list';summary.className='order-summary';designs.className='saved-designs';
  summary.setAttribute('aria-label','Order summary');
  target.append(list,summary);
  const priced=q.lines.length>0;
  if(priced)list.append(node('h3','Items in your cart'),link(q.refill.packs?'Edit refills':'Add refills','#refills'));
  function update(fn){
    if(mutate(()=>change(fn)))renderCart();
  }
  for(const {id,n,unit,total} of q.lines){
    const p=catalogue.get(id),row=node('article');row.className='cart-line';
    const display=createItemPreview(photo,catalogue,p);
    display.update(p.parts&&!p.heights?Object.fromEntries(Object.entries(p.parts).map(([sku,qty])=>[sku,qty*n])):{[id]:n*(p.group==='Seed mats'?packPolicy.mats:1)});
    row.append(display.box);
    const detail=node('div');detail.append(p.parts?node('strong',p.name):link(name(p),url(p)));
    if(unit!=null)detail.append(node('small',dollars(unit)+(p.group==='Seed mats'?' per 3 mats':' each')));
    if(p.contents)detail.append(contents(p));
    if(p.group==='Growing kits')detail.append(link('Edit included mats','#kit-mats'));
    const step=p.group==='Seed mats'?3:1;
    if(step===3){
      const picker=matStepper(p,n,n+packPolicy.maxPacks-q.refill.packs,by=>{update(c=>{c.items[id]+=by;});const controls=target.querySelector('[data-mat-line="'+id+'"]')?.querySelectorAll('button');if(controls){const b=controls[by>0?1:0];(b.disabled?controls[by>0?0:1]:b).focus({preventScroll:true});}});
      picker.dataset.matLine=id;row.append(detail,picker,node('strong',dollars(total)),button('Remove',()=>update(c=>delete c.items[id])));list.append(row);continue;
    }
    const input=quantity(n*step,name(p)+' cart quantity',step);input.step=step;input.max=step*1000;
    input.onchange=()=>{if(input.reportValidity())update(c=>{c.items[id]=Number(input.value)/step;});};
    const label=node('div');label.className='cart-stepper';
    const adjust=(symbol,delta)=>{
      const b=button(symbol,()=>{input.value=Number(input.value)+delta;input.onchange();target.querySelector('[data-item="'+id+'"]')?.focus({preventScroll:true});});
      b.setAttribute('aria-label',(delta<0?'Decrease ':'Increase ')+name(p)+' quantity');
      b.disabled=delta<0?n===1:n>=1000;return b;
    };
    input.dataset.item=id;
    label.append(adjust('−',-step),input,adjust('+',step));

    row.append(detail,label,node('strong',unit===null?'Price pending':dollars(total)),button('Remove',()=>update(c=>delete c.items[id])));list.append(row);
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
    estimate.append(node('h3','Parts estimate'));
    for(const [id,n] of Object.entries(q.additional)){
      const p=catalogue.get(id);
      moneyRow(estimate,n+' × '+name(p),dollars(p.price*n));
    }
    moneyRow(estimate,'Parts subtotal',dollars(q.componentEstimate),true);
    estimate.append(node('small',q.unknownBase?'Custom bases are excluded. You’ll need to supply them separately.':'Includes any grid bases still needed.'));
    if(q.componentEstimate){
      const transfer=button('Add parts to cart',()=>update(c=>{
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
  let bottleOffer;
  if(!c.items['spray-bottle']){
    const bottle=catalogue.get('spray-bottle'),offer=node('aside');offer.className='spray-offer';
    offer.append(node('strong','Did you also need a spray bottle?'),button('Add spray bottle · '+dollars(bottle.price),()=>{
      update(c=>{if(!c.items[bottle.id])c.items[bottle.id]=1;});
      target.querySelector('[data-item="spray-bottle"]')?.focus({preventScroll:true});
    }));bottleOffer=offer;
  }
  if(bottleOffer)target.append(bottleOffer);
  summary.append(node('h3','Order summary'));
  const amount=bill.subtotal;
  moneyRow(summary,'Subtotal',amount===null?'Unavailable':dollars(amount+bill.refill.savings));
  if(bill.refill.savings)moneyRow(summary,'Refill discount','−'+dollars(bill.refill.savings));
  moneyRow(summary,'NZ delivery',dollars(bill.delivery));
  moneyRow(summary,'Total',amount===null?'Unavailable':dollars(amount+bill.delivery),true);
  const checkout=button('Continue to checkout →',()=>{
    const url=new URL('https://mycelis-virelis-private-store.growmycelis.workers.dev/store/modular-checkout.html');
    url.hash=new URLSearchParams({cart:JSON.stringify(order)}).toString();
    window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:'test_checkout_start'}}));
    location.assign(url);
  });
  checkout.className='cart-action';
  checkout.disabled=!!bill.held.length||!amount;
  if(checkout.disabled)summary.append(node('p','Remove unavailable items to continue.'));
  summary.append(checkout,node('small','Password-protected test checkout. No payment or shipment.'));
}
const starterEntry=find('[data-choose-starter]');
if(starterEntry){
  const kit=catalogue.get('half-landing');if(kit&&!kit.held){const action=chooseKit(kit);action.className=starterEntry.className;action.textContent='Choose Starter';starterEntry.replaceWith(action);}
}else if(preview){
  const status=node('p');status.dataset.previewStatus='';status.setAttribute('role','status');preview.before(status);
  preview.append(...kits.filter(p=>!preview.dataset.kitPreviews || p.id===preview.dataset.kitPreviews).map(kitCard));
}else{
  const kitGrid=find('[data-store-kits]');kitGrid.className='purchase-grid';kitGrid.append(...kits.filter(p=>!p.held).map(shopTile));
  const expansion=node('section');expansion.className='expansions';
  expansion.append(node('h3','Expand your garden'),node('p','Each pack stands on its own beside any kit. Join it to a free lipped post on Alderwick or an upgraded Starter using the supplied link. Seed mats sold separately.'));
  const grid=node('div');grid.className='purchase-grid';
  for(const p of expansionPacks){
    const tile=node('article'),cost=node('div'),save=p.loose-p.price;
    tile.dataset.packId=p.id;
    const picture=Object.assign(node('img'),{src:p.image,loading:'lazy',alt:p.name+' assembled with '+p.positions+' growing positions'});
    cost.className='pack-price';
    cost.append(node('strong',dollars(p.price)),node('small',dollars(p.loose)+' separately'),node('span','Save '+Math.round(100*save/p.loose)+'%'));
    const detail=contents(p);
    detail.append(node('p','Each shelf uses two rails and one holder. Fit the rods before adding the shelf. '+(p.heights.length>1?'Use one link between the bases and one to extend your garden.':'Use the link to extend your garden or keep it for later.')));
    tile.append(picture,node('small',p.positions+(p.positions===1?' tray':' trays')+' · '+p.pieces+' pieces · '+p.heights.join(' / ')+' mm supports'),node('h3',p.name),node('p',p.description),detail,cost,
      button('Add to cart',()=>{if(mutate(()=>add(p.id)))addedMix(p.name+' added. ');}));
    grid.append(tile);
  }
  expansion.append(grid);
  const enterParts=partsBrowser({section:find('#parts'),shopTile,node,button,packs:expansion});
  const labels=products.filter(p=>p.name==='Variety tag');
  department('accessories',products.filter(p=>p.group==='Accessories'&&(p.name!=='Variety tag'||p===labels[0])));
  for(const id of Object.values(varieties)){
    const p=catalogue.get(id),tile=node('article');tile.dataset.pack=id;const display=createItemPreview(photo,catalogue,p);tile.append(display.box,node('h4',p.variant),refillPicker(p,display));find('[data-optional-mats]').append(tile);
  }
  const extras=find('#accessories');const details=node('details');details.id='optional-accessories';details.append(node('summary','Optional accessories'),...Array.from(extras.children).slice(1));find('#refills').append(details);

  const requestedId=new URL(location.href).searchParams.get('product');
  const id=requestedId==='starter'?'half-landing':requestedId;
  const product=catalogue.get(id);
  if(product&&!product.held)productPage(product);
  else if(id)notice('This product could not be found. Browse the current range below.');
  renderCart();
  window.addEventListener('pageshow',renderCart);
  window.addEventListener('storage',renderCart);
  // Keep forward navigation after the dynamically generated choices in tab order.
  for(const next of document.querySelectorAll('.shop > section > .journey-next')) next.parentElement.append(next);
  const nav=find('.journey-steps');
  function showDepartment(event){
    let requested=location.hash.slice(1);
    const showPacks=requested==='expansions';
    if(showPacks)requested='parts';
    const hasKit=!!find('[data-included] fieldset');
    const needsKit=['expand','kit-parts','kit-mats'].includes(requested)&&!hasKit;
    if(needsKit){
      history.replaceState(history.state,'','#kits');
      requested='kits';
    }
    if(['kits','expand','kit-parts','kit-mats'].includes(requested))sessionStorage.setItem('mycelis-shop-path','kit');
    if(requested==='start'||!requested)sessionStorage.removeItem('mycelis-shop-path');
    if(requested==='parts')sessionStorage.setItem('mycelis-shop-path','parts');
    const active=requested==='kit-parts'?'parts':requested==='product'&&product?.held?'kits':requested==='product'&&product?'product':requested==='accessories'?'refills':['expand','kit-mats'].includes(requested)&&!hasKit?'kits':['kits','expand','parts','kit-mats','refills','cart'].includes(requested)?requested:'start';
    for(const section of document.querySelectorAll('.shop > section'))section.hidden=section.id!==active;
    const isKitParts=requested==='kit-parts'&&hasKit;
    if(active==='parts'){
      const chosen=Array.from(find('[data-included]').querySelectorAll('fieldset'),el=>catalogue.get(el.dataset.kitLine)).at(-1);
      enterParts(isKitParts,chosen?.kitId||chosen?.id||'');
      if(showPacks)find('[data-scope="packs"]').click();
    }
    for(const a of find('#parts').querySelectorAll('.journey-next')){a.href=isKitParts?'#kit-mats':'#refills';a.textContent='Next →';a.setAttribute('aria-label',isKitParts?'Next: choose included kit mats':'Next: optional refills');}
    find('#parts > a').href=isKitParts?'#expand':'#start';
    for(const a of find('#parts').querySelectorAll('a[href*="?product="]')){const u=new URL(a.href);if(isKitParts)u.searchParams.set('from','kit-parts');else u.searchParams.delete('from');a.href=u.href;}
    const kitRoute=isKitParts||active==='kits'||['expand','kit-mats'].includes(active)||active==='product'&&(catalogue.get(id).group==='Growing kits'||kitParts())||(sessionStorage.getItem('mycelis-shop-path')==='kit'||hasKit&&sessionStorage.getItem('mycelis-shop-path')!=='parts')&&['cart','refills'].includes(active);
    const steps=kitRoute?[['kits','Kit'],['expand','Optional parts'],['kit-mats','Included mats'],['refills','Refills'],['cart','Cart']]:[['parts','Individual items'],['refills','Refills'],['cart','Cart']];
    const current=active==='product'?(kitParts()?'expand':catalogue.get(id).group==='Growing kits'?'kits':catalogue.get(id).group==='Seed mats'?'refills':'parts'):isKitParts?'expand':active;
    find('.shop').dataset.screen=active;nav.hidden=active==='start'||active==='cart';nav.replaceChildren(...steps.map(([dest,title],i)=>{const a=link(title,'#'+dest);a.dataset.step=(i+1)+' of '+steps.length;if(!hasKit&&['expand','kit-mats'].includes(dest)){
        a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title='Choose a kit to unlock this step';
      }
      if(current===dest)a.setAttribute('aria-current','step');return a;}));
    if(active!=='start'&&nav.querySelector('[aria-current]')){
      const toggle=button('All steps',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('steps-open',!open);toggle.textContent=open?'All steps':'Hide steps';});toggle.className='step-menu';toggle.setAttribute('aria-expanded','false');nav.classList.remove('steps-open');nav.prepend(toggle);
    }
    if(needsKit)notice('Choose a kit first to add optional parts and pick its included mats.');
    else if(event)notice('');
    find('[data-kit-step-hint]').hidden=hasKit||!kitRoute||active==='start';
    if(requested==='accessories')details.open=true;
    const section=requested==='accessories'?details:document.getElementById(active);
    if(location.hash||event){const focus=section.querySelector('h2,summary')||section;focus.tabIndex=-1;if(event)focus.focus({preventScroll:true});section.scrollIntoView({block:'start'});}
    document.title=active==='product'?name(catalogue.get(id))+' | Mycelis shop':(section.querySelector('h2,summary')?.textContent||'Shop')+' | Mycelis';
  }
  nav.addEventListener('click',event=>{
    if(event.target.closest('a[aria-current]')&&nav.classList.contains('steps-open'))nav.querySelector('.step-menu').click();
  });
  let previousKit=!!find('[data-included] fieldset');
  new MutationObserver(()=>{
    const selected=!!find('[data-included] fieldset');
    if(selected!==previousKit){previousKit=selected;showDepartment();}
  }).observe(find('[data-included]'),{childList:true,subtree:true});
  showDepartment();window.addEventListener('hashchange',showDepartment);
}
