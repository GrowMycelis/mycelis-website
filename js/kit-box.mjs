import {currentParts,lanternTrim} from './current-parts.mjs?v=lantern144'
import {crops} from './modular-catalog.mjs?v=15'
const parts=new Map([...currentParts,...lanternTrim].map(p=>[p.name,p.model]))
// Match the rendered kit without changing stock codes used by the test checkout.
const displayedFinish={
  "PodLarge": "tangerine",
  "PodSmall": "tangerine",
  "SweptEave": "tangerine",
  "MillRoof": "sky-blue",
  "Waterwheel": "sky-blue",
  "MillStream": "sky-blue",
  "KeepRoof": "grey",
  "Rampart": "grey",
  "Gatehouse": "grey",
  "OrchardRoof": "sage",
  "BudSpire": "purple",
  "GateLantern": "driftwood",
  "RoofTrim": "driftwood",
  "ArchedCanopy": "driftwood",
  "SpiralTurret": "driftwood",
  "RootVault": "driftwood",
  "BranchGallery": "driftwood",
  "CloisterVault": "driftwood",
  "SeedHall": "driftwood",
  "RoundOriel": "driftwood",
  "CoveredWay": "driftwood",
  "ArcadeWalk": "driftwood",
  "FernStair": "driftwood",
  "StairLanding": "driftwood"
}
export function partImage(model,finish){
 if(['Arch','Balcony','BalconyRail','Bough','PodLarge','PodSmall','SweptEave'].includes(model))return 'assets/range44/'+model+'-'+finish+'.webp?v=lantern144'
 return 'assets/range44/'+model+'-'+finish+'.webp'+(finish==='driftwood'||model==='OrchardRoof'?'?v=spire1':'')
}
export function illustratedContents(kit){
 const list=document.createElement('ul')
 list.className='kit-box-list'
 function row(label,src){
   const li=document.createElement('li'), copy=document.createElement('span')
   copy.textContent=label
   if(src){
    const img=new Image(76,64)
    img.alt=''; img.loading='lazy'; img.src=src
    li.append(img)
   }
   li.append(copy)
   list.append(li)
 }
 for(const [part,variant,n] of kit.contents){
   const crop=part==='Seed mat'&&crops.find(c=>c.name===variant)
   const model=parts.get(part)
   const finish=kit.fixedPalette&&displayedFinish[model]||variant
   const image=crop?'assets/virelis/varieties/greens/'+crop.slug+'.webp':model?partImage(model,finish):null
   const colour=({chalk:'White',sage:'Sage',driftwood:'Driftwood',tangerine:'Tangerine','sky-blue':'Sky blue',grey:'Grey',purple:'Purple'})[finish]||variant
   if(kit.heights&&model==='Cradle'){
     row((n-2)+' × Cradle shelf rail · '+colour,image)
     row('2 × Cradle rail for joining · '+colour,image)
   }else row(n+' × '+part+' · '+colour,image)
 }
 if(kit.curated)row('1 × 120 mL sprayer · optional','assets/accessories/trigger-120.webp')
 return list
}
