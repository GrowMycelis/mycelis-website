// Positions are measured in quarter turns. Keep an unwrapped target during rapid input.
export function orbit(surface,initial,render){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let position=initial,goal=initial,frame=0,speed=0;
  function reset(value){
    cancelAnimationFrame(frame);
    frame=speed=0;
    position=goal=value;
    delete surface.dataset.turning;
  }
  function move(value,home=false){
    const from=position;
    goal=home?Math.round(from/4)*4:goal+1;
    const distance=goal-from;
    if(reduced.matches||Math.abs(distance)<.001){
      reset(value);render(value,true);return;
    }
    cancelAnimationFrame(frame);
    const duration=Math.min(780,420*Math.sqrt(Math.abs(distance)));
    const tangent=Math.max(0,Math.min(2,speed*duration/distance));
    const start=performance.now();
    surface.dataset.turning='true';
    function tick(now){
      const t=Math.max(0,Math.min(1,(now-start)/duration));
      if(t===1||reduced.matches||!surface.getClientRects().length){
        reset(value);render(value,true);return;
      }
      // Hermite interpolation carries the current speed into a second tap.
      const u=1-t;
      position=from+distance*(t*t*(3-2*t)+tangent*t*u*u);
      speed=distance*(6*t*u+tangent*u*(1-3*t))/duration;
      render(position,false);
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  return {move,reset,get active(){return !!frame},get position(){return position}};
}
