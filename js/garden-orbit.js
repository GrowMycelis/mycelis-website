// Yaw is measured in quarter turns. Elevation is in radians from the default view.
export function orbit(surface,initial,elevation,render,save,canStart){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const wrap=n=>((n%4)+4)%4;
 let position=initial,tilt=elevation,frame=0,gesture=null,active=false,suppress=false;
 const limit=t=>Math.min(.62,Math.max(-.25,t));
 // Let the browser own vertical scrolling from the start of a touch.
 surface.style.touchAction='pan-y pinch-zoom';
 function reset(yaw,pitch=0){
  cancelAnimationFrame(frame);frame=0;
  active=false;gesture=null;
  position=wrap(yaw);tilt=limit(pitch);
  delete surface.dataset.turning;
 }
 function finish(){
  reset(position,tilt);
  save(position,tilt);
  render(true);
 }
 function animate(yaw,pitch){
  const a=position,b=tilt,delta=yaw-a;
  cancelAnimationFrame(frame);
  gesture=null;
  const duration=reduced.matches?0:Math.min(620,420*Math.sqrt(Math.max(Math.abs(delta),Math.abs(pitch-b))));
  const start=performance.now();
  active=true;surface.dataset.turning='true';
  function tick(now){
   const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
   const u=t*t*(3-2*t);
   position=a+u*delta;tilt=b+u*(pitch-b);
   if(t===1)finish();
   else{render(false);frame=requestAnimationFrame(tick)}
  }
  tick(start);
 }
 surface.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  suppress=false;
  if(!canStart(e))return;
  if(active)finish();
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,a:position,b:tilt,
   width:Math.max(260,Math.min(850,surface.clientWidth)),height:Math.max(220,surface.clientHeight)};
 },true);
 function track(e){
  if(!gesture||e.pointerId!==gesture.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!active){
   if(e.pointerType==='touch'){
    if(Math.hypot(dx,dy)<10)return;
    // Once a swipe starts vertically, don't pick it up as an orbit on drift.
    if(Math.abs(dx)<=Math.abs(dy)){gesture=null;return}
   }else if(Math.hypot(dx,dy)<5)return;
   active=suppress=true;
   surface.dataset.turning='true';
   surface.setPointerCapture(e.pointerId);
  }
  position=gesture.a-dx*4/gesture.width;
  tilt=limit(gesture.b+dy*1.25/gesture.height);
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;render(false)});
 }
 surface.addEventListener('pointermove',track,true);
 function release(e){
  if(e.type==='lostpointercapture'&&e.target!==surface)return;
  if(e.pointerId!==gesture?.id)return;
  if(active){
   if(e.type==='pointerup')track(e);
   finish();
  }else gesture=null;
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,release,true);
 surface.addEventListener('click',e=>{
  if(e.detail&&suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation()}
 },true);
 surface.addEventListener('keydown',e=>{
  if(e.target!==surface||e.ctrlKey||e.altKey||e.metaKey)return;
  const key=e.key.toLowerCase();
  if(!['w','a','s','d','r','home'].includes(key))return;
  e.preventDefault();
  if(key==='home')home();
  else animate(position+(key==='r'?.25:key==='d'?.125:key==='a'?-.125:0),limit(tilt+(key==='w'?.08:key==='s'?-.08:0)));
 });
 function home(){animate(Math.round(position/4)*4,0)}
 return {home,reset,get active(){return active},get position(){return position},get tilt(){return tilt}};
}
