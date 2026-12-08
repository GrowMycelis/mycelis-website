import {products} from './store-products.mjs';
import {catalogue,quoteStore,availableSpares} from './store-quote.mjs';
import {add,cart,change} from './store-cart.mjs';
import {crops} from './modular-catalog.mjs?v=15';
import {dollars} from './pack-pricing.mjs';

const find=s=>document.querySelector(s);
const node=(tag,text)=>Object.assign(document.createElement(tag),text==null?{}:{textContent:text});
const link=(label,href)=>Object.assign(node('a',label),{href});
const button=(label,fn)=>{
  const b=node('button',label);b.type='button';b.onclick=fn;return b;
};
const kits=products.filter(p=>p.group==='Growing kits');
const preview=find('[data-kit-previews]');
const name=p=>p.variant?p.name+' · '+p.variant:p.name;
const url=p=>'storefront.html?product='+encodeURIComponent(p.id)+'#product';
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
function photo(p){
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
function kitCard(p){
  const card=node('article');
  const a=link('',url(p));a.append(photo(p));a.setAttribute('aria-label','Explore '+p.name);
  card.append(a,node('h3',p.name),node('p',p.positions+' growing positions · '+p.mats+' seed mats'),node('strong',dollars(p.price)));
  if(preview){
    const b=button('Add to cart & visit storefront',()=>{if(mutate(()=>add(p.id)))location.assign('storefront.html#cart');});
    b.setAttribute('aria-label','Add '+p.name+' to cart and visit storefront');card.append(b);
  }else { a.append(...Array.from(card.children).slice(1)); }
  return card;
}
function quantity(start,label,min=1){
  const input=Object.assign(node('input'),{type:'number',min,max:1000,step:1,value:start});
  input.setAttribute('aria-label',label);return input;
}
function productControls(p){
  const panel=node('div');panel.className='product-controls';
  const refill=p.group==='Seed mats',step=refill?3:1;
  const qty=quantity(step,name(p)+' quantity',step);qty.step=step;
  const label=node('label',refill?'Mats ':'Quantity ');label.append(qty);
  const price=p.price!==null?dollars(p.price):refill?'NZ$4.50 per three mats':'Price pending';
  const shortcuts={'removable-growing-tray':[1,2,4],'retaining-tray-holder':[1,2,4],'universal-support-rod':[1,4,8,16],'shelf-rail':[1,2,4,8]};
  const options=shortcuts[p.id]||(p.name==='Curved base connector'?[1,2,4]:[]);
  for(const n of options)label.append(button(String(n),()=>{qty.value=n;}));
  panel.append(node('p',price+' · '+p.status),label,button('Add to cart',()=>{
    if(!qty.reportValidity())return;
    if(mutate(()=>add(p.id,Number(qty.value)/step))){renderCart();notice(name(p)+' added. ');find('[data-notice]').append(link('View cart','#cart'));}
  }));
  return panel;
}
function contents(p){
  const details=node('details');details.append(node('summary','Included in this kit'));
  const list=node('ul');
  for(const [part,variant,n] of p.contents)list.append(node('li',n+' × '+part+' · '+variant));
  details.append(list);return details;
}
function productPage(p){
  const section=find('#product');section.hidden=false;
  document.title=name(p)+' | Mycelis storefront';
  const img=photo(p);if(img)section.append(img);
  section.append(node('h2',name(p)),node('p',p.description));
  if(p.contents)section.append(contents(p));
  section.append(productControls(p),link('View cart →','#cart'));
}
function department(id,choices){
  const section=find('#'+id),select=node('select'),panel=node('article');
  if(id==='parts'){
    const nav=node('nav');nav.setAttribute('aria-label','Parts options');
    nav.append(link('Expand my garden →','builder.html'));
    function filterChoices(list){select.replaceChildren(...list.map(p=>new Option(name(p),p.id)));show();}
    nav.append(button('Replace a part',()=>filterChoices(choices.filter(p=>['Parts','Replacement parts'].includes(p.group)))),button('Browse all parts',()=>filterChoices(choices)));
    section.append(nav);
  }
  const label=node('label','Choose a '+({refills:'variety',parts:'component',accessories:'product'}[id])+' ');
  for(const p of choices)select.add(new Option(name(p),p.id));
  label.append(select);section.append(label,panel);
  function show(){
    const p=catalogue.get(select.value),img=photo(p);panel.replaceChildren();
    if(img)panel.append(img);
    panel.append(productControls(p),link('Details',url(p)));
  }
  select.onchange=show;show();
  if(id==='refills'){
    const gallery=node('div');gallery.className='crop-gallery';
    for(const p of choices){
      const choice=button('',()=>{select.value=p.id;show();for(const b of gallery.children)b.setAttribute('aria-pressed',String(b===choice));});
      choice.setAttribute('aria-pressed',String(select.value===p.id));
      choice.append(photo(p),node('span',p.variant));gallery.append(choice);
    }
    label.hidden=true;panel.before(gallery);
  }
}
function spareSelection(c,q,choices){
  const section=node('section');
  section.append(node('h3','A little extra, on us.'),node('p','Every garden deserves a little room to grow. Choose a few complimentary pieces to keep as spares or use in your next creation.'));
  const used=Object.values(c.gifts).reduce((sum,n)=>sum+n,0);
  const meter=Object.assign(node('progress'),{max:q.allowance,value:used});
  meter.setAttribute('aria-label','Complimentary pieces selected');
  section.append(node('p','Choose up to '+q.allowance+' complimentary pieces · '+(q.allowance-used)+' remaining'),meter);
  for(const p of choices){
    const n=c.gifts[p.id]||0,label=node('label',name(p)+' · NZ$0 ');
    const input=quantity(n,'Complimentary '+name(p),0);
    input.max=Math.min(p.stock-(c.items[p.id]||0),n+q.allowance-used);
    input.onchange=()=>{if(input.reportValidity()&&mutate(()=>change(c=>{if(+input.value)c.gifts[p.id]=+input.value;else delete c.gifts[p.id];})))renderCart();};
    label.append(input);section.append(label);
  }
  section.append(button('Skip complimentary parts',()=>{if(mutate(()=>change(c=>{c.gifts={};})))renderCart();}));
  return section;
}
function renderCart(){
  const target=find('[data-cart]');
  const expanded=target.querySelector('[data-expansion]')?.open;
  let c;
  try{c=cart();}catch{target.replaceChildren(node('p','Your saved cart could not be opened.'),button('Start a new cart',()=>{localStorage.removeItem('mycelis-store-cart-v1');renderCart();}));return;}
  const q=quoteStore(c);
  target.replaceChildren();
  if(!q.lines.length&&!q.designs.length){target.append(node('p','Your cart is empty.'),link('Explore growing kits ↑','#kits'));return;}
  function update(fn){
    let adjusted=false;
    if(mutate(()=>{adjusted=change(fn);})){
      renderCart();
      if(adjusted)notice('Your complimentary selection was adjusted to fit the updated cart.');
    }
  }
  for(const {id,n,unit} of q.lines){
    const p=catalogue.get(id),row=node('article');row.className='cart-line';
    const img=photo(p);if(img)row.append(img);
    const detail=node('div');detail.append(link(name(p),url(p)));
    if(p.contents)detail.append(contents(p));
    const step=p.group==='Seed mats'?3:1;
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
    if(step===3)label.append(node('small','mats'));
    row.append(detail,label,node('strong',unit===null?'Price pending':dollars(unit*n)),button('Remove',()=>update(c=>delete c.items[id])));target.append(row);
  }
  q.designs.forEach((d,i)=>{
    const row=node('article');row.className='cart-line';
    const href='builder.html?garden='+encodeURIComponent(btoa(JSON.stringify(d)))+'#builder';
    row.append(partIcon('garden'),link('Custom garden · '+d.trays.length+' positions · '+d.columns+' × '+d.rows,href),node('span','Design estimate pending'),button('Remove',()=>update(c=>{c.gardens.splice(i,1); const {required}=quoteStore({...c,owned:{}});for(const id of Object.keys(c.owned||{})){if(required[id])c.owned[id]=Math.min(required[id],c.owned[id]);else delete c.owned[id];}})));target.append(row);
  });
  if(q.designs.length){
    const details=node('details');details.dataset.expansion='';details.open=Boolean(expanded);details.append(node('summary','Expansion estimate · account for parts you own'));
    details.append(node('p','Estimates use shared rod stacks. The base, mounting geometry and physical fit need confirmation.'));
    for(const [id,n] of Object.entries(q.required)){
      if(!n)continue;
      const count=c.owned?.[id]||0,label=node('label',catalogue.get(id).name+' · '+n+' required · '+(n-count)+' to add · already own ');
      const input=quantity(count,'Owned '+catalogue.get(id).name,0);input.max=n;
      input.onchange=()=>{if(input.reportValidity())update(c=>{c.owned??={};c.owned[id]=Number(input.value);});};
      label.append(input);details.append(label);
    }
    target.append(details);
  }
  if(q.refill.savings)target.append(node('p','Mixed refill discount −'+dollars(q.refill.savings)));
  target.append(node('h3','Subtotal · '+(q.subtotal===null?'Pricing pending':dollars(q.subtotal))));
  if(q.refill.shortfall)target.append(node('p','Add '+q.refill.shortfall*3+' more mats for a refill-only order.'));
  if(q.lines.some(l=>catalogue.get(l.id).contents)){
    const extras=node('details');extras.append(node('summary','Optional extras'));target.append(extras);
    if(!c.items['watering-bottle'])extras.append(button('Add a watering bottle · NZ$3',()=>update(c=>{c.items['watering-bottle']=1;})));
    extras.append(link('Choose extra seed mat varieties','refills.html#bundle'));
  }
  const spares=availableSpares(c.items);
  if(q.allowance&&spares.length)target.append(spareSelection(c,q,spares));

}
if(preview){
  const status=node('p');status.dataset.previewStatus='';status.setAttribute('role','status');preview.before(status);
  preview.append(...kits.map(kitCard));
}else{
  find('[data-store-kits]').append(...kits.map(kitCard));
  department('parts',products.filter(p=>['Parts','Bases','Replacement parts','Expansion parts'].includes(p.group)));
  department('accessories',products.filter(p=>p.group==='Accessories'));
  department('refills',products.filter(p=>p.group==='Seed mats'));
  const id=new URL(location.href).searchParams.get('product');
  if(catalogue.has(id))productPage(catalogue.get(id));
  else if(id)notice('This product could not be found. Browse the current range below.');
  renderCart();
  window.addEventListener('pageshow',renderCart);
  window.addEventListener('storage',renderCart);
  const nav=find('nav[aria-label="Shop departments"]');
  const icons={kits:photo(kits[0]),refills:photo(products.find(p=>p.group==='Seed mats')),parts:partIcon('tray'),accessories:partIcon('bottle'),cart:partIcon('cart')};
  for(const a of nav.children){const icon=icons[a.hash.slice(1)];if(icon)a.prepend(icon);}
  function showDepartment(){
    const requested=location.hash.slice(1);
    const active=requested==='product' && catalogue.has(id)?'product':Object.hasOwn(icons,requested)?requested:'kits';
    for(const section of document.querySelectorAll('.shop > section'))section.hidden=section.id!==active;
    for(const a of nav.children){if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
    if(location.hash) document.getElementById(active).scrollIntoView({block:'start'});
  }
  showDepartment();window.addEventListener('hashchange',showDepartment);
}
