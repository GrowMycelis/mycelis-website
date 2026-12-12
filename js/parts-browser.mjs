import {currentParts} from './current-parts.mjs';
import {gardenKits} from './garden-kits.mjs';
import {catalogue} from './store-quote.mjs';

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
  const category=select('Part type',[['','All types'],...[...new Set(currentParts.map(p=>p.category))].map(c=>[c,c])]);
  const sort=select('Sort by',[['','Featured'],['name','Name A–Z'],['low','Price ↑'],['high','Price ↓']]);
  const search=Object.assign(node('input'),{type:'search',placeholder:'Search parts or kits'});
  search.setAttribute('aria-label','Search parts or kits');
  const reset=button('Clear filters',()=>{kit.value=category.value=sort.value=search.value=scope='';render();});
  const status=node('div');status.className='part-status';count.setAttribute('role','status');status.append(count,reset);
  inputs.append(search,kit,category,sort);tools.append(filters,inputs,status);
  section.append(tools,grid,packs);
  let scope='';
  for(const [id,label] of [['','All parts'],['all','Fits every kit'],['shared','Shared by kits'],['specific','Kit-specific'],['packs','Expansion packs']]){
    const b=button(label,()=>{
      scope=id;
      if(['#parts','#expansions'].includes(location.hash))history.replaceState(history.state,'',id==='packs'?'#expansions':'#parts');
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
  function render(){
    const sets=scope==='packs';
    const params=new URLSearchParams();
    for(const [key,value] of Object.entries({kit:kit.value,type:category.value,sort:sort.value,search:search.value,scope:sets?'':scope})){
      if(value)params.set(key,value);
    }
    if(['#parts','#expansions'].includes(location.hash)){
      history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash);
    }
    grid.hidden=sets;packs.hidden=!sets;inputs.hidden=status.hidden=sets;
    for(const b of filters.children)b.setAttribute('aria-pressed',String(scope===b.dataset.scope));
    if(sets)return;
    const terms=clean(search.value).split(/\s+/);
    const rows=currentParts.filter(p=>{
      const n=p.fits.length;
      if(scope==='specific'&&n!==1||scope==='all'&&n!==kits.size||scope==='shared'&&(n===1||n===kits.size))return false;
      if(kit.value&&!p.fits.includes(kit.value)||category.value&&category.value!==p.category)return false;
      const text=clean([p.name,p.category,p.model,p.description,...p.fits.map(k=>kits.get(k))].join(' '));
      return terms.every(word=>text.includes(word));
    });
    if(sort.value)rows.sort((a,b)=>sort.value==='name'?a.name.localeCompare(b.name):(a.price-b.price)*(sort.value==='low'?1:-1));
    count.textContent=rows.length?rows.length+(rows.length===1?' part':' parts')+(kit.value?' for '+kits.get(kit.value):''):'No matches. Try another kit or clear filters.';
    reset.hidden=!(kit.value||category.value||sort.value||scope||search.value);
    grid.replaceChildren(...rows.map(card));
    for(const a of grid.querySelectorAll('a[href*="?product="]')){
      const u=new URL(a.href);
      u.search=new URLSearchParams({product:u.searchParams.get('product')});
      for(const [key,value] of params)u.searchParams.set(key,value);
      a.href=u.href;
    }
  }
  search.oninput=kit.onchange=sort.onchange=category.onchange=render;
  return function enter(){
    const params=new URLSearchParams(location.search);
    for(const [key,menu] of [['kit',kit],['type',category],['sort',sort]]){
      const value=params.get(key);
      menu.value=[...menu.options].some(o=>o.value===value)?value:'';
    }
    search.value=params.get('search')||'';
    scope=['all','shared','specific'].includes(params.get('scope'))?params.get('scope'):'';
    render();
  };
}
