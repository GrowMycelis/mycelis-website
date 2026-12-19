import {currentParts} from './current-parts.mjs?v=r46'
import {crops} from './modular-catalog.mjs?v=15'
const parts=new Map(currentParts.map(p=>[p.name,p.model]))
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
   const image=crop?'assets/virelis/varieties/greens/'+crop.slug+'.webp':model?'assets/range44/'+model+'-'+variant+'.webp':null
   const colour=variant==='chalk'?'White':variant
   row(n+' × '+part+' · '+colour,image)
 }
 if(kit.curated)row('1 × 120 mL sprayer · optional','assets/accessories/trigger-120.webp')
 return list
}
