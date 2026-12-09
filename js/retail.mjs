// All amounts are NZD cents. Tax registration and physical release remain pending.
export const tax={mode:'not-calculated',currency:'NZD'};
export const tray='removable-growing-tray',holder='retaining-tray-holder',rod='universal-support-rod',rail='shelf-rail';
export const coloured=[tray,holder,rod,rail];
export const unitPrices={[tray]:500,[holder]:250,[rod]:100,[rail]:100,label:80,'watering-bottle':300,
  ...Object.fromEntries([['1-x-1',450],['2-x-1',600],['3-x-1',750],['2-x-2',900],['3-x-2',1200],['3-x-3',1650]].map(([k,v])=>['grid-base-'+k,v])),
  ...Object.fromEntries([[30,200],[60,250],[90,300]].map(([k,v])=>['curved-base-connector-'+k,v]))};
export const kitPrices={starter:1900,window:3200,steps:4300,terrace:5200,ladder:6900,canopy:7900,treehouse:9900,greenhouse:13900,conservatory:19900};
export const spareTiers=[[10000,6],[7000,5],[4000,4],[2000,3],[1000,2]];
export const volumeFamilies=new Set([rod,rail,'label','complete']);
export const tiers=[[16,20],[8,10],[4,5]];
export const bundles=[
  ['Single growing position',700,{[tray]:1,[holder]:1}],
  ['Double growing position',1300,{[tray]:2,[holder]:2}],
  ['Quad growing position',2600,{[tray]:4,[holder]:4}],
  ['Elevation kit',500,{[rod]:4,[rail]:2}],
  ['Double elevation kit',900,{[rod]:8,[rail]:4}],
  ['Raised growing position',1200,{[tray]:1,[holder]:1,[rod]:4,[rail]:2}]
];
export const railPair=180;
// Cap a smaller selection at any cheaper higher tier. Only requested pieces are packed.
const volume=(family,n,unit)=>{
  let best=n*unit;
  if(volumeFamilies.has(family))for(const [threshold,discount] of tiers)
    best=Math.min(best,Math.round(unit*Math.max(n,threshold)*(100-discount)/100));
  return best;
};
// Each offer may cover up to its size. This keeps partial bundles monotone too.
function series(n,family,unit,offers){
  const prices=Array.from({length:n+1},(_,i)=>volume(family,i,unit));
  for(let i=1;i<=n;i++)for(const [size,cents] of offers)prices[i]=Math.min(prices[i],prices[Math.max(0,i-size)]+cents);
  return prices;
}
export function hardwareCosts(count){
  const n=k=>count[k]||0;
  const t=n(tray),h=n(holder),r=n(rod),s=n(rail),p=Math.min(t,h);
  const positions=series(Math.max(t,h),'complete',Math.min(bundles[0][1],unitPrices[tray]+unitPrices[holder]),bundles.slice(1,3).map(([,c,b])=>[b[tray],c]));
  const rails=series(s,rail,unitPrices[rail],[[2,railPair]]);
  const elev=bundles[3][2],max=Math.max(Math.ceil(r/elev[rod]),Math.ceil(s/elev[rail]));
  const elevations=series(max,'elevation',bundles[3][1],[[2,bundles[4][1]]]);
  function positionCost(t,h){
    let best=t*unitPrices[tray]+h*unitPrices[holder];
    for(let k=Math.min(t,h);k<=Math.max(t,h);k++)
      best=Math.min(best,positions[k]+Math.max(0,t-k)*unitPrices[tray]+Math.max(0,h-k)*unitPrices[holder]);
    return best;
  }
  let result,best=Infinity;
  // Raised positions currently tie their separate assemblies. Only enumerate them if that changes.
  const raisedLimit=bundles[5][1]<bundles[0][1]+bundles[3][1]?Math.max(p,max):0;
  for(let j=0;j<=raisedLimit;j++){
   const position=positionCost(Math.max(0,t-j),Math.max(0,h-j));
   for(let k=0;k<=Math.max(0,max-j);k++){
    const rodLoose=volume(rod,Math.max(0,r-(j+k)*elev[rod]),unitPrices[rod]),railLoose=rails[Math.max(0,s-(j+k)*elev[rail])];
    const grouped=elevations[k]+j*bundles[5][1];
    const total=position+grouped+rodLoose+railLoose;
    if(total<best){
      const rodShare=Math.round(grouped*elev[rod]*unitPrices[rod]/(elev[rod]*unitPrices[rod]+elev[rail]*unitPrices[rail]));
      best=total;result={position,frame:grouped+rodLoose+railLoose,rods:rodLoose+rodShare,rails:railLoose+grouped-rodShare};
    }
  }
  }
  return {...result,label:volume('label',n('label'),unitPrices.label)};
}
export const familyOf=id=>id.startsWith('variety-tag-')?'label':id.split('::')[0];
export const poolOf=id=>[tray,holder].includes(id)?'position':id===rod?'rods':id===rail?'rails':id==='label'?'label':null;
export function applyHardware(lines){
  const counts={},pools={};
  for(const line of lines){
    const f=familyOf(line.id),key=poolOf(f);
    line.total=line.unit===null?null:line.n*line.unit;
    if(key){counts[f]=(counts[f]||0)+line.n;(pools[key]??=[]).push(line);}
  }
  const costs=hardwareCosts(counts);
  let saving=0;
  for(const [key,group] of Object.entries(pools)){
    const gross=group.reduce((a,l)=>a+l.total,0);
    let before=0,allocated=0;
    for(const l of group.sort((a,b)=>a.id.localeCompare(b.id))){
      before+=l.total;const next=Math.round(costs[key]*before/gross);
      l.total=next-allocated;allocated=next;
    }
    saving+=gross-costs[key];
  }
  return saving;
}
