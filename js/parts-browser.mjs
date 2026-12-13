import {currentParts} from './current-parts.mjs?v=fit26';
import {gardenKits} from './garden-kits.mjs?v=fit26';
import {catalogue} from './store-quote.mjs?v=fit26';

const kitNames=new Map(gardenKits.map(p=>[p.id,p.name]));
const packNames=[...new Set(currentParts.flatMap(p=>p.packs))];
export function partFit(p){
  const kit=p.locations?.join(' · ')||(p.fits.length===kitNames.size?'All six kits':p.fits.map(id=>kitNames.get(id)).join(' · '));
  const pack=p.packs.length===packNames.length?'All four packs':p.packs.join(' · ');
  return [kit,pack,p.custom?'Custom grids':''].filter(Boolean).join(' · ');
}
export function partsBrowser({section,shopTile,node,button,packs}){
  const kits=new Map(gardenKits.map(p=>[p.id,p.name]));
  const tools=node('div'), filters=node('div'), grid=node('div'), count=node('span');
  tools.className='part-tools'; filters.className='parts-filters'; grid.className='purchase-grid current-grid';
  filters.setAttribute('role','group'); filters.setAttribute('aria-label','Compatibility');
  const inputs=node('div'); inputs.className='part-inputs';
  function select(label,options){
    const menu=node('select');menu.setAttribute('aria-label',label);
    for(const [id,text] of options)menu.add(new Option(text,id));
    return menu;
  }
  const kit=select('Filter by kit',[['','All kits & packs'],...kits,...packNames.map(k=>[k,k]),['custom','Custom grids']]);
  const fitBox=node('div'),fitLabel=node('label','Which garden do you have?');
  const garden=select('Expansion pack fit',[['','Compare kits'],...kits,['solo','No kit yet']]);
  const advice=node('div');advice.setAttribute('role','status');
  fitBox.className='pack-fit';fitLabel.append(garden);fitBox.append(fitLabel,advice);packs.lastElementChild.before(fitBox);
  garden.onchange=()=>{kit.value=garden.value==='solo'?'':garden.value;render();};
  function showFit(){
    garden.value=kit.value||(garden.value==='solo'?'solo':'');
    if(!kit.value){
      advice.textContent=garden.value==='solo'?'All bases are included. No extra parts needed.':'Select a kit to find the two optional panels for joining. You can also place the pack alongside your garden.';
      return;
    }
    function product(p){
      const a=node('a',p.name);
      a.href='storefront.html?product='+encodeURIComponent(p.id)+'&kit='+kit.value+'&from=expansions#product';
      return a;
    }
    const docks=currentParts.filter(p=>p.category==='Kit docking panels'&&p.fits.includes(kit.value));
    const grid=model=>product(currentParts.find(p=>p.model===model));
    const steps=node('ol'),outer=node('li'),base=node('li');
    outer.append('Swap one outer panel for ',product(docks[0]),' or ',product(docks[1]),'.');
    base.append('Low Rise or Double Loft — replace Solo with ',grid('GridEye'),'.',node('br'),'Garden Steps or Twin Terraces — replace Post with ',grid('Through'),'.');
    steps.append(outer,base);
    advice.replaceChildren(node('strong','To connect to '+kits.get(kit.value)),steps,node('small','Both panels sold separately. D-shaped joints only. Fit testing underway.'));
  }
  const category=select('Part type',[['','All types'],...[...new Set(currentParts.map(p=>p.category))].map(c=>[c,c])]);
  const sort=select('Sort by',[['','Featured'],['name','Name A–Z'],['low','Price ↑'],['high','Price ↓']]);
  const search=Object.assign(node('input'),{type:'search',placeholder:'Search parts'});
  search.setAttribute('aria-label','Search parts or kits');
  const reset=button('Clear filters',()=>{kit.value=category.value=sort.value=search.value=scope='';render();});
  const status=node('div');status.className='part-status';count.setAttribute('role','status');status.append(count,reset);
  const more=node('details'),options=node('div'),pager=node('nav');
  options.className='part-inputs';options.append(category,sort);
  more.append(node('summary','Compatibility, type & sorting'),filters,options);
  inputs.append(search,kit);tools.append(inputs,more,status);
  pager.className='parts-pages';pager.setAttribute('aria-label','Part results');
  let page=1;
  const size=12;
  function jump(n){
    page=n;render(true);
    count.tabIndex=-1;count.focus({preventScroll:true});tools.scrollIntoView({block:'start'});
  }
  section.append(tools,grid,pager,packs);
  let scope='';
  for(const [id,label] of [['','Any fit'],['all','Fits every kit'],['shared','Shared by kits'],['specific','Kit-specific']]){
    const b=button(label,()=>{
      scope=id;
      render();
    });b.dataset.scope=id;filters.append(b);
  }
  const cache=new Map();
  function card(p){
    if(!cache.has(p.id)){
      const tile=shopTile(catalogue.get(p.id));
      tile.dataset.part=p.id;
      const fit=node('small',partFit(p));
      fit.className='part-fit';tile.querySelector('h3').after(fit);
      cache.set(p.id,tile);
    }
    return cache.get(p.id);
  }
  const clean=s=>s.toLowerCase().replaceAll('cresent','crescent').replace(/[-·×]/g,' ').trim();
  function render(keepPage){
    if(keepPage!==true)page=1;
    const sets=scope==='packs';
    const params=new URLSearchParams();
    if(sets&&garden.value==='solo'&&!kit.value)params.set('setup','solo');
    for(const [key,value] of Object.entries({kit:kit.value,type:category.value,sort:sort.value,search:search.value,scope:sets?'':scope})){
      if(value)params.set(key,value);
    }
    function saveFilters(){
      if(['#parts','#expansions'].includes(location.hash)){
        history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash);
      }
    }
    grid.hidden=sets;packs.hidden=!sets;tools.hidden=pager.hidden=sets;
    for(const b of filters.children)b.setAttribute('aria-pressed',String(scope===b.dataset.scope));
    if(sets){saveFilters();showFit();return;}
    const terms=clean(search.value).split(/\s+/);
    const rows=currentParts.filter(p=>{
      const n=p.fits.length;
      if(scope==='shared'&&!n)return false;
      if(scope==='specific'&&n!==1||scope==='all'&&n!==kits.size||scope==='shared'&&(n===1||n===kits.size))return false;
      if(kit.value&&!(kit.value==='custom'?p.custom:p.fits.includes(kit.value)||p.packs.includes(kit.value))||category.value&&category.value!==p.category)return false;
      const text=clean([p.name,p.category,p.model,p.description,partFit(p),...p.fits.map(k=>kits.get(k))].join(' '));
      return terms.every(word=>text.includes(word));
    });
    if(sort.value)rows.sort((a,b)=>sort.value==='name'?a.name.localeCompare(b.name):(a.price-b.price)*(sort.value==='low'?1:-1));
    else if(search.value.trim()){
      // Product names take precedence over mentions in compatibility notes.
      const rank=p=>terms.filter(term=>clean(p.name).includes(term)).length;
      rows.sort((a,b)=>rank(b)-rank(a));
    }
    const pages=Math.ceil(rows.length/size);
    if(page>pages)page=1;
    if(page>1)params.set('page',page);
    saveFilters();
    const offset=(page-1)*size;
    pager.hidden=pages<=1;
    const prev=button('← Previous',()=>jump(page-1)),next=button('Next →',()=>jump(page+1));
    prev.disabled=page<=1;next.disabled=page>=pages;
    pager.replaceChildren(prev,node('span',page+' / '+pages),next);
    count.textContent=rows.length?(pages>1?(offset+1)+'–'+Math.min(offset+size,rows.length)+' of ':'')+rows.length+(rows.length===1?' part':' parts')+(kit.value?' for '+(kit.selectedOptions[0].text):''):'No matches. Try another kit or clear filters.';
    reset.hidden=!(kit.value||category.value||sort.value||scope||search.value);
    grid.replaceChildren(...rows.slice(offset,offset+size).map(card));
    for(const a of grid.querySelectorAll('a[href*="?product="]')){
      const u=new URL(a.href);
      u.search=new URLSearchParams({product:u.searchParams.get('product')});
      for(const [key,value] of params)u.searchParams.set(key,value);
      a.href=u.href;
    }
  }
  search.oninput=kit.onchange=sort.onchange=category.onchange=render;
  return function enter(sets){
    const params=new URLSearchParams(location.search);
    garden.value=params.get('setup')==='solo'?'solo':'';
    for(const [key,menu] of [['kit',kit],['type',category],['sort',sort]]){
      const value=params.get(key);
      menu.value=[...menu.options].some(o=>o.value===value)?value:'';
    }
    search.value=params.get('search')||'';
    scope=['all','shared','specific'].includes(params.get('scope'))?params.get('scope'):'';
    if(sets&&!kits.has(kit.value))kit.value='';
    if(sets){scope='packs';category.value=sort.value=search.value='';}
    more.open=!sets&&!!(scope||category.value||sort.value);
    page=Math.max(1,parseInt(params.get('page'),10)||1);
    render(true);
  };
}
