import { loadVideo } from './video-quality.mjs?v=lantern144'

const film = document.querySelector('#lantern-film')
const control = document.querySelector('[data-lantern-play]')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const net = navigator.connection
const automatic = () => !motion.matches && !net?.saveData &&
  !['slow-2g', '2g'].includes(net?.effectiveType) && !(net?.downlink < .85)
let wanted = automatic() && !location.hash
let visible = false, delay

function label() {
  const action = film.ended ? 'Replay' : film.paused ? 'Play' : 'Pause'
  control.dataset.action = action
  control.setAttribute('aria-label', action + ' Lantern District rebuild')
  control.title = action
}

function available() {
  return visible && !document.hidden && !document.documentElement.classList.contains('kf-open')
}

function start() {
  if (!wanted || !available() || control.hidden) return
  if (!film.src) loadVideo(film, 'home/lantern-bloom')
  if (film.ended) film.currentTime = 0
  film.play().catch(err => {
    if (err.name !== 'AbortError') { wanted = false; label() }
  })
}

function update() {
  clearTimeout(delay)
  if (!available()) film.pause()
  else if (wanted && film.paused) delay = setTimeout(start, film.src ? 0 : 170)
}

control.addEventListener('click', () => {
  clearTimeout(delay)
  wanted = film.paused
  if (wanted) start()
  else film.pause()
})
film.addEventListener('playing', () => film.classList.add('ready'))
film.addEventListener('ended', () => { wanted = false; label() })
film.addEventListener('error', () => {
  wanted = false
  film.classList.remove('ready')
  control.hidden = true
})
for (const e of ['play', 'pause']) film.addEventListener(e, label)
motion.addEventListener('change', () => {
  if (motion.matches) { wanted = false; clearTimeout(delay); film.pause() }
})
document.addEventListener('visibilitychange', update)
new MutationObserver(update).observe(document.documentElement, {attributes:true, attributeFilter:['class']})
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting && entry.intersectionRatio >= .35
  update()
}, {threshold:[0,.35]}).observe(film.parentElement)
film.muted = true
control.hidden = false
label()
