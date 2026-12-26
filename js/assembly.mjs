import { loadVideo } from './video-quality.mjs?v=wing218'

const box = document.querySelector('.assembly')
const stage = box.querySelector('.assembly-stage')
const labels = stage.querySelector('.assembly-parts')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const film = document.createElement('video')
film.width = 1280
film.height = 720
film.preload = 'none'
film.muted = film.defaultMuted = film.playsInline = true
film.setAttribute('aria-label','Raised shelf assembly with a base, four rods, two rails, a holder and two removable trays')
const preload = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  preload.disconnect()
  film.addEventListener('loadeddata', start, {once:true})
  film.preload = 'auto'
  loadVideo(film, 'home/low-rise', stage.clientWidth / .675)
}, {rootMargin:'70px'})
preload.observe(box)

// 30 fps. The label timing follows the mechanical motion, with a continuous camera move.
const fps = 30, startBuild = 59, finishBuild = 149, startReturn = 194, finishReturn = 284
const travel = finishBuild - startBuild
const pose = frame => Math.max(0, Math.min(frame-startBuild, finishReturn-frame, travel))

function start() {
  const controls = document.createElement('div')
  controls.className = 'assembly-controls'
  controls.innerHTML = '<button type="button">In parts</button><button type="button">Assembled</button><button type="button"></button>'
  const [parts, built, toggle] = controls.children
  const selected = box.querySelector('input:checked')
  const focused = selected === document.activeElement
  const complete = selected.id === 'complete'
  let moving = !reduced.matches && !focused && !complete && !navigator.connection?.saveData
  let visible = false, target = null, last = -1
  if (complete) film.currentTime = finishBuild/fps
  film.loop = true
  function paint() {
    const frame = film.currentTime * fps
    const distance = pose(frame)
    if (distance !== last) {
      last = distance
      labels.style.opacity = Math.max(0, 1-distance/8)
      parts.setAttribute('aria-pressed', distance < .5)
      built.setAttribute('aria-pressed', distance >= travel-.5)
    }
    if (target !== null && frame >= target && !film.seeking) {
      moving = false
      target = null
      sync()
    }
  }
  function sync() {
    if (!moving || !visible || document.hidden || document.documentElement.classList.contains('kf-open')) film.pause()
    else if (film.paused) film.play().catch(error => {
      if (error.name !== 'AbortError') {
        moving = false
        sync()
      }
    })
    toggle.title = moving ? 'Pause animation' : 'Play animation'
    toggle.setAttribute('aria-label', toggle.title)
    toggle.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="' +
      (moving ? 'M4 3h3v12H4zM11 3h3v12h-3z' : 'M5 2L16 9 5 16Z') + '"/></svg>'
    paint()
  }
  function seek(assemble) {
    const distance = pose(film.currentTime * fps)
    moving = !reduced.matches && (assemble ? distance < travel-.5 : distance > .5)
    target = moving ? (assemble ? finishBuild : finishReturn) : null
    film.loop = false
    film.currentTime = (moving ? (assemble ? startBuild+distance : startReturn+travel-distance) : (assemble ? finishBuild : 0))/fps
    sync()
  }
  parts.onclick = () => seek(false)
  built.onclick = () => seek(true)
  toggle.onclick = () => {
    target = null
    film.loop = true
    moving = !moving
    sync()
  }
  const onMotion = () => {
    if (reduced.matches) seek(pose(film.currentTime*fps) >= travel/2)
  }
  reduced.addEventListener('change', onMotion)
  const overlay = new MutationObserver(sync)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .2
    sync()
  }, {threshold:[0,.2]})
  let request
  const tick = () => {
    paint()
    if (!film.paused) request = requestAnimationFrame(tick)
  }
  film.onplaying = () => { cancelAnimationFrame(request); tick() }
  film.onpause = () => { cancelAnimationFrame(request); paint() }
  film.onended = () => { moving = false; target = null; sync() }
  film.onseeked = paint
  film.onerror = () => {
    moving = false
    cancelAnimationFrame(request)
    observer.disconnect()
    overlay.disconnect()
    document.removeEventListener('visibilitychange', sync)
    reduced.removeEventListener('change', onMotion)
    box.classList.remove('motion')
    labels.removeAttribute('aria-hidden')
    labels.style.opacity = ''
    controls.remove()
    film.remove()
  }
  document.addEventListener('visibilitychange', sync)
  stage.before(controls)
  stage.prepend(film)
  labels.setAttribute('aria-hidden','true')
  box.classList.add('motion')
  if (focused) (complete ? built : parts).focus()
  sync()
  observer.observe(stage)
  overlay.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
}
