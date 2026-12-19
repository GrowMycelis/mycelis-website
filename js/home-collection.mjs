import {comingSoon} from './release-status.mjs';
import {gardenKits} from './garden-kits.mjs?v=direct1';
import {dollars as money} from './pack-pricing.mjs?v=starter29';
document.querySelector('[data-start-price]').textContent='Garden kits from '+money(Math.min(...gardenKits.filter(item=>!comingSoon(item)).map(kit=>kit.price)))+'.';
const picks=document.querySelector('#garden-picks');
for(const kit of gardenKits.filter(item=>!comingSoon(item))){
  const {id}=kit;
  const link=document.createElement('a');
  link.href=kit.shopPage||'storefront.html?product='+encodeURIComponent(id)+'#product';
  const photo=document.createElement('span');photo.className='kit-finish-picture';
  for(const src of [kit.image,kit.darkImage]){
    const image=new Image(1152,690);image.src=src;image.alt='';image.loading='lazy';photo.append(image);
  }
  const title=document.createElement('h3');title.textContent=kit.name;
  const meta=document.createElement('strong');meta.textContent=money(kit.price)+' · '+kit.positions+'\u00a0trays · '+kit.mats+'\u00a0mats';
  const desc=document.createElement('p');desc.textContent=kit.description;
  link.append(photo,title,meta,desc);picks.append(link);
}
