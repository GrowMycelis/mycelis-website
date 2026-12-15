// Geometry and local transforms come from the two Blender studio assemblies.
export function kitRenderer(redraw){
 const canvas=document.createElement('canvas');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
 const data=[],loading=[];
 let gl,program;
 function init(){
  gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return false;
  program=gl.createProgram();
  function shader(type,source){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0) in vec3 vertex;
  layout(location=1) in vec3 color;
  uniform mat4 local;
  uniform vec4 item, camera;
  uniform vec3 viewport;
  out vec3 p,albedo;
  void main(){
    vec3 v=(local*vec4(vertex/64.,1.)).xyz;
    vec2 xy=vec2(v.x,-v.y);
    if(item.w>0.)xy=vec2(-xy.y,xy.x);
    xy+=item.xy;
    float x=dot(camera.xy,vec2(xy.x,-xy.y));
    float d=dot(camera.yx,xy);
    float z=v.z+item.z;
    p=vec3(x, d*camera.z-z*camera.w, d*camera.w+z*camera.z);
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
    vec3 rgb=albedo*(.74+.49*diffuse)+vec3(.032,.028,.018);
    result=vec4(rgb*opacity,opacity);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
  canvas.addEventListener('webglcontextlost',()=>{data.length=0;redraw()});
  return true;
 }
 function buffer(target,bytes){
  const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,bytes,gl.STATIC_DRAW);return b;
 }
 async function load(i){
  if(!gl&&!init())return;
  const file=i?'village':'bench';
  const r=await fetch(new URL('../assets/garden-studio/'+file+'.bin?v=white1',import.meta.url));
  if(!r.ok)throw Error('Missing '+file+' meshes');
  const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const offset=4+new DataView(bytes).getUint32(0,true);
  const parts=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,offset-4)));
  const body=new Uint8Array(bytes,offset);
  data[i]={parts,v:buffer(gl.ARRAY_BUFFER,body),f:buffer(gl.ELEMENT_ARRAY_BUFFER,body)};
  redraw();
 }
 return function paint(layer,i,models,view,changed){
  if(!loading[i])loading[i]=load(i).catch(e=>console.warn('Using garden stills',e));
  if(!data[i]||gl.isContextLost())return false;
  const {w,h,px,pitch,c,s,depth,lift,offset}=view;
  const ratio=Math.min(devicePixelRatio,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  if(canvas.parentNode!==layer)layer.replaceChildren(canvas);
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const {parts,v,f}=data[i];
  gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
  const loc=name=>gl.getUniformLocation(program,name);
  gl.uniform4f(loc('camera'),c,s,depth,lift);
  gl.uniform3f(loc('viewport'),2*px/w,2*px/h,-2*offset/h);
  const local=loc('local'),item=loc('item'),opacity=loc('opacity');
  for(const {x,y,k,z=0,turn=0,i:owner} of models){
   gl.uniform4f(item,(x-1.5)*pitch,(y-1.5)*pitch,z,turn);
   gl.uniform1f(opacity,changed===owner?.6:1);
   for(const [vertices,indices,count,matrix] of parts[k]){
    gl.uniformMatrix4fv(local,false,matrix);
    gl.vertexAttribPointer(0,3,gl.SHORT,false,10,vertices);
    gl.vertexAttribPointer(1,3,gl.UNSIGNED_BYTE,true,10,vertices+6);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,indices);
   }
  }
  return true;
 };
}
