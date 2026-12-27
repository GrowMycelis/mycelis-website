import {stories} from './garden-stories.mjs?v=sakura168'
import {comingSoon} from './release-status.mjs';
import {gardenKits} from './garden-kits.mjs?v=wing218';
import {dollars as money} from './pack-pricing.mjs?v=starter29';
document.querySelector('[data-start-price]').textContent='Garden kits from '+money(Math.min(...gardenKits.filter(item=>!comingSoon(item)).map(kit=>kit.price)))+'.';
const picks=document.querySelector('#garden-picks');
const available=gardenKits.filter(item=>!comingSoon(item))
const priority = new Map(['lantern-district', 'sakura-steps', 'half-landing', 'corner-nook'].map((id, i) => [id, i]))
available.sort((a,b) => (priority.get(a.id) ?? priority.size) - (priority.get(b.id) ?? priority.size))
// Keep the offscreen gallery out of the first film's download.
const pictures=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    const im=entry.target
    if(im.dataset.sources)im.srcset=im.dataset.sources
    im.src=im.dataset.photo
    pictures.unobserve(im)
  }
},{rootMargin:'95px'})
for(const photo of document.querySelectorAll('img[data-deferred]'))pictures.observe(photo)
for(const kit of available){
  const {id}=kit;
  const link=document.createElement('a');
  link.href=kit.shopPage||'storefront.html?product='+encodeURIComponent(id)+'#product';
  const photo=document.createElement('span');photo.className='kit-finish-picture';
  const image=new Image(1200,900);
  const kitchen={'sakura-steps':'sakura','half-landing':'starter','corner-nook':'corner-nook'}[id]
  image.decoding='async'
  if(kitchen){
    const path='assets/gardens/'+kitchen+'-kitchen-'
    image.alt=kitchen==='sakura'?kit.imageCaption:kit.name+' on a kitchen bench, edited to show fuller growth'
    image.sizes='(max-width: 700px) 100vw, 50vw'
    image.dataset.sources=path+'720.webp?v=finish2 720w, '+path+'1448.webp?v=finish2 1448w'
    image.dataset.photo=path+'720.webp?v=finish2'
    if(kitchen==='sakura'){
      image.dataset.photo=path+'720.webp?v=bloom27'
      image.dataset.sources=image.dataset.sources.replaceAll('finish2','bloom27')
    }
  }else{
    image.alt=kit.imageCaption
    image.dataset.photo=kit.image
  }
  photo.append(image);pictures.observe(image);
  const title=document.createElement('h3');title.textContent=kit.name;
  const meta=document.createElement('strong');meta.textContent=money(kit.price)+' · '+kit.positions+'\u00a0trays · '+kit.mats+'\u00a0mats';
  const desc=document.createElement('p');desc.textContent=stories[id].hook;desc.className='story-short';
  link.append(photo,title,meta,desc);picks.append(link);
}
