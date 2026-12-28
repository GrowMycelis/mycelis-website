import {currentParts,finishName,partImage} from './current-parts.mjs?v=wings255'
import {gardenKits} from './garden-kits.mjs?v=wing218'
import {expansionPacks} from './expansion-packs.mjs?v=wings255'
import {catalogue} from './store-quote.mjs?v=wings255'
import {dollars} from './pack-pricing.mjs?v=starter29'

const kits=[...gardenKits,...expansionPacks]
const labels=new Map(kits.map(k=>[k.id,k.name]))
const viewNames={waterway:'watermill',starter:'half-landing',alderwick:'alderwick-village',Rise:'expand-rise-duo',Canopy:'expand-canopy'}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,' ').trim()
const searchWords={
  Universal:'base plate hub socket shared snap fit',Extension:'base plate clip clasp shared snap fit',
  Cover:'lid germination dome solid',Tray:'dish tub',Cradle:'reversible clasp clip shelves',Holder:'frame support cradle',
  End80:'timber rod closed',End40:'timber rod closed',Join80:'timber rod socket open joiner stack',
  TimberPair:'timber plug cap dual',Bough:'clasp hook eave lantern balcony rail arch shelf clip',Arch:'archway snap',
  SweptEave:'facade fascia pagoda',KeepShutter:'gate portcullis drawbridge',KeepLiftgate:'portcullis drawbridge',
  WingLink:'clip mill connector post',KeepFork:'hook gate grille drawbridge',
  Waterwheel:'wheel paddle',WheelAxle:'split tip retainer spindle',GroveStar:'sun star',GroveMoon:'moon crescent',
  BloomPetal:'lilac purple blossom',BloomStar:'purple flower',BloomRam:'stem piston'
}
const matchWords=p=>normalize([p.name,p.category,p.model,p.model.replace(/([a-z])([A-Z])/g,'$1 $2'),p.id,p.finish,finishName(p.finish),
  p.description,...(p.aliases||[]),...Object.keys(p.counts).map(id=>labels.get(id)),searchWords[p.model]||'',
  p.fits.includes('citadel')?'castle':'',p.fits.includes('watermill')?'watermill waterway':'',p.finish==='driftwood'?'wooden timber':'',p.finish==='lilac'?'purple':''
].join(' '))
const index=new Map(currentParts.map(p=>[p.id,matchWords(p)]))
const make=(tag,cls,text='')=>Object.assign(document.createElement(tag),{className:cls,textContent:text})
export function partFit(p){
  const gardens=gardenKits.filter(k=>p.counts[k.id])
  const missing=gardenKits.filter(k=>!p.counts[k.id])
  const packs=expansionPacks.filter(k=>p.counts[k.id])
  const list=a=>new Intl.ListFormat('en-NZ').format(a.map(k=>k.name))
  if(!missing.length && packs.length===expansionPacks.length)return 'In every garden and expansion'
  const sets=missing.length===0?'every garden':missing.length===1?'every garden except '+list(missing):list(gardens)
  return 'In '+[sets,packs.length===2?'both expansions':list(packs)].filter(Boolean).join(' · ')
}
export function partDetails(p,page,section,display){
  page.classList.add('part-detail')
  const gallery=make('div','part-gallery'),photo=make('img','part-hero')
  const caption=make('small','part-caption')
  let selected=p.finish
  const controls=make('div','part-angles')
  controls.setAttribute('role','group')
  controls.setAttribute('aria-label','Picture angle')
  display.box.replaceWith(gallery)
  gallery.append(photo,controls,caption)
  for(const [angle,text] of [['main','Kit view'],['reverse','Other side']]){
    const btn=make('button','',text)
    btn.type='button'
    btn.onclick=()=>{
      const reverse=angle==='reverse'
      const finish=reverse?p.finish:selected
      photo.src=partImage(p.model,reverse?'reverse':finish)
      photo.alt=p.name+' in '+finishName(finish)+(reverse?', second angle':'')
      caption.textContent='3D render · '+finishName(finish)+' · '+p.model
      for(const b of controls.children)b.setAttribute('aria-pressed',String(b===btn))
    }
    controls.append(btn)
  }
  controls.firstElementChild.click()
  const rows=make('ul','part-usage')
  for(const [id,n] of Object.entries(p.counts)){
    const li=make('li','')
    const a=make('a','',labels.get(id))
    a.href='storefront.html?kit='+encodeURIComponent(id)+'#individual-parts'
    li.append(a,make('span','',n+' per '+(id.startsWith('expand-')?'pack':'kit')))
    rows.append(li)
  }
  section.append(make('h3','usage-title','Included in'),rows)
  if(!p.fixedFinish){
    const summary=make('div','part-selection')
    summary.hidden=true
    summary.append(display.box)
    section.append(summary)
    const update=display.update
    display.update=items=>{
      update(items)
      const chosen=Object.keys(items).filter(id=>items[id]>0)
      selected=chosen.length===1?catalogue.get(chosen[0]).variant||p.finish:p.finish
      controls.firstElementChild.textContent=selected===p.finish?'Kit view':'Selected colour'
      controls.firstElementChild.click()
      summary.hidden=chosen.length<2
    }
  }
}
function fitPicker(packs){
 const wrap=make('div','pack-fit'),label=make('label','','Which garden do you have?')
 const select=make('select',''),advice=make('div','')
 select.setAttribute('aria-label','Expansion pack fit')
 select.add(new Option('Check where to attach a wing',''))
 for(const k of gardenKits)select.add(new Option(k.name,k.id))
 select.add(new Option('No kit yet','solo'))
 advice.setAttribute('role','status')
 label.append(select);wrap.append(label,advice);packs.lastElementChild.before(wrap)
 function update(){
    const id=select.value
    advice.hidden=!id
    const tips={
      'half-landing':'On Starter and Harvest Station, remove the short end strip. On Low Step, keep both posts and use their free 80 mm grooves.',
      'corner-nook':'Remove the short strip across the sockets at the low end. Slide the wing on and insert two long posts there.',
      'lantern-district':'Leave the lanterns in place. Use the free 80 mm grooves on the two posts marked in the guide. Save two long posts from the pack.',
      'sakura-steps':'On Moonrise, attach at the free end and reuse both posts at 80 mm. Do the same on Garden Path. On Blossom Tower, swap the two short posts for the long ones in the pack.',
      'watermill':'Use the end marked in the guide, clear of the wheel. Lift out the short strip and fit two long posts.',
      'citadel':'Keep the walls and gate in place. Use the free 80 mm grooves on the two marked posts and save two long posts.',
    }
    if(!id){advice.replaceChildren();return}
    if(id==='solo'){
      advice.replaceChildren(make('span','','Both packs need an existing base. For your first grow, '),Object.assign(make('a','','choose a complete garden'),{href:'storefront.html#kits'}),document.createTextNode(' with seed mats and a sprayer.'))
      return
    }
    if(!expansionPacks.some(pack=>pack.compatibleGardens.includes(id))){advice.textContent='Rise and Canopy don’t fit '+labels.get(id)+'. Choose a different garden to check its layout.';return}
    if(!tips[id]){advice.textContent='We haven’t confirmed expansion clearance for '+labels.get(id)+'. Please wait for a tested layout.';return}
    advice.replaceChildren(make('strong','',tips[id]),make('p','','Slide both clips onto the outward grips, 10 cm apart. Older smooth sockets won’t catch the clips.'))

 }
 select.onchange=()=>{
   const url=new URL(location.href)
   if(select.value)url.searchParams.set('setup',select.value)
   else url.searchParams.delete('setup')
   url.hash='expansions';history.replaceState(history.state,'',url);update()
 }
 return id=>{select.value=labels.has(id)&&!id.startsWith('expand-')||id==='solo'?id:'';update()}
}
export function partsBrowser({section,packs,button,addOne}){
 const showFit=fitPicker(packs)
 const tools=make('div','library-tools'), choices=make('div','library-kits'), bar=make('div','library-bar')
 const status=make('div','library-status'),count=make('span',''),grid=make('div','library-grid')
 const value=make('div','parts-value'),pager=make('nav','library-pager')
 pager.setAttribute('aria-label','Part results')
 choices.setAttribute('role','group');choices.setAttribute('aria-label','Check where to attach a wing or expansion')
 count.setAttribute('role','status')
 const fields=make('div','library-fields')
 const search=make('input','')
 search.type='search';search.placeholder='Name, code or kit'
 search.setAttribute('aria-label','Search parts or kits')
 function select(label,options){
    const s=make('select','')
    s.setAttribute('aria-label',label)
    for(const [value,name] of options)s.add(new Option(name,value))
    return s
 }
 const category=select('Part type',[['','All types'],...[...new Set(currentParts.map(p=>p.category))].map(c=>[c,c])])
 const scope=select('Kit compatibility',[['','Included in…'],['all','Every garden kit'],['shared','Several kits'],['specific','One kit only']])
 const sort=select('Sort by',[['','Featured'],['name','Name A–Z'],['low','Price ↑'],['high','Price ↓']])
 const reset=button('Clear filters',()=>{kit=category.value=scope.value=sort.value=search.value='';render()})
 const all=button('All kits & packs',()=>{kit='';render()})
 const focusTitle=make('strong','','Find your garden')
 bar.append(focusTitle,all)
 let kit='',page=1
 const size=12
 for(const p of kits){
    const b=button('',()=>{kit=kit===p.id?'':p.id;render()})
    b.dataset.kit=p.id
    const img=make('img','');img.src=p.image;img.alt='';img.loading='lazy';img.decoding='async'
    b.append(img,make('span','',p.name));choices.append(b)
 }
 const expand=button('Filters',()=>{
    const open=fields.classList.toggle('show-options')
    expand.setAttribute('aria-expanded',String(open))
 })
 expand.className='library-expand'
 expand.setAttribute('aria-expanded','false')
 fields.append(search,expand,category,scope,sort);status.append(count,reset)
 tools.append(bar,choices,fields,status)
 section.append(tools,value,grid,pager)
 function card(p,params){
    const tile=make('article','part-card'),a=make('a','part-link')
    const url=new URL('storefront.html',location.href)
    url.search=new URLSearchParams(params);url.searchParams.set('product',p.id);url.hash='product'
    a.href=url.href
    tile.dataset.part=p.id
    const shot=make('div','part-shot')
    const img=make('img','')
    img.alt='';img.loading='lazy';img.decoding='async';img.src=partImage(p.model,p.finish)
    shot.append(img)
    if(kit)shot.append(make('span','part-qty','× '+p.counts[kit]))
    const meta=make('div','part-meta')
    meta.append(make('h3','',p.name),make('span','part-where',kit?'Included in '+labels.get(kit):partFit(p)))
    a.append(shot,meta);tile.append(a)
    const foot=make('div','part-foot')
    const price=make('div','part-amount')
    price.append(make('strong','',dollars(p.price)))
    const colour=finishName(p.finish)
    price.append(make('small','part-finish',colour))
    const info=make('a','part-more',p.fixedFinish?'Details →':'Colours →')
    info.href=a.href
    info.setAttribute('aria-label',(p.fixedFinish?'Details for ':'Colours for ')+p.name)
    foot.append(price,info)
    const sku=p.fixedFinish?p.id:p.id+'::'+p.finish
    const quick=button('Add to cart',()=>addOne(sku))
    quick.className='part-add'
    quick.setAttribute('aria-label','Add to cart · '+p.name+' · '+colour)
    quick.disabled=!!catalogue.get(sku)?.held
    tile.append(foot,quick)
    return tile
 }
 function jump(n){
   page=n;render(true)
   count.tabIndex=-1;count.focus({preventScroll:true});status.scrollIntoView({block:'start'})
 }
 function render(keep=false,entering=false){
   if(keep!==true)page=1
   const applied=[category,scope,sort].filter(m=>m.value).length
   expand.textContent=applied?'Filters ('+applied+')':'Filters'
   const chosen=!!kit
   all.setAttribute('aria-pressed',String(!chosen))
   for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.kit===kit))
   const terms=normalize(search.value).split(/\s+/).filter(Boolean)
   const rows=currentParts.filter(p=>{
     if(kit&&!p.counts[kit]||category.value&&category.value!==p.category)return false
     const n=p.fits.length
     switch(scope.value){
      case 'shared':if(n<=1||n===gardenKits.length)return false;break
      case 'specific':if(n!==1)return false;break
      case 'all':if(n!==gardenKits.length)return false;break
     }
     return terms.every(t=>index.get(p.id).includes(t))
   })
   if(sort.value==='name')rows.sort((a,b)=>a.name.localeCompare(b.name))
   else if(sort.value)rows.sort((a,b)=>(a.price-b.price)*(sort.value==='low'?1:-1))
   else if(terms.length){
     const score=p=>terms.filter(t=>normalize(p.name+' '+p.model).includes(t)).length
     rows.sort((a,b)=>score(b)-score(a))
   }else if(kit)rows.sort((a,b)=>Object.keys(a.counts).length-Object.keys(b.counts).length)
   const pages=Math.ceil(rows.length/size)
   if(!Number.isSafeInteger(page)||page<1||page>pages)page=1
   const params=new URLSearchParams(location.search)
   for(const k of ['product','kit','type','scope','sort','search','page','from'])params.delete(k)
   for(const [key,v] of Object.entries({kit,type:category.value,scope:scope.value,sort:sort.value,search:search.value.trim(),page:page>1?page:''}))if(v)params.set(key,v)
   if(!entering)history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+'#individual-parts')
   const total=rows.reduce((n,p)=>n+(p.counts[kit]||0),0)
   const result=rows.length?rows.length+(kit?(rows.length===1?' design':' designs'):(rows.length===1?' part':' parts'))+(kit?' · '+total+(total===1?' piece':' pieces'):''):'No matching parts'
   count.replaceChildren(...(kit?[make('span','library-selected',labels.get(kit)+' · ')]:[]),result)
    const pack=expansionPacks.find(x=>x.id===kit)
    value.hidden=!pack
    value.replaceChildren()
    if(pack){
      const note=pack.name+(catalogue.get(kit).comingSoon?' (coming soon)':'')+' · All '+pack.pieces+' pieces for '+dollars(pack.price)+' instead of '+dollars(pack.loose)+' separately.'
      value.append(make('strong','',note),Object.assign(make('a','','View pack →'),{href:'storefront.html?product='+pack.id+'&from=expansions#product'}))
    }
   reset.hidden=!(kit||category.value||sort.value||scope.value||search.value)
   grid.replaceChildren(...rows.slice((page-1)*size,page*size).map(p=>card(p,params)))
   if(!rows.length)grid.append(make('p','part-empty','Try a shorter name or clear the filters to see every part.'))
   pager.hidden=pages<=1
   const prev=button('← Previous',()=>jump(page-1)),next=button('Next →',()=>jump(page+1))
   prev.disabled=page<=1;next.disabled=page>=pages
   pager.replaceChildren(prev,make('span','',page+' / '+pages),next)
 }
 search.oninput=category.onchange=scope.onchange=sort.onchange=()=>render()
 return function enter(){
   const u=new URL(location.href),q=u.searchParams
   const id=q.get('kit')
   kit=labels.has(id)?id:Object.hasOwn(viewNames,id)?viewNames[id]:''
   showFit(q.get('setup')??kit)
   for(const [k,menu] of [['type',category],['scope',scope],['sort',sort]]){
     const v=q.get(k)
     menu.value=[...menu.options].some(o=>o.value===v)?v:''
   }
   search.value=q.get('search')||''
   page=Number(q.get('page'))
   render(true,true)
 }
}
