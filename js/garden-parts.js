// Garden coordinates count cells and storeys. Display parts are in millimetres.
const directions=[[1,0],[0,1],[-1,0],[0,-1]];
const key=(x,y)=>x+','+y;

function bases(cells){
  const result=[],seen=new Set();
  const neighbour=(p,d)=>{
    const [u,v]=directions[d%4];
    return cells.get(key(p.x+u,p.y+v));
  };
  function place(p,k,turn=0){
    result.push({x:p.x,y:p.y,i:p.i,k,turn:turn%4});
  }
  for(const first of cells.values()){
    if(seen.has(first))continue;
    const group=new Set([first]);
    for(const p of group){
      seen.add(p);
      p.edges=directions.map((_,d)=>neighbour(p,d));
      for(const q of p.edges)if(q)group.add(q);
    }
    if(group.size===1){place(first,'B11');continue}
    if(group.size===2){
      const d=first.edges.findIndex(Boolean);
      place(first,'B01',3+d);place(first.edges[d],'B02',1+d);continue;
    }
    // Use the matching three-piece Corner Nook joint in any orientation.
    const elbow=[...group].find(p=>p.edges.some((q,d)=>q&&p.edges[(d+1)%4]));
    if(group.size===3&&elbow){
      const d=elbow.edges.findIndex((q,d)=>q&&elbow.edges[(d+1)%4]);
      place(elbow,'B03',3+d);
      place(elbow.edges[d],'B05',1+d);
      place(elbow.edges[(d+1)%4],'B02n',2+d);
      continue;
    }
    // Longer custom runs share the sockets at the edges of each cell.
    for(const p of group){
      for(let turn=0;turn<4;turn++){
        const mask=directions.reduce((m,_,d)=>m|(p.edges[(d+turn)%4]?1<<d:0),0);
        if([1,3,5,7,15].includes(mask)){place(p,'grid'+mask,turn);break}
      }
    }
  }
  return result;
}

export function frameModels(pieces){
  const cells=new Map(),corners=new Map(),rails=new Map(),parts=[];
  for(const {x,y,z,i,exit} of pieces){
    cells.set(key(x,y),{x,y,i});
    for(const u of [x-.5,x+.5])for(const v of [y-.5,y+.5]){
      const id=key(u,v);
      if(!corners.has(id)||corners.get(id).z<z)corners.set(id,{x:u,y:v,z,i});
    }
    if(!z)continue;
    const axis=exit?.[1]?1:0;
    parts.push({k:'Holder',x,y,i,z:80*z+4.2,turn:axis});
    for(const sign of [-1,1]){
      const u=x-axis*sign*.5,v=y+(1-axis)*sign*.5;
      rails.set([u,v,z].join(','),{k:'Cradle',x:u,y:v,i,z:80*z-2,turn:axis+(sign<0?2:0)});
    }
  }
  const plugged=new Set();
  for(const [id,{x,y,i,z}] of corners){
    if(!z){
      if(plugged.has(id))continue;
      for(const [dx,dy] of directions){
        const other=key(x+dx,y+dy);
        if(corners.get(other)?.z!==0||plugged.has(other))continue;
        const along=dx?[-.5,.5].some(d=>cells.has(key(x+dx/2,y+d))):[-.5,.5].some(d=>cells.has(key(x+d,y+dy/2)));
        if(!along)continue;
        parts.push({k:'TimberPair',x:x+dx/2,y:y+dy/2,z:13.1,turn:dy?1:0,i});
        plugged.add(id);plugged.add(other);break;
      }
    }
    for(let h=0;h<z;h++){
      const k=z-h>1?'Join80':z-h===.5?'End40':'End80';
      parts.push({k,x,y,z:10+80*h,i});
    }
  }
  return [...bases(cells),...rails.values(),...parts];
}

const plantings={'radish-rambo':'radish','cress-moss':'cress','micro-pak-choy':'pak','kohlrabi-purple':'kohlrabi','garnet-red-amaranth':'amaranth'};
export function trayModels({x,y,z,i,t},alpha=1,rise=0,turn=0){
  const base={x,y,i,z:80*z+(z?5.4:.6)+rise,alpha};
  const models=[{...base,k:'Tray'}];
  if(t.crop)models.push({...base,k:'mat',z:base.z+9},{...base,k:plantings[t.crop]||'broccoli',turn});
  return models;
}

export function shelfModels(board){
  const seats=[],details=[];
  board.forEach((h,i)=>{
    if(!h)return;
    const x=i%4,y=i>>2;
    seats.push({x,y,i,z:h/2,t:{crop:['broccoli','radish-rambo','cress-moss'][i%3]}});
    for(let n=h;n>3;n-=2)details.push({x,y,i,k:'bower',z:(h-n)*40});
    if(h>=3&&h%2){
      const bower=x>0&&board[i-1]&&!(x<3&&board[i+1]);
      details.push({x,y,i,k:bower?'bower':'arch',z:(h-3)*40});
      seats.push({x,y,i,z:(h-3)/2,t:{crop:bower?'radish-rambo':'broccoli'}});
    }
  });
  return [...frameModels(seats),...details,...seats.flatMap(p=>trayModels(p,1,0,p.i%4))];
}
