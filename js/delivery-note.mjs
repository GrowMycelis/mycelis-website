import {commerce} from './retail.mjs?v=tracked2';
import {dollars} from './pack-pricing.mjs?v=starter29';

// Use the same whole-cart quote as checkout, including any extra kits.
export function deliveryNote(q){
  const price=dollars(q.delivery);
  const rate=q.island?price:price+' South / '+dollars(q.delivery+commerce.northSurcharge)+' North';
  return (q.rural?'Rural delivery ':'Delivery ')+rate+(q.rural?'':' · Rural +'+dollars(commerce.ruralSurcharge));
}
