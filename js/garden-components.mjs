import {validate} from './modular-catalog.mjs?v=15';

// Catalogue mounting bands share the same rod stack at a grid vertex.
export function designComponents(layout){
  validate(layout);
  const columns=new Map();
  let rails=0;
  for(const [position] of layout.trays){
    const [x,y,height]=position.split(',').map(Number);
    if(!height)continue;
    rails+=2;
    for(const dx of [0,1])for(const dy of [0,1]){
      const corner=[x+dx,y+dy].join(',');
      columns.set(corner,Math.max(columns.get(corner)||0,Math.ceil(height)));
    }
  }
  const count=layout.trays.length;
  return {'removable-growing-tray':count,'retaining-tray-holder':rails/2,'shelf-rail':rails,'universal-support-rod':[...columns.values()].reduce((a,b)=>a+b,0)};
}
