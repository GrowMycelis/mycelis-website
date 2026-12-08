export const packPolicy = {
  mats: 3, sizeMm: 80, minimum: 3, maxPacks: 300,
  tiers: [{packs:1,cents:450},{packs:3,cents:1200},{packs:5,cents:1750},{packs:8,cents:2400}]
};
export const dollars = cents => 'NZ$'+(cents/100).toFixed(2);
export function packQuote(packs,hardware=false,limit=packPolicy.maxPacks){
  const {mats,minimum,tiers}=packPolicy;
  if(!Number.isSafeInteger(packs)||packs<0||packs>limit)throw Error('Invalid pack quantity.');
  const best=[0];
  for(let n=1;n<=packs;n++){
    best[n]=Math.min(...tiers.filter(t=>t.packs<=n).map(t=>best[n-t.packs]+t.cents));
  }
  const cents=best[packs],next=tiers.find(t=>t.packs>packs);
  return {packs,mats:packs*mats,cents,savings:packs*tiers[0].cents-cents,
    unit:packs?cents/(packs*mats):0,next,
    shortfall:packs&&!hardware?Math.max(0,minimum-packs):0};
}

