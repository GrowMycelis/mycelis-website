// Largest supported baseplate. Coordinates refer to tray centres.
export const size=5, height=4;
const id=(x,y,z)=>[x,y,z].join(',');
const corners=[[0,0],[1,0],[0,1],[1,1]];
const sides=[[1,0],[-1,0],[0,1],[0,-1]];
// Level 2 can bear on the bench. Higher levels need a laterally tied node
// under every corner at each intervening level. Never use an invalid tray as a tie.
function bearingsFor(garden,height=4){
  const missing=new Set();
  const tied=[], shafts={};
  let lower=new Set();
  for(let z=0;z<height;z++){
    const nodes=new Set();
    for(let y=0;y<size;y++) for(let x=0;x<size;x++){
      const pos=id(x,y,z);
      if(!garden.has(pos)) continue;
      const bearings=corners.map(([dx,dy])=>(x+dx)+','+(y+dy));
      if(z>1 && !bearings.every(b=>lower.has(b))) missing.add(pos);
      else for(const b of bearings) nodes.add(b);
    }
    tied[z]=nodes;
    if(z>0) shafts[z-.5]=nodes;
    lower=nodes;
  }
  for(let z=.5;z<height-1;z++){
    for(let y=0;y<size;y++) for(let x=0;x<size;x++){
      const pos=id(x,y,z);
      if(!garden.has(pos)) continue;
      const feet=corners.map(([dx,dy])=>(x+dx)+','+(y+dy));
      const host=feet.map(f=>shafts[z].has(f));
      const edge=(host[0]&&host[1]) || (host[2]&&host[3]) ||
        (host[0]&&host[2]) || (host[1]&&host[3]);
      // At least one whole edge clips to through-posts. Remaining corners
      // need a foot on the bench or a junction at the preceding full height.
      const grounded=feet.every((f,i)=>host[i] || z===.5 || tied[Math.floor(z)].has(f));
      if(!edge || !grounded || garden.has(id(x,y,z+.5)) || garden.has(id(x,y,z-.5))) missing.add(pos);
    }
  }
  return {missing,shafts};
}
export const unsupported=(garden,levels=height)=>bearingsFor(garden,levels).missing;

// Choose an open side for a level withdrawal. A branch must come off away
// from its host. An unobstructed top tray can also be lifted vertically.
function serviceRoute(garden,x,y,z,host,height){
  const options=host?[host.map(n=>-n)]:sides;
  for(const [dx,dy] of options){
    let u=x+dx,v=y+dy;
    while(u>=0 && u<size && v>=0 && v<size &&
      ![-.5,0,.5].some(dz=>garden.has(id(u,v,z+dz)))){u+=dx;v+=dy;}
    if(u<0 || u>=size || v<0 || v>=size)return [dx,dy,0];
  }
  for(let h=z+.5;h<height;h+=.5)if(garden.has(id(x,y,h)))return null;
  return [0,0,1];
}

export function solve(garden,height=4){
  const {missing:invalid,shafts}=bearingsFor(garden,height);
  const pieces=[], covered=[], parts=new Map();
  function part(type,a,b){
    const key=type+':'+a.join(',')+'/'+b.join(',');
    if(!parts.has(key)) parts.set(key,{key,type,a,b});
  }
  for(let z=0;z<=height-1;z+=.5){
    for(let y=0;y<size;y++) for(let x=0;x<size;x++){
      const pos=id(x,y,z),t=garden.get(pos);
      if(!t)continue;
      const piece={pos,x,y,z,t};
      pieces.push(piece);
      // Close roof plus enclosure on at least three sides, and a planted tray.
      if(t.crop && (garden.has(id(x,y,z+1)) || garden.has(id(x,y,z+.5))) &&
        sides.filter(([dx,dy])=>garden.has(id(x+dx,y+dy,z))).length>=3) covered.push(piece);
      if(invalid.has(pos)) continue;
      const half=!Number.isInteger(z);
      const host=half && sides.find(([dx,dy])=>{
        const neighbour=id(x+dx,y+dy,z+.5);
        return garden.has(neighbour) && !invalid.has(neighbour);
      });
      piece.exit=serviceRoute(garden,x,y,z,host,height);
      if(!z)continue;
      // Two fixed side guides leave the withdrawal end open. Host-side guides
      // are cantilevered and locked to the taller posts at their inner ends.
      const axis=host || piece.exit || [1,0];
      for(const offset of [-.5,.5]){
        const dx=host?host[0]:axis[1]?0:1;
        const dy=host?host[1]:axis[1]?1:0;
        const u=x+Math.abs(dy)*offset,v=y+Math.abs(dx)*offset;
        part(host?'arm':'rail',[u+dx*.5,v+dy*.5,z],[u-dx*.5,v-dy*.5,z]);
      }
      for(const [dx,dy] of corners){
        const u=x+dx-.5,v=y+dy-.5;
        if(Number.isInteger(z)) part('post',[u,v,z-1],[u,v,z]);
        else if(shafts[z].has((x+dx)+','+(y+dy))) part('collar',[u,v,z-.085],[u,v,z]);
        else if(!host) part('post',[u,v,Math.floor(z)],[u,v,z]);
      }

    }
  }
  return {pieces,covered,invalid,parts,shafts};
}
