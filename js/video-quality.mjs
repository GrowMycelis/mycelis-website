import index from './motion-index.mjs?v=flight27'
const revision=name=>name.endsWith('sakura-steps')?'flight27':'wing218'

const sessions=new WeakMap()
const mime='video/mp4; codecs="avc1.640029"'
const root=new URL('../assets/motion164/',import.meta.url)
const levels=[360,432,540,720,1080]
const targets=[0,.69,1.34,2.65,6.8] // Mbps including headroom for a slow second
function levelFor(mbps){
  for(let i=targets.length-1;i>0;i--)if(mbps>=targets[i])return levels[i]
  return 360
}

// A fast 4g estimate can come from either Wi-Fi or a metered phone.
const mobile=navigator.userAgentData?.mobile ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1) ||
  matchMedia('(hover: none) and (pointer: coarse) and (max-width: 1024px)').matches

function networkLimit(){
  const net=navigator.connection
  if(net?.saveData)return 432
  if(!mobile||net?.type==='wifi'||net?.type==='ethernet')return 1080
  return 720
}

export function connectionLevel(){
  const net=navigator.connection
  if(/2g/.test(net?.effectiveType))return 360
  if(net?.downlink>0)return Math.min(networkLimit(),levelFor(net.downlink))
  return net?.effectiveType==='3g'?432:networkLimit()
}

export function posterFor(path){
  return 'assets/'+path+(connectionLevel()<=540?'-small':'')+'.webp?v='+revision(path)
}

export function parkVideo(film){
  film.pause()
  sessions.get(film)?.stop()
}

export function releaseVideo(film){
  sessions.get(film)?.destroy()
  sessions.delete(film)
  film.pause()
  film.removeAttribute('src')
  film.load()
}

// Every tier starts each second on a closed keyframe. Append to the same
// media timeline so a quality change never resets the loop, chapters or UI.
export function loadVideo(film,path,width=film.clientWidth){
  if(sessions.has(film))return
  const name=path.split('/').at(-1)
  const tiers=index[name]
  const net=navigator.connection
  const max=width>0&&width*(window.devicePixelRatio||1)<280?540:1080
  const available=levels.filter(h=>tiers?.[h]&&h<=max)
  const best=available.at(-1)||1080
  let level=Math.min(connectionLevel(),best)
  const file=h=>new URL(name+'-'+h+'.mp4?v='+revision(name),root)
  const nativeAbort=new AbortController()
  const oldURL=()=>{
    const suffix=level>=best&&best>=720?'':level>=540?'-540p':'-360p'
    return new URL('../assets/'+path+suffix+'.mp4?v='+revision(name),import.meta.url)
  }
  // Progressive fallback for browsers without segmented playback. Keep
  // the existing fast-start files as a last resort for unsupported codecs.
  function progressive(){
    const playing=!film.paused,position=film.currentTime,rate=film.playbackRate
    sessions.get(film)?.destroy()
    sessions.delete(film)
    film.src=oldURL()
    if(position>0)film.currentTime=position
    film.playbackRate=rate
    if(playing)film.play().catch(()=>{})
  }
  if(!tiers){progressive();return}
  function fallback(e){
    e?.stopImmediatePropagation()
    level=Math.min(level,540)
    progressive()
  }
  const unbind=()=>nativeAbort.abort()
  sessions.set(film,{stop(){},destroy:unbind})
  film.addEventListener('error',fallback,{capture:true,signal:nativeAbort.signal})
  if(film.canPlayType('application/vnd.apple.mpegurl') && !window.chrome){
    // Native HLS on Apple devices controls the transfer budget itself.
    let variant=''
    if(net?.saveData)variant='-432'
    else if(tiers[1080]){
      if(Math.min(best,networkLimit())<=720)variant='-mobile'
      else if(level===1080)variant='-full'
    }
    film.src=new URL(name+variant+'.m3u8?v='+revision(name),root)
    return
  }
  if(!window.MediaSource?.isTypeSupported(mime)){
    // The older progressive set jumps directly from 540p to full size.
    if(level===720&&best>720)film.src=file(720)
    else progressive()
    return
  }

  const ms=new MediaSource()
  const url=URL.createObjectURL(ms)
  const length=tiers[level].length-1
  const loaded=Array(length).fill(0),headers=new Map()
  const on=(obj,type,fn)=>obj?.addEventListener?.(type,fn,{signal:nativeAbort.signal})
  let limitHeight=Math.min(best,networkLimit())
  let buffer,inflight,timer,started=false,closed=false,parked=false,initLevel=0
  let rate=0,good=0,lastDrop=-Infinity,healthy=0,weak=0
  let frameSample,badFrames=0,decoderCap=best,capSince=0,failed=0
  let lastTry=performance.now(),probe=false,probes=0,seekOnly=false
  const now=()=>performance.now()
  const current=()=>Math.min(length-1,Math.floor(film.currentTime))
  const canFetch=()=>!closed&&!parked&&!document.hidden&&(!started||!film.paused||seekOnly)
  function ahead(){
    const t=film.currentTime,r=film.buffered
    for(let i=0;i<r.length;i++)if(r.start(i)<=t+.035&&r.end(i)>=t)return r.end(i)-t
    return 0
  }
  function stop(){
    parked=true
    seekOnly=false
    clearTimeout(timer)
    frameSample=undefined
    inflight?.abort()
  }
  function destroy(){
    closed=true
    stop()
    unbind()
    URL.revokeObjectURL(url)
  }
  sessions.set(film,{stop,destroy})
  function schedule(delay=0){
    clearTimeout(timer)
    if(canFetch())timer=setTimeout(pump,delay)
  }
  function drop(limit,decode=false){
    const lower=levels[Math.max(0,levels.indexOf(level)-1)]
    level=Math.min(lower,limit)
    good=weak=healthy=badFrames=0
    lastDrop=now()
    if(decode){decoderCap=level;capSince=lastDrop}
  }
  function sampleFrames(){
    if(!started||film.paused||film.seeking||film.readyState<3)return
    const q=film.getVideoPlaybackQuality?.()
    if(!q){healthy=2;return}
    const diff=q.totalVideoFrames-frameSample?.totalVideoFrames
    if(diff>=0&&diff<22)return
    if(diff>=22){
      const lost=q.droppedVideoFrames-frameSample.droppedVideoFrames
      badFrames=lost>=2&&lost/diff>.065?badFrames+1:0
      healthy=lost/diff<.04?healthy+1:0
      if(badFrames>=2&&level>360&&now()-lastDrop>2400){
        drop(best,true)
        inflight?.abort()
        schedule()
      }
    }
    frameSample=q
  }
  function budget(speed,seconds){
    rate=rate?rate+(speed-rate)*(speed<rate ? .75 : .48):speed
    const safe=Math.min(levelFor(rate),limitHeight,decoderCap)
    if(seconds>.94||safe<level){
      good=0
      if(++weak>=2 || seconds>1.12 || (started&&ahead()<.65&&seconds>.88)){
        if(level>360)drop(safe)
        weak=0
      }
    }else{
      weak=0
      if(safe>level&&seconds<.78)good++
      else good=0
      // Give HD a chance. Require sustained spare bandwidth to step back up.
      if(good>=3&&healthy>=1&&now()-lastDrop>4200&&ahead()>1.35){
        level=safe
        good=0
      }
    }
  }
  async function chunk(height,start,end,signal){
    const res=await fetch(file(height),{headers:{Range:'bytes='+start+'-'+(end-1)},signal})
    if(res.status!==206){
      res.body?.cancel().catch(()=>{})
      if(res.status===200)throw new DOMException('Video ranges unavailable','NotSupportedError')
      throw Error('Video range unavailable')
    }
    const bytes=new Uint8Array(await res.arrayBuffer())
    if(bytes.length!==end-start)throw Error('Incomplete video range')
    return bytes
  }
  async function load(i,h,replacing,trial=false){
    // Amortise one round trip and build a cushion before first play on
    // weak connections. On faster ones the first second can start alone.
    const count=!replacing&&!seekOnly&&h<=540&&i+1<length&&!loaded[i+1]&&
      ((i===0&&h<540)||ahead()>2.4)?2:1
    const offsets=tiers[h],start=offsets[i],end=offsets[i+count]
    const ctl=new AbortController()
    inflight={height:h,abort:()=>ctl.abort()}
    const t=now()
    const head=!headers.has(h)
    // Limit a failing request well before it can consume the whole buffer.
    const limit=replacing?1800:!started||seekOnly?(h>=720?1550:2900):
      Math.max(h<=432?1300:620,Math.min(count*1550,(ahead()-.42)*1000))
    let expired=false
    const deadline=setTimeout(()=>{expired=true;ctl.abort()},h===360?7500:limit)
    try{
      let data
      if(head&&i===0){
        const both=await chunk(h,0,end,ctl.signal)
        headers.set(h,both.slice(0,start))
        data=both.subarray(start)
      }else{
        const [part,header]=await Promise.all([chunk(h,start,end,ctl.signal),head?chunk(h,0,offsets[0],ctl.signal):null])
        if(header)headers.set(h,header)
        data=part
      }
      const msTaken=now()-t
      if(!canFetch()||ctl.signal.aborted)return
      const speed=data.length*.008/Math.max(1,msTaken)
      if(trial){
        // A probe that would play too slowly is never shown.
        if(msTaken>770 || levelFor(speed)<h || h>Math.min(limitHeight,decoderCap) || net?.saveData)return
        rate=speed;good=0;level=Math.min(levelFor(speed),limitHeight,decoderCap)
      }else if(msTaken>12)budget(speed,msTaken/1000/count)
      // Don't disturb the group of frames the decoder is currently reading.
      if(replacing&&((i-current()+length)%length)<2)return
      if(initLevel!==h){
        const header=headers.get(h),joined=new Uint8Array(header.length+data.length)
        joined.set(header);joined.set(data,header.length)
        data=joined
      }
      buffer.appendBuffer(data)
      loaded.fill(h,i,i+count)
      initLevel=h
      failed=0
      lastTry=now()
    }catch(error){
      ctl.abort()
      if(closed||!canFetch())return
      if(error.name==='NotSupportedError'){fallback();return}
      if(expired&&h>360){
        if(!replacing)drop(h>=540?432:360)
        else{rate=0;good=0;lastDrop=now();lastTry=now();probe=false}
      }else if(error.name!=='AbortError' || expired){
        if(++failed>=2){fallback();return}
        if(level>360)drop(432)
      }
    }finally{
      clearTimeout(deadline)
      inflight=null
      if(!buffer?.updating)schedule(failed?180:0)
    }
  }
  function pump(){
    if(!canFetch()||!buffer||inflight||buffer.updating)return
    const t=current(),seconds=ahead()
    // Limit ahead-of-time fetching on a swipe. A chapter seek fetches its
    // own second first, not every second between it and the current frame.
    const depth=seekOnly||film.paused?1:5
    for(let d=0;d<depth;d++){
      const i=(t+d)%length
      if(!loaded[i])return load(i,level,false)
    }
    if(seekOnly||film.paused)return
    if(decoderCap<best&&healthy>12&&now()-capSince>30000)decoderCap=best
    const cap=Math.min(limitHeight,decoderCap)
    const target=Math.min(level,cap)
    const allLoaded=loaded.every(Boolean)
    if(allLoaded&&ms.readyState==='open')ms.endOfStream()
    if(started&&seconds>=1.8&&(healthy>=2||level<best&&decoderCap<best)){
      // Once the short loop is fully cached, a connection change or a
      // bounded trial of one sharper second can still restore HD.
      const tryUp=allLoaded&&target<cap&&!net?.saveData&&now()-lastDrop>4500&&
        ((probe&&now()-lastTry>900) || (probes<2&&now()-lastTry>(probes?30000:8500)))
      for(let d=2;d<length-1;d++){
        const i=(t+d)%length
        if(!loaded[i])continue
        const upgrade=loaded[i]<target&&now()-lastDrop>4000&&allLoaded&&rate>0&&levelFor(rate)>=target
        const repair=loaded[i]>decoderCap
        if(repair||upgrade||tryUp&&loaded[i]===target){
          const h=repair||upgrade?target:Math.min(cap,levels[levels.indexOf(target)+1])
          if(h>target){probe=false;lastTry=now();probes++}
          return load(i,h,true,h>target)
        }
      }
    }
    schedule(260)
  }
  on(ms,'sourceopen',()=>{
    if(buffer||closed)return
    try{
      ms.duration=length
      buffer=ms.addSourceBuffer(mime)
      on(buffer,'updateend',()=>schedule())
      on(buffer,'error',fallback)
      schedule()
    }catch{fallback()}
  })
  on(film,'play',()=>{parked=false;seekOnly=false;schedule()})
  on(film,'playing',()=>{started=true;frameSample=film.getVideoPlaybackQuality?.();schedule()})
  on(film,'pause',()=>{if(film.paused&&!seekOnly)stop()})
  on(film,'seeked',()=>{if(seekOnly){seekOnly=false;if(film.paused)stop()}})
  on(film,'seeking',()=>{
    frameSample=undefined
    if(!loaded[current()]){
      if(film.paused){seekOnly=true;parked=false}
      inflight?.abort()
    }
    schedule()
  })
  on(film,'timeupdate',sampleFrames)
  on(document,'visibilitychange',()=>{
    if(document.hidden)inflight?.abort()
    else schedule()
  })
  on(net,'change',()=>{
    const previous=limitHeight
    limitHeight=Math.min(best,networkLimit())
    if(limitHeight<previous){
      // Keep sharper seconds already in memory. Stop spending data on new ones.
      level=Math.min(level,limitHeight)
      good=0
      probe=false
      if(inflight?.height>limitHeight)inflight.abort()
    }else if(Math.min(connectionLevel(),limitHeight)>level){probe=true;probes=0}
    schedule()
  })
  film.preload='auto'
  film.src=url
}
