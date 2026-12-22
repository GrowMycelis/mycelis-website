import {currentParts} from './current-parts.mjs?v=lantern144';
import {gardenKits} from './garden-kits.mjs?v=garden147';
import {catalogue} from './store-quote.mjs?v=accessory1';

const kitNames=new Map(gardenKits.map(p=>[p.id,p.name]));
const packNames=[...new Set(currentParts.flatMap(p=>p.packs))];
export function partFit(p){
  const kit=p.locations?.join(' · ')||(p.fits.length===kitNames.size?'All six kits':p.fits.map(id=>kitNames.get(id)).join(' · '));
  const pack=p.packs.length===packNames.length?'Both packs':p.packs.join(' · ');
  return [p.optional?'Optional connection':'',kit,pack,p.custom?'Custom grids':''].filter(Boolean).join(' · ');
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
  const fitBox=node('div'),fitLabel=node('label','Connecting to a garden?');
  const garden=select('Expansion pack fit',[['','Choose a kit'],...kits,['solo','No kit yet']]);
  const advice=node('div');advice.setAttribute('role','status');
  fitBox.className='pack-fit';fitLabel.append(garden);fitBox.append(fitLabel,advice);packs.lastElementChild.before(fitBox);
  garden.onchange=()=>{
    const url=new URL(location.href);
    url.searchParams.set('setup',garden.value);
    history.replaceState(history.state,'',url.pathname+url.search+'#expansions');
    showFit();
  };
  function showFit(){
    const selected=garden.value==='solo'?'':garden.value;
    advice.hidden=!garden.value;
    if(catalogue.get(selected)?.comingSoon){
      advice.textContent=kitNames.get(selected)+' is coming soon. You can grow with Rise on its own.';
      return;
    }
    if(!selected){
      advice.textContent=garden.value==='solo'?'Use either expansion on its own. Keep the two extra rails for joining later.':'';
      return;
    }
    const selectedKit=gardenKits.find(p=>p.id===selected);
    const base=selectedKit.landing;
    const needed=[['Rise','B15']];
    const model=k=>currentParts.find(p=>p.model===k);
    function part(k){
      const a=node('a',model(k).name);
      a.href='storefront.html?product='+model(k).id+'&setup='+selected+'&from=expansions#product';
      return a;
    }
    const list=node('ul');
    for(const [pack,tile] of needed){
      const line=node('li');
      const items=[base,tile,'MossPath'].filter(Boolean);
      line.append(node('strong',pack+' · '));
      for(const [j,k] of [...new Set(items)].entries()){
        if(j)line.append(' + ');
        if(items.filter(x=>x===k).length===2)line.append('2 × ');
        line.append(part(k));
      }
      line.append(' · NZ$'+(items.reduce((n,k)=>n+model(k).price,0)/100).toFixed(2));
      list.append(line);
    }
    const where={'watermill':'Leave both outer trays at base level. Expansion fit is still being tested.',citadel:'Keep the four square bases in place. Expansion fit is still being tested.','alderwick-village':'Keep the outer terraces clear of the sun and moon arches. Expansion fit is still being tested.'};
    advice.replaceChildren(node('strong','Clip onto '+selectedKit.name),
      node('p','Use the two extra rails in your expansion. Line up two pairs of exposed posts with free grooves at the same height. Clip one rail across each pair. Check that both ends seat without forcing them.'),
      node('strong','Optional path between bases'),node('p','Prefer a path at the base instead? These separate parts are for the path only.'),list,
      node('p',where[selected]||(base==='B17'?'Replace the right wing B05 with B17.':'Replace the right end B02 with B16.')),
      node('small','On Rise replace B11 with B15. Face the landings towards each other and bridge them with one Moss path. Fit checked digitally. Physical testing is pending.'));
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
  section.append(tools,grid,pager);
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

    const params=new URLSearchParams();
    if(garden.value||kit.value)params.set('setup',garden.value);
    for(const [key,value] of Object.entries({kit:kit.value,type:category.value,sort:sort.value,search:search.value,scope})){
      if(value)params.set(key,value);
    }
    function saveFilters(){
      if(!entering){
        history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+'#individual-parts');
      }
    }

    for(const b of filters.children)b.setAttribute('aria-pressed',String(scope===b.dataset.scope));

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
    else rows.sort((a,b)=>Number(!!catalogue.get(a.id).comingSoon)-Number(!!catalogue.get(b.id).comingSoon));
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
  let entering=false;
  return function enter(){
    entering=true;
    const params=new URLSearchParams(location.search);
    const chosen=params.get('setup')??params.get('kit');
    garden.value=chosen==='solo'||kits.has(chosen)?chosen:'';
    showFit();
    for(const [key,menu] of [['kit',kit],['type',category],['sort',sort]]){
      const value=params.get(key);
      menu.value=[...menu.options].some(o=>o.value===value)?value:'';
    }
    search.value=params.get('search')||'';
    scope=['all','shared','specific'].includes(params.get('scope'))?params.get('scope'):'';
    more.open=!!(scope||category.value||sort.value);
    page=Math.max(1,parseInt(params.get('page'),10)||1);
    render(true);entering=false;
  };
}
