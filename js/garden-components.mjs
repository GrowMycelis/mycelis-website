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
      columns.set(corner,Math.max(columns.get(corner)||0,height));
    }
  }
  const count=layout.trays.length;
  const list={'removable-growing-tray':count,'part-cover':count,'retaining-tray-holder':rails/2,'shelf-rail':rails};
  function add(id,n){if(n)list[id]=(list[id]||0)+n;}
  for(const h of columns.values()){
    const stacks=Math.ceil(h)-1;
    add('part-join80',stacks);
    add(Number.isInteger(h)?'part-end80':'universal-support-rod',1);
  }
  return list;
}
