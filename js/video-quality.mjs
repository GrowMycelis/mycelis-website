// Match the first request to the connection. Each file has the same 30 fps clock.
const ceiling = new Map()
const sessions = new WeakMap()
const ladder = [1080,540,360,288,216]

function measuredSpeed(){
  // Include concurrent same-origin transfers, but never count any interval twice.
  const end = performance.now()
  const recent = performance.getEntriesByType('resource').filter(r =>
    r.name.startsWith(location.origin + '/') && r.transferSize > 0 && r.encodedBodySize > 700 &&
    r.responseStart > 0 && r.responseEnd >= r.responseStart && end - r.responseEnd < 15000)
    .sort((a,b)=>a.responseStart-b.responseStart)
  let bytes=0, elapsed=0, last=0
  for(const r of recent){
    bytes+=r.encodedBodySize
    elapsed+=Math.max(0,r.responseEnd-Math.max(last,r.responseStart))
    last=Math.max(last,r.responseEnd)
  }
  if(bytes<24000 || elapsed<=0)return
  return bytes*8/(1000*elapsed)
}

export function connectionLevel(){
  const net=navigator.connection, kind=net?.effectiveType
  if(['2g','slow-2g'].includes(kind))return 216
  if(net?.saveData)return 288
  const sampled=measuredSpeed()
  const nominal=net?.downlink
  // A real download is more useful than a cached 4G estimate. Stay conservative
  // for explicit slow connections even when a tiny cached file arrived quickly.
  const limited=kind==='3g'||(nominal>0 && nominal<1.1)
  let speed=limited ? Math.min(nominal||.8,sampled??Infinity) : sampled
  if(speed==null && kind==='4g' && nominal>=1.1 && nominal<1.5)speed=nominal
  if(speed<.40)return 216
  if(speed<1.05)return 288
  if(speed<2.5 || kind==='3g')return 360
  if(speed<6.3)return 540
  return 1080
}

export function posterFor(path){
  return 'assets/'+path+(connectionLevel()<=540?'-small':'')+'.webp?v=flow151'
}

// Pause immediately on a swipe. On slow networks also release an unfinished
// download so that inactive slides do not steal bandwidth from the visible one.
export function parkVideo(film){
  film.pause()
  const session=sessions.get(film)
  if(!session || session.level>360 || !film.src || film.networkState!==2)return
  const end=film.buffered.length?film.buffered.end(film.buffered.length-1):0
  if(end>0 && end>=film.duration-.12)return
  session.resume=film.currentTime
  session.reset()
  film.removeAttribute('src')
  film.load()
}

export function loadVideo(film,path,width=film.clientWidth,square=false,beforeSwitch){
  const old=sessions.get(film)
  if(old){if(!film.src)old.restore();return}
  const group=square?'reels':path
  const videoSet=path.startsWith('layouts/')||path==='home/low-rise'
  const available=videoSet?ladder:[1080,540,360]
  const pixels=width*(devicePixelRatio||1)
  const choose=Math.min(connectionLevel(),ceiling.get(group)||1080,pixels&&pixels<280?540:1080)
  const session={level:available.find(n=>n<=choose)||available.at(-1),resume:0,reset,restore}
  sessions.set(film,session)
  let timer,sample,consecutive=0
  function restore(){
    const suffix=session.level===1080?'':'-'+session.level+'p'
    const rev=videoSet?'flow151':/watermill|citadel|alderwick/.test(path)?'147':'sharp1'
    film.src=new URL('../assets/'+path+suffix+'.mp4?v='+rev,import.meta.url)
    if(session.resume>0)film.currentTime=session.resume
    session.resume=0
  }
  function reset(){
    clearTimeout(timer)
    timer=undefined
    sample=undefined
    consecutive=0
  }
  function playing(){
    return !film.paused&&!film.ended&&!film.error&&!document.hidden&&film.isConnected
  }
  function smaller(stalled){
    if(!playing()||session.level===available.at(-1))return
    const position=film.currentTime,rate=film.playbackRate
    reset()
    if(position>0 && beforeSwitch?.()===false)return
    const next=available[available.indexOf(session.level)+1]
    const limit=stalled?Math.min(next,connectionLevel(),session.level===1080?360:next):next
    session.level=available.find(n=>n<=limit)||available.at(-1)
    ceiling.set(group,session.level)
    session.resume=position
    restore()
    film.playbackRate=rate
    film.play().catch(()=>{})
  }
  function waiting(){
    if(timer||session.level===available.at(-1)||!playing()||film.readyState>=3)return
    timer=setTimeout(()=>{
      timer=undefined
      if(film.readyState<3&&!film.seeking)smaller(true)
    },film.currentTime>0?800:session.level===288?4600:2400)
  }
  function measure(){
    if(session.level===available.at(-1)||!playing()||film.seeking||film.readyState<3)return
    const q=film.getVideoPlaybackQuality?.()
    if(!q)return
    const frames=q.totalVideoFrames-(sample?.totalVideoFrames||0)
    if(!sample||frames<0){sample=q;return}
    if(frames<20)return
    const lost=q.droppedVideoFrames-sample.droppedVideoFrames
    consecutive=lost>=2 && lost/frames>=.07?consecutive+1:0
    sample=q
    if(consecutive>=2)smaller(false)
  }
  for(const event of ['play','waiting','stalled'])film.addEventListener(event,waiting)
  for(const event of ['playing','canplay','pause','seeking','ended','error','emptied'])film.addEventListener(event,reset)
  film.addEventListener('timeupdate',measure)
  restore()
}
