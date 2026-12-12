import {currentParts} from './current-parts.mjs';

const byModel=new Map(currentParts.map(part=>[part.model,part]));
const finish={Tray:'chalk',Tall:'clay',Short:'clay'};
function pack(slug,name,price,heights,description){
  // Each terrace has its own four sockets. One link per seam and one for the existing terrace.
  const bases=heights.length,tall=heights.filter(h=>h>=80).length;
  const counts={
    Tray:bases+tall,GardenTerrace:bases,Holder:bases,Cradle:bases*2,
    Short:4*heights.filter(h=>h!==80).length,Tall:4*tall,Link:bases
  };
  const parts={},contents=[];
  let loose=0,pieces=0;
  for(const [model,n] of Object.entries(counts)){
    if(!n)continue;
    const p=byModel.get(model),colour=finish[model]||'sage';
    parts[p.id+'::'+colour]=n;
    contents.push([p.name,colour,n]);
    loose+=n*p.price;
    pieces+=n;
  }
  // Pack-only hardware has no loose price. Keep it out of the retail comparison.
  const includedClips=2;
  contents.push(['Side clip adapter','sage',includedClips]);
  pieces+=includedClips;
  return {includedClips,id:'expand-'+slug,name,price,heights,description,loose,pieces,parts,contents,
    positions:counts.Tray,image:'assets/expansions/'+slug+'.webp',
    group:'Expansion parts',variant:'',stock:null,status:'Awaiting validation'};
}
export const expansionPacks=[
  pack('rise','Low Rise',990,[40],'Lift one tray on four short rods. The space below stays open.'),
  pack('loft','Double Loft',1650,[120],'Stack a short rod on each tall rod. One tray sits on the base and one on the upper shelf.'),
  pack('steps','Garden Steps',2390,[40,80],'Link two bases. Fit one shelf on short rods, the other on tall rods, with a third tray underneath the taller shelf.'),
  pack('terraces','Twin Terraces',2990,[80,120],'Link two bases and fit four tall rods to each. Extend one side with four short rods. Both levels on each side hold a tray.')
];
