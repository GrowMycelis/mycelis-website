import {stories} from './garden-stories.mjs?v=lantern144'
import {comingSoon} from './release-status.mjs';
import {gardenKits} from './garden-kits.mjs?v=lantern144';
import {dollars as money} from './pack-pricing.mjs?v=starter29';
document.querySelector('[data-start-price]').textContent='Garden kits from '+money(Math.min(...gardenKits.filter(item=>!comingSoon(item)).map(kit=>kit.price)))+'.';
const picks=document.querySelector('#garden-picks');
const available=gardenKits.filter(item=>!comingSoon(item))
available.sort((a,b)=>Number(b.id==='lantern-district')-Number(a.id==='lantern-district'))
for(const kit of available){
  const {id}=kit;
  const link=document.createElement('a');
  link.href=kit.shopPage||'storefront.html?product='+encodeURIComponent(id)+'#product';
  const photo=document.createElement('span');photo.className='kit-finish-picture';
  const image=new Image(1200,900);
  image.alt=kit.imageCaption;image.loading='lazy';image.src=kit.image;photo.append(image);
  const title=document.createElement('h3');title.textContent=kit.name;
  const meta=document.createElement('strong');meta.textContent=money(kit.price)+' · '+kit.positions+'\u00a0trays · '+kit.mats+'\u00a0mats';
  const desc=document.createElement('p');desc.textContent=stories[id].hook;desc.className='story-short';
  link.append(photo,title,meta,desc);picks.append(link);
}
