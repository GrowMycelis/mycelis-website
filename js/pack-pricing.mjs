import {commerce} from './retail.mjs';
export const packPolicy = {
  mats: 3, sizeMm: 80, get minimum(){for(let n=1;n<=this.maxPacks;n++){if(exact(n,this.tiers)>=commerce.merchandiseMinimum)return n;}throw Error("Unreachable refill minimum");}, maxPacks: 300,
  tiers: commerce.matTiers
};
export const dollars = cents => 'NZ$'+(cents/100).toFixed(2);
export function packQuote(packs,hardware=false,limit=packPolicy.maxPacks){
  const {mats,minimum,tiers}=packPolicy;
  if(!Number.isSafeInteger(packs)||packs<0||packs>limit)throw Error('Invalid pack quantity.');
  const cents=exact(packs,tiers),next=tiers.find(t=>t.packs>packs);
  return {packs,mats:packs*mats,cents,savings:packs*tiers[0].cents-cents,
    unit:packs?cents/(packs*mats):0,next,
    shortfall:packs&&!hardware?Math.max(0,minimum-packs):0};
}


function exact(packs,tiers){const best=[0];for(let n=1;n<=packs;n++)best[n]=Math.min(...tiers.filter(t=>t.packs<=n).map(t=>best[n-t.packs]+t.cents));return best[packs];}
