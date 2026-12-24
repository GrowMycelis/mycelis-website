import { loadVideo } from './video-quality.mjs?v=motion164b';

const stage=document.querySelector('.rebuild');
const film=stage.querySelector('video'),play=stage.querySelector('.rebuild-frame');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const replay=document.querySelector('[data-replay]');
film.muted=true;
let autoplay=!motion.matches&&!navigator.connection?.saveData,visible=false,resume=false;
let firstPlay;
function update(){
  if(play.disabled)return;
  const action=film.ended?'Replay':film.paused?'Play':'Pause';
  play.setAttribute('aria-label',action+' Alderwick Village rebuild');
}
async function start(){
  clearTimeout(firstPlay);
  autoplay=resume=false;
  if(film.ended)film.currentTime=0;
  try{await film.play();}catch{update();}
}
function visibility(){
  clearTimeout(firstPlay);
  if(!visible||document.hidden||document.documentElement.classList.contains('kf-open')){
    if(!film.paused&&!film.ended){resume=true;film.pause();}
  }else if(resume)start();
  else if(autoplay)firstPlay=setTimeout(()=>{if(autoplay&&!play.disabled)start();},350);
}
play.onclick=()=>{
  autoplay=resume=false;
  if(film.paused)start();else film.pause();
};
replay.onclick=e=>{
  e.preventDefault();
  stage.scrollIntoView({block:'center',behavior:'instant'});
  play.focus({preventScroll:true});film.currentTime=0;start();
};
for(const event of ['play','pause','ended'])film.addEventListener(event,update);
function fallback(){
  clearTimeout(firstPlay);
  autoplay=resume=false;
  film.hidden=true;stage.querySelector('img').hidden=false;
  play.disabled=true;play.setAttribute('aria-label','Alderwick Village');replay.hidden=true;
}
film.addEventListener('error',fallback);
loadVideo(film, 'home/alderwick-rebuild');
motion.addEventListener('change',()=>{if(motion.matches){resume=autoplay=false;film.pause();}});
document.addEventListener('visibilitychange',visibility);
if(film.error)fallback();
update();
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.2;
  visibility();
},{threshold:[0,.2]}).observe(film);

new MutationObserver(visibility).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
