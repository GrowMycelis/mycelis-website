import { loadVideo } from './video-quality.mjs?v=bloom1'

const box = document.querySelector('.assembly')
const stage = box.querySelector('.assembly-stage')
const labels = stage.querySelector('.assembly-parts')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// Native 24 fps sequence. Each endpoint has a still interval for reading.
const film = document.createElement('video')
film.width = 1920
film.height = 1080
film.preload = 'auto'
film.muted = film.defaultMuted = film.playsInline = true
film.setAttribute('aria-label','Earlier shelf assembly with an open base, four rods, two rails, holder and removable tray')
const preload = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  preload.disconnect()
  film.addEventListener('loadedmetadata', start, {once:true})
  loadVideo(film, 'low-rise-1080p.mp4?v=white1', 'low-rise')
}, {rootMargin:'350px'})
preload.observe(box)

function start() {
  const controls = document.createElement('div')
  controls.className = 'assembly-controls'
  controls.innerHTML = '<button type="button">In parts</button><button type="button">Assembled</button><button type="button"></button>'
  const [parts, built, toggle] = controls.children
  const selected = box.querySelector('input:checked')
  const focused = selected === document.activeElement
  const complete = selected.id === 'complete'
  let moving = !reduced.matches && !focused && !complete
  let visible = false, target = null, request = 0
  if (complete) film.currentTime = 130/24
  film.loop = true

  // Poses 0–59 run forward on frames 71–130, then backward on 175–234.
  function pose(frame) {
    return Math.max(0, Math.min(frame-71, 234-frame, 59))
  }

  function paint() {
    const frame = film.currentTime * 24
    const distance = pose(frame)
    labels.style.opacity = Math.max(0, 1-distance/5)
    parts.setAttribute('aria-pressed', distance < .5)
    built.setAttribute('aria-pressed', distance >= 58.5)
    if (target !== null && frame >= target) {
      moving = false
      target = null
      sync()
      return
    }
    if (!film.paused) request = requestAnimationFrame(paint)
  }

  function sync() {
    if (!moving || !visible || document.hidden) film.pause()
    else film.play().catch(error => {
      if (error.name !== 'AbortError') {
        moving = false
        sync()
      }
    })
    toggle.title = moving ? 'Pause animation' : 'Play animation'
    toggle.setAttribute('aria-label', toggle.title)
    toggle.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="' +
      (moving ? 'M4 3h3v12H4zM11 3h3v12h-3z' : 'M5 2L16 9 5 16Z') + '"/></svg>'
    cancelAnimationFrame(request)
    paint()
  }

  function seek(assemble) {
    // Match the current pose on the opposite half to reverse mid-flight.
    const distance = pose(film.currentTime * 24)
    moving = !reduced.matches && (assemble ? distance < 58.5 : distance > .5)
    target = moving ? (assemble ? 130 : 234) : null
    film.loop = false
    film.playbackRate = moving ? 1.75 : 1
    film.currentTime = (moving ? (assemble ? 71+distance : 175+59-distance) : (assemble ? 130 : 0))/24
    sync()
  }
  parts.onclick = () => seek(false)
  built.onclick = () => seek(true)
  toggle.onclick = () => {
    target = null
    film.loop = true
    film.playbackRate = 1
    moving = !moving
    sync()
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) seek(pose(film.currentTime*24) >= 29.5)
  })
  film.onended = () => { moving = false; target = null; sync() }
  film.onseeked = () => { cancelAnimationFrame(request); paint() }
  film.onerror = () => {
    moving = false
    cancelAnimationFrame(request)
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
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(stage)
}
