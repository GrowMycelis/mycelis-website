// Editor coordinates have +y towards the viewer. The CAD library is in mm, +y away.
const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
const key=(x,y)=>x+','+y

// A wing only supplies sockets on its far edge. A run can turn at the hub,
// never on the clasp end of another wing. Two adjacent arms share a corner.
export function footprint(pieces){
 const cells=new Map(),seen=new Set(),plates=new Map(),used=new Set()
 for(const p of pieces){
   const k=key(p.x,p.y)
   if(!cells.has(k))cells.set(k,p)
   if(p.z){
     for(const a of [0,1])for(const b of [0,1]){
       const socket=[p.x+a,p.y+b,p.z].join(',')
       if(used.has(socket))return null // same groove already holds a shelf clasp
       used.add(socket)
     }
   }
 }
 for(const p of cells.values()){
   if(seen.has(p))continue
   const group=new Set([p])
   for(const q of group){
     seen.add(q)
     for(const [dx,dy] of dirs){
       const near=cells.get(key(q.x+dx,q.y+dy))
       if(near)group.add(near)
     }
   }
   for(const q of group)for(const dx of [-1,1])for(const dy of [-1,1]){
     const near=cells.get(key(q.x+dx,q.y+dy))
     if(near&&!group.has(near))return null
   }
   const members=[...group].sort((a,b)=>a.y-b.y||a.x-b.x)
   const hub=members.find(h=>members.every(q=>q.x===h.x||q.y===h.y))
   if(!hub)return null
   for(const q of members){
     const {x,y,i}=q,turn=q===hub?0:dirs.findIndex(([dx,dy])=>dx===Math.sign(x-hub.x)&&dy===Math.sign(y-hub.y))
     plates.set(key(x,y),{k:q===hub?'Universal':'Extension',x,y,turn,i})
   }
 }
 return plates
}

export function frameModels(pieces){
 const plates=footprint(pieces)
 if(!plates)return []
 const parts=[...plates.values()],corners=new Map()
 for(const p of pieces){
   const {x,y,z,i}=p
   const plate=plates.get(key(x,y))
   if(!z&&plate.k==='Extension')p.offset=dirs[plate.turn]
   for(const u of [x-.5,x+.5])for(const v of [y-.5,y+.5]){
     const id=key(u,v)
     if(!corners.has(id)||corners.get(id).z<z)corners.set(id,{x:u,y:v,z,i})
   }
   if(!z)continue
   const axis=p.exit?.[1]?1:0
   parts.push({k:'Holder',x,y,i,z:80*z+4.2,turn:axis})
   for(const sign of [-1,1]){
     parts.push({k:'Cradle',x:x-sign*.5,y:y+sign*(axis?-.5:.5),z:80*z-2,turn:axis+(sign<0?2:0),i})
   }
 }
 const plugged=new Set()
 for(const [id,{x,y,z,i}] of corners){
   if(!z&&!plugged.has(id))for(const [dx,dy] of dirs){
     const other=key(x+dx,y+dy)
     if(corners.get(other)?.z!==0||plugged.has(other))continue
     if(![-.5,.5].some(d=>plates.has(key(x+dx/2+d*dy,y+dy/2+d*dx))))continue
     parts.push({k:'TimberPair',x,y,z:13.1,turn:dirs.findIndex(([u,v])=>u===dx&&v===dy),flip:true,i})
     plugged.add(id);plugged.add(other);break
   }
   for(let h=0;h<z;h++)parts.push({k:z-h>1?'Join80':z-h===.5?'End40':'End80',x,y,z:10+80*h,i})
 }
 return parts
}
const plantings={'radish-rambo':'radish','cress-moss':'cress','micro-pak-choy':'pak','kohlrabi-purple':'kohlrabi','garnet-red-amaranth':'amaranth'}
export function trayModels({x,y,z,i,t,offset=[0,0]},alpha=1,rise=0,turn=0){
 const base={x:x+offset[0]*.0235,y:y+offset[1]*.0235,i,z:80*z+(z?5.4:.6)+rise,alpha}
 const models=[{...base,k:'Tray'}]
 if(t.crop)models.push({...base,k:'mat',z:base.z+9},{...base,k:plantings[t.crop]||'broccoli',turn})
 return models
}
