// Largest supported baseplate. Coordinates refer to tray centres.
export const size=5, height=4;
const id=(x,y,z)=>[x,y,z].join(',');
const corners=[[0,0],[1,0],[0,1],[1,1]];
const sides=[[1,0],[-1,0],[0,1],[0,-1]];
const pointCount=mask=>mask.toString(2).replaceAll('0','').length;

// Level 2 can bear on the bench. Higher levels need a laterally tied node
// under every corner at each intervening level. Never use an invalid tray as a tie.
function bearingsFor(garden){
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
export const unsupported=garden=>bearingsFor(garden).missing;

// Each elevated tray seats on two opposite rails. Minimise distinct rails by
// maximising shared edges. A row mask chooses east/west supports for its set
// bits and north/south supports for the remaining occupied cells. Only adjacent
// rows interact, so retaining the best path for each row mask is exact.
function railDirections(rows, requireEW, requireNS){
  let states=[{ns:0,score:0,path:[]}];
  for(const [y,occupied] of rows.entries()){
    const next=[];
    for(let ew=0;ew<1<<size;ew++){
      if((ew & occupied)!==ew) continue;
      const ns=occupied ^ ew;
      if((ew & requireEW[y])!==requireEW[y] || (ns & requireNS[y])!==requireNS[y])continue;
      const within=pointCount(ew & (ew>>1));
      let best=null;
      for(const prior of states){
        const score=prior.score+within+pointCount(prior.ns & ns);
        if(!best || score>best.score) best={ns,score,path:[...prior.path,ew]};
      }
      next.push(best);
    }
    states=next;
  }
  return states.reduce((best,s)=>s.score>best.score?s:best).path;
}

export function solve(garden,perimeter=false){
  const {missing:invalid,shafts}=bearingsFor(garden);
  const pieces=[], covered=[], parts=new Map();
  function part(type,a,b){
    const key=type+':'+a.join(',')+'/'+b.join(',');
    if(!parts.has(key)) parts.set(key,{key,type,a,b});
  }
  const railUses=new Set();
  function rail(a,b){
    const key=a.join(',')+'/'+b.join(',');
    if(railUses.has(key))part('side-clip',a,b);
    else{railUses.add(key);part('rail',a,b);}
  }
  for(let z=0;z<=height-1;z+=.5){
    const wings=new Map();
    const layer=[],rows=Array(size).fill(0);
    const requireEW=Array(size).fill(0),requireNS=Array(size).fill(0);
    for(let y=0;y<size;y++) for(let x=0;x<size;x++){
      const pos=id(x,y,z),t=garden.get(pos);
      if(!t)continue;
      const piece={pos,x,y,z,t};
      pieces.push(piece);
      // Close roof plus enclosure on at least three sides, and a planted tray.
      if(t.crop && (garden.has(id(x,y,z+1)) || garden.has(id(x,y,z+.5))) &&
        sides.filter(([dx,dy])=>garden.has(id(x+dx,y+dy,z))).length>=3) covered.push(piece);
      if(!z || invalid.has(pos)) continue;
      rows[y]|=1<<x;
      layer.push(piece);
      if(!Number.isInteger(z)){
        const shaft=(u,v)=>shafts[z].has(u+','+v);
        const ew=(shaft(x,y)&&shaft(x,y+1)) || (shaft(x+1,y)&&shaft(x+1,y+1));
        const ns=(shaft(x,y)&&shaft(x+1,y)) || (shaft(x,y+1)&&shaft(x+1,y+1));
        // Only a directly adjacent full frame can anchor a one-cell cantilever.
        const host=sides.find(([dx,dy])=>{
          const neighbour=id(x+dx,y+dy,z+.5);
          return garden.has(neighbour) && !invalid.has(neighbour);
        });
        if(host){
          wings.set(pos,host);
          continue;
        }
        if(ew&&!ns)requireEW[y]|=1<<x;
        if(ns&&!ew)requireNS[y]|=1<<x;
      }
    }
    const ew=railDirections(rows,requireEW,requireNS);
    for(const {x,y,pos} of layer){
      const host=wings.get(pos);
      for(const [dx,dy] of corners){
        const u=x+dx-.5,v=y+dy-.5;
        if(Number.isInteger(z)) part('post',[u,v,z-1],[u,v,z]);
        else if(shafts[z].has((x+dx)+','+(y+dy))) part('collar',[u,v,z-.085],[u,v,z]);
        else if(!host) part('post',[u,v,Math.floor(z)],[u,v,z]);
      }
      const eastWest=Boolean(ew[y] & (1<<x));
      for(const offset of [-.5,.5]){
        if(host){
          // Anchored end first. Adjacent shelves share their common arm.
          const [dx,dy]=host;
          if(dx)part('arm',[x+dx*.5,y+offset,z],[x-dx*.5,y+offset,z]);
          else part('arm',[x+offset,y+dy*.5,z],[x+offset,y-dy*.5,z]);
          if(perimeter && dx)rail([x+offset,y-.5,z],[x+offset,y+.5,z]);
          if(perimeter && dy)rail([x-.5,y+offset,z],[x+.5,y+offset,z]);
          continue;
        }
        if(perimeter || eastWest) rail([x+offset,y-.5,z],[x+offset,y+.5,z]);
        if(perimeter || !eastWest) rail([x-.5,y+offset,z],[x+.5,y+offset,z]);
      }
    }
  }
  return {pieces,covered,invalid,parts,shafts};
}
