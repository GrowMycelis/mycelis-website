// One set of display meshes serves the planner, drag previews and the two kit tabs.
const libraries=new Map();
async function readLibrary(file){
  const source=new URL('../assets/garden-studio/'+file+'.bin?v=snap219',import.meta.url);
  const r=await fetch(source);
  if(!r.ok)throw Error('Missing '+file+' models');
  const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const offset=4+new DataView(bytes).getUint32(0,true);
  const parts=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,offset-4)));
  return {parts,body:bytes.slice(offset)};
}

// Convert from the part's Y-up drawing plane to the builder's row coordinates.
// The same transform drives both GPU and software drawing.
function transform(m,obj,view){
  const {x,y,z=0,turn=0,basis,flip}=obj;
  if(basis||flip){
    const a=basis||[1,0,0,0,-1,0,0,0,-1];
    const b=m.slice();
    for(let j=0;j<16;j+=4)for(let k=0;k<3;k++)b[j+k]=a[k]*m[j]+a[k+3]*m[j+1]+a[k+6]*m[j+2];
    m=b;
  }
  const {c,s,depth,lift,pitch,cx=1.5,cy=1.5}=view;
  const u=Math.cos(turn*Math.PI/2),v=Math.sin(turn*Math.PI/2);
  const t=new Float32Array(16);
  for(let j=0;j<16;j+=4){
    const a=u*m[j]+v*m[j+1]+(j===12?(x-cx)*pitch:0);
    const b=v*m[j]-u*m[j+1]+(j===12?(y-cy)*pitch:0);
    const d=s*a+c*b,h=m[j+2]+(j===12?z:0);
    t[j]=c*a-s*b;t[j+1]=d*depth-h*lift;t[j+2]=d*lift+h*depth;
  }
  t[15]=1;
  return t;
}

function gpu(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return;
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 vertex;
    layout(location=1) in vec3 color;
    uniform mat4 local;
    uniform vec3 viewport;
    out vec3 p,albedo;
    void main(){
      p=(local*vec4(vertex/64.,1.)).xyz;
      gl_Position=vec4(p.x*viewport.x,viewport.z-p.y*viewport.y,-p.z/1800.,1.);
      albedo=color;
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 p,albedo;
    uniform float opacity;
    out vec4 result;
    void main(){
      vec3 n=normalize(cross(dFdx(p),dFdy(p)));
      if(n.z<0.) n=-n;
      float diffuse=max(0.,dot(n,normalize(vec3(-.5,-.8,.6))));
      vec3 rgb=albedo*(.69+.48*diffuse)+vec3(.032,.028,.018);
      result=vec4(min(rgb,vec3(1.))*opacity,opacity);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
  const location=name=>gl.getUniformLocation(program,name);
  const local=location('local'),opacity=location('opacity'),viewport=location('viewport');
  const buffers=new Map();
  function bind(body,target){
    const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,body,gl.STATIC_DRAW);
    return b;
  }
  return (body,{w,h,px,offset},each)=>{
    if(!buffers.has(body))buffers.set(body,[bind(body,gl.ARRAY_BUFFER),bind(body,gl.ELEMENT_ARRAY_BUFFER)]);
    const [v,f]=buffers.get(body);
    gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(viewport,2*px/w,2*px/h,-2*offset/h);
    each((start,indices,count,m,alpha)=>{
      gl.uniformMatrix4fv(local,false,m);gl.uniform1f(opacity,alpha);
      gl.vertexAttribPointer(0,3,gl.SHORT,false,10,start);
      gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,10,start+6);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,indices);
    });
  };
}

// Browsers without WebGL use the same parts at the actual camera angle.
function software(canvas){
  const ctx=canvas.getContext('2d');
  let image,depth,points=new Float32Array(0);
  return (body,view,each)=>{
    const w=canvas.width,h=canvas.height,scale=w/view.w*view.px;
    const ox=w/2,oy=h*(.5+view.offset/view.h);
    if(!image||image.width!==w||image.height!==h){
      image=ctx.createImageData(w,h);depth=new Float32Array(w*h);
    }
    const pix=image.data,xyz=new Int16Array(body),colors=new Uint8Array(body),tri=new Uint16Array(body);
    depth.fill(-Infinity);pix.fill(0);
    each((start,indices,count,m,alpha)=>{
      const n=(indices-start)/10;
      if(points.length<n*3)points=new Float32Array(n*3);
      const p=points;
      for(let j=0,b=start/2;j<n*3;j+=3,b+=5){
        const x=xyz[b]/64,y=xyz[b+1]/64,z=xyz[b+2]/64;
        p[j]=ox+scale*(x*m[0]+y*m[4]+z*m[8]+m[12]);
        p[j+1]=oy+scale*(x*m[1]+y*m[5]+z*m[9]+m[13]);
        p[j+2]=scale*(x*m[2]+y*m[6]+z*m[10]+m[14]);
      }
      for(let j=indices/2,end=j+count;j<end;j+=3){
        const a=tri[j]*3,b=tri[j+1]*3,c=tri[j+2]*3;
        const x=p[a],y=p[a+1],z=p[a+2];
        const dx=p[b]-x,dy=p[b+1]-y,dz=p[b+2]-z;
        const ex=p[c]-x,ey=p[c+1]-y,ez=p[c+2]-z;
        const det=dx*ey-dy*ex;
        if(Math.abs(det)<1e-6)continue;
        const left=Math.max(0,Math.ceil(Math.min(x,p[b],p[c])-.5)),right=Math.min(w-1,Math.floor(Math.max(x,p[b],p[c])-.5));
        const top=Math.max(0,Math.ceil(Math.min(y,p[b+1],p[c+1])-.5)),bottom=Math.min(h-1,Math.floor(Math.max(y,p[b+1],p[c+1])-.5));
        if(left>right||top>bottom)continue;
        const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez;
        const light=.69+.48*Math.max(0,Math.sign(det)*(-.5*nx-.8*ny+.6*det)/Math.sqrt(1.25*(nx*nx+ny*ny+det*det)));
        const col=start+tri[j]*10+6;
        for(let row=top;row<=bottom;row++)for(let colx=left;colx<=right;colx++){
          const u=((colx+.5-x)*ey-(row+.5-y)*ex)/det;
          if(u<0||u>1)continue;
          const v=((row+.5-y)*dx-(colx+.5-x)*dy)/det;
          if(v<0||u+v>1)continue;
          const i=row*w+colx,d=z+dz*u+ez*v;
          if(d<depth[i])continue;
          depth[i]=d;pix[4*i]=colors[col]*light+8;pix[4*i+1]=colors[col+1]*light+7;
          pix[4*i+2]=colors[col+2]*light+5;pix[4*i+3]=alpha*255;
        }
      }
    });
    ctx.putImageData(image,0,0);
  };
}

export function kitRenderer(redraw){
  let canvas,render,accelerated=false;
  const data=[],waiting=[],failed=[];
  window.addEventListener('online',()=>{
    if(failed.some(Boolean)){failed.length=0;redraw()}
  });
  function init(useGPU=true){
    canvas=document.createElement('canvas');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
    try{render=useGPU&&gpu(canvas)}catch(err){console.warn(err);return init(false)}
    accelerated=!!render;
    if(!render)render=software(canvas);
    else canvas.addEventListener('webglcontextlost',()=>{init(false);redraw()},{once:true});
  }
  return function paint(layer,i,models,view,changed=-1){
    if(failed[i]){
      if(layer)layer.textContent='Garden unavailable. Check your connection and reload.';
      return false;
    }
    if(!data[i]){
      if(!waiting[i]){
        const file=i?'snap-kits':'snap-core';
        if(!libraries.has(file))libraries.set(file,readLibrary(file));
        waiting[i]=libraries.get(file).then(lib=>{data[i]=lib;redraw()},err=>{
          libraries.delete(file);waiting[i]=null;console.warn('Garden models unavailable',err);
          failed[i]=true;redraw();
        });
      }
      if(layer)layer.textContent='Loading garden...';
      return null;
    }
    if(!render)init();
    const {parts,body}=data[i];
    const ratio=accelerated?Math.min(2,Math.max(1.5,devicePixelRatio)):1;
    const w=Math.max(1,Math.round(view.w*ratio)),h=Math.max(1,Math.round(view.h*ratio));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    if(layer&&canvas.parentNode!==layer)layer.replaceChildren(canvas);
    render(body,view,submit=>{
      for(const obj of models){
        const alpha=(obj.alpha??1)*(changed===obj.i ? .6 : 1);
        // A fully lifted tray must leave no fragments in the depth buffer.
        if(alpha<1/255)continue;
        for(const [v,f,n,m] of parts[obj.k])submit(v,f,n,transform(m,obj,view),alpha);
      }
    });
    return canvas;
  };
}
