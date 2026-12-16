import {comingSoon} from './release-status.mjs';
import {gardenKits} from './garden-kits.mjs?v=r46';
import {dollars as money} from './pack-pricing.mjs?v=starter29';
document.querySelector('[data-start-price]').textContent='Garden kits from '+money(Math.min(...gardenKits.map(kit=>kit.price)))+'.';
const picks=document.querySelector('#garden-picks');
for(const id of ['half-landing','watermill','alderwick-village']){
  const kit=gardenKits.find(product=>product.id===id);
  const link=document.createElement('a');
  link.href='storefront.html?product='+encodeURIComponent(id)+'#product';
  const photo=document.createElement('span');photo.className='kit-finish-picture';
  for(const src of [kit.image,kit.darkImage]){
    const image=new Image(1152,690);image.src=src;image.alt='';image.loading='lazy';photo.append(image);
  }
  const title=document.createElement('h3');title.textContent=kit.name;
  const meta=document.createElement('strong');meta.textContent=(comingSoon(kit)?'Coming soon':money(kit.price))+' · '+kit.positions+' trays';
  const desc=document.createElement('p');desc.textContent=kit.description;
  const stage=document.createElement('small');stage.textContent=kit.imageCaption||(id==='half-landing'?'Preparing for household trials':'In development');
  link.append(photo,title,meta,desc);if(!comingSoon(kit))link.append(stage);picks.append(link);
}
