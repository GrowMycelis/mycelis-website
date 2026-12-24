import {partsByName,finishName,partImage} from './current-parts.mjs?v=sakura168&parts=83'
import {crops} from './modular-catalog.mjs?v=15'
export {partImage}
export function illustratedContents(kit){
 const list=document.createElement('ul')
 list.className='kit-box-list'
 function row(label,src,p){
   const li=document.createElement('li'), copy=document.createElement('span')
   copy.textContent=label
   if(src){
    const img=new Image(76,64)
    img.alt=''; img.loading='lazy'; img.src=src
    li.append(img)
   }
   li.append(copy)
   if(p){
     const a=document.createElement('a')
     a.href='storefront.html?product='+encodeURIComponent(p.id)+'&kit='+encodeURIComponent(kit.id)+'#product'
     a.setAttribute('aria-label',label+' · View part')
     a.append(...li.childNodes)
     li.append(a)
   }
   list.append(li)
 }
 for(const [part,variant,n] of kit.contents){
   const crop=part==='Seed mat'&&crops.find(c=>c.name===variant)
   const p=partsByName.get(part),model=p?.model
   const finish=p?.finish||variant
   const image=crop?'assets/virelis/varieties/greens/'+crop.slug+'.webp':model?partImage(model,finish):null
   const colour=p?finishName(finish):variant
   if(kit.heights&&model==='Cradle'){
     row((n-2)+' × Cradle shelf rail · '+colour,image,p)
     row('2 × Cradle rail for joining · '+colour,image,p)
   }else row(n+' × '+part+' · '+colour,image,p)
 }
 if(kit.curated)row('1 × 120 mL sprayer · optional','assets/accessories/trigger-120.webp')
 return list
}
