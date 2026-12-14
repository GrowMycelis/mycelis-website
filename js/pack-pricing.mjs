import {commerce} from './retail.mjs?v=harvest2';
const {matPack,rewardInterval,packDiscounts}=commerce;
const cycle=rewardInterval*packDiscounts.length;
const rewards=packDiscounts.map((percent,i)=>({
  packs:(i+1)*rewardInterval,percent,saving:Math.round(matPack*percent/100)
}));
function savingsFor(packs){
  return rewards.reduce((sum,r)=>sum+r.saving*Math.floor((packs+cycle-r.packs)/cycle),0);
}
export const packPolicy = {
  mats: 3, sizeMm: 80, maxPacks: 300,
  cycle,rewards,
  tiers:[{packs:1,cents:matPack},...rewards.map(({packs})=>({packs,cents:packs*matPack-savingsFor(packs)}))]
};
export const dollars = cents => 'NZ$'+(cents/100).toFixed(cents%100===0?0:2);
export function rewardHint({packs,next}){
  if(!next)return 'Pack limit reached';
  const gap=next.packs-packs;
  const benefit=next.percent===100?'free':next.percent+'% off';
  return gap===1?'Your next pack is '+benefit:'Pack '+next.packs+' is '+benefit+' · '+gap+' packs to go';
}
export function packQuote(packs,hardware=false,limit=packPolicy.maxPacks){
  const {mats}=packPolicy;
  if(!Number.isSafeInteger(packs)||packs<0||packs>limit)throw Error('Invalid pack quantity.');
  const savings=savingsFor(packs),cents=packs*matPack-savings;
  const reward=rewards.find(r=>r.packs>packs%cycle);
  const target=packs-packs%cycle+reward.packs;
  const next=target<=limit?{packs:target,percent:reward.percent,cents:target*matPack-savingsFor(target)}:undefined;
  return {packs,mats:packs*mats,cents,savings,
    unit:packs?cents/(packs*mats):0,next,
    shortfall:0};
}
