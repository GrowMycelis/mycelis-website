const stage=document.querySelector('.rebuild');
const film=stage.querySelector('video'),play=stage.querySelector('[data-play]');
const slider=stage.querySelector('input'),caption=stage.querySelector('[data-scene]');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const replay=document.querySelector('[data-replay]');
film.muted=true;
let autoplay=!motion.matches,visible=false,resume=false;
function update(){
  const progress=film.duration?film.currentTime/film.duration:0;
  slider.value=Math.round(progress*1000);
  const phase=2*Math.min(progress,1-progress);
  const name=phase<.18?'Crown of the Alder':phase<.46?'56 pieces in flight':phase<.79?(progress<.5?'Rebuilding…':'Returning…'):'Alderwick Promenade';
  caption.textContent=name;
  slider.setAttribute('aria-valuetext',name+' · '+Math.round(progress*100)+'%');
  play.textContent=film.ended?'↻ Replay':film.paused?'▶ Play rebuild':'Ⅱ Pause';
}
async function start(){
  autoplay=resume=false;
  if(film.ended)film.currentTime=0;
  try{await film.play();}catch{update();}
}
function visibility(){
  if(!visible||document.hidden){
    if(!film.paused&&!film.ended){resume=true;film.pause();}
  }else if(autoplay||resume)start();
}
play.onclick=()=>{
  autoplay=resume=false;
  if(film.paused)start();else film.pause();
};
let pendingSeek;
film.addEventListener('loadedmetadata',()=>{
  if(pendingSeek!==undefined){film.currentTime=film.duration*pendingSeek;pendingSeek=undefined;}
});
slider.oninput=()=>{
  autoplay=resume=false;
  film.pause();
  const fraction=Number(slider.value)/1000;
  if(film.readyState)film.currentTime=film.duration*fraction;
  else{
    pendingSeek=fraction;
    if(film.preload==='none'){film.preload='auto';film.load();}
  }
};
replay.onclick=e=>{
  e.preventDefault();
  stage.scrollIntoView({block:'center',behavior:'instant'});
  play.focus({preventScroll:true});film.currentTime=0;start();
};
for(const event of ['timeupdate','pause','playing','seeked','ended'])film.addEventListener(event,update);
function fallback(){
  film.hidden=true;stage.querySelector('img').hidden=false;
  stage.querySelector('.rebuild-controls').hidden=true;replay.hidden=true;
}
film.addEventListener('error',fallback);
film.querySelector('source').addEventListener('error',fallback);
motion.addEventListener('change',()=>{if(motion.matches){resume=autoplay=false;film.pause();}});
document.addEventListener('visibilitychange',visibility);
stage.querySelector('.rebuild-controls').hidden=false;
update();
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  visibility();
}).observe(film);
