import {currentParts} from './current-parts.mjs?v=starter249';
import {gardenKits} from './garden-kits.mjs?v=starter249';
import {catalogue} from './store-quote.mjs?v=starter249';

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
  const kit=select('Filter by kit',[['','All kits'],...kits]);
  const fitBox=node('div'),fitLabel=node('label','Which garden do you have?');
  const garden=select('Expansion pack fit',[['','Compare kits'],...kits,['solo','No kit yet']]);
  const advice=node('p');advice.setAttribute('role','status');
  fitBox.className='pack-fit';fitLabel.append(garden);fitBox.append(fitLabel,advice);packs.lastElementChild.before(fitBox);
  garden.onchange=()=>{kit.value=garden.value==='solo'?'':garden.value;render();};
  function showFit(){
    garden.value=kit.value||(garden.value==='solo'?'solo':'');
    if(kit.value==='alderwick-village'){
      advice.textContent='On an expandable 1×1 terrace, line up two free posts with raised lips at the same height. Press the short link over both posts. Older smooth edges need an expandable terrace.';
    }else if(kit.value){
      const edge={'half-landing':'the outside edge of panel 2','corner-nook':'the far end of panel 3','lantern-spire':'a clear outer edge of the tower base','skyline-bench':'the outside edge of panel 4','moon-court':'the open end of panel 1'};
      advice.textContent='For '+kits.get(kit.value)+', use both included side clips on '+edge[kit.value]+'. Slide the plain ends around the two outer sockets just below the rods. Face the dots towards the expansion and press the bases together. Fit testing is underway. You can also use the pack separately.';
    }else if(garden.value==='solo'){
      advice.textContent='Build the pack on its own base. For two bases, join them with one link. Keep the spare link for a future garden.';
    }else advice.textContent='Use the short link for expandable Alderwick terraces or the two prototype side clips for other kits. No replacement base needed.';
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
      const fit=node('small',p.fits.length===kits.size?'Fits every kit':p.fits.map(id=>kits.get(id)).join(' · '));
      if(p.model==='Link')fit.textContent='Alderwick Village · Starter with expansion panel';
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
      if(scope==='specific'&&n!==1||scope==='all'&&n!==kits.size||scope==='shared'&&(n===1||n===kits.size))return false;
      if(kit.value&&!p.fits.includes(kit.value)||category.value&&category.value!==p.category)return false;
      const text=clean([p.name,p.category,p.model,p.description,...p.fits.map(k=>kits.get(k))].join(' '));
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
    count.textContent=rows.length?(pages>1?(offset+1)+'–'+Math.min(offset+size,rows.length)+' of ':'')+rows.length+(rows.length===1?' part':' parts')+(kit.value?' for '+kits.get(kit.value):''):'No matches. Try another kit or clear filters.';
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
    if(sets){scope='packs';category.value=sort.value=search.value='';}
    more.open=!sets&&!!(scope||category.value||sort.value);
    page=Math.max(1,parseInt(params.get('page'),10)||1);
    render(true);
  };
}
