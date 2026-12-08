export const componentPrices = Object.freeze({
  tray: 700,
  baseplates: Object.freeze({'1x1':450,'2x1':600,'3x1':750,'2x2':900,'3x2':1200,'3x3':1650}),
  posts: Object.freeze({half:75,full:100}),
  rail: 100,
  connectors: Object.freeze({standard:50,mid:75}),
  bottle: 300,
  hardwareDiscountPercent: 15,
  growingCycles: 2,
  kitTargets: Object.freeze({
    'starter-layout':1900, window:2900, 'long-window':4500, steps:3900,
    tower:3900, terrace:5400, ladder:7700, canopy:8900, treehouse:11600
  }),
  kitSeedPacks: Object.freeze({'starter-layout':1})
});

// A listed footprint is sold as a kit of tiles and its internal joins.
// For other footprints, split into priced rectangles with the lowest section cost.
export function baseplateSections(columns, rows) {
  const memo = new Map();
  function fit(w,h) {
    const key = w+'x'+h;
    if (memo.has(key)) return memo.get(key);
    const variant = Math.max(w,h)+'x'+Math.min(w,h);
    if (Object.hasOwn(componentPrices.baseplates,variant)) {
      return {cost:componentPrices.baseplates[variant],sections:[{variant,x:0,y:0,w,h}]};
    }
    let best;
    function consider(left,right,dx,dy) {
      const cost=left.cost+right.cost;
      const count=left.sections.length+right.sections.length;
      if (!best || cost<best.cost || (cost===best.cost && count<best.sections.length)) {
        best={cost,sections:[...left.sections,...right.sections.map(s=>({...s,x:s.x+dx,y:s.y+dy}))]};
      }
    }
    for (let x=1;x<w;x++) consider(fit(x,h),fit(w-x,h),x,0);
    for (let y=1;y<h;y++) consider(fit(w,y),fit(w,h-y),0,y);
    memo.set(key,best);
    return best;
  }
  const {sections}=fit(columns,rows);
  const cells=Array.from({length:rows},()=>Array(columns));
  sections.forEach(({x,y,w,h},i)=>{
    for(let v=y;v<y+h;v++)for(let u=x;u<x+w;u++)cells[v][u]=i;
  });
  let joins=0;
  cells.forEach((row,y)=>row.forEach((section,x)=>{
    if(x && row[x-1]!==section) joins++;
    if(y && cells[y-1][x]!==section) joins++;
  }));
  return {sections,joins};
}
