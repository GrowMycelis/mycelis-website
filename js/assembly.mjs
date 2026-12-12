const box = document.querySelector('.assembly')
const stage = box.querySelector('.assembly-stage')
const labels = stage.querySelector('.assembly-parts')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

// Keep the static views usable until both sheets are decoded.
const preload = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  preload.disconnect()
  Promise.all([0, 1].map(async n => {
    const image = new Image()
    image.src = new URL('../assets/home/rise-motion-' + n + '.webp', import.meta.url)
    await image.decode()
    return image
  })).then(start).catch(() => {})
}, {rootMargin:'350px'})
preload.observe(box)

function start(sheets) {
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = 500
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','Low Rise assembly with a base, link, four rods, two rails, holder and removable tray')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const controls = document.createElement('div')
  controls.className = 'assembly-controls'
  controls.innerHTML = '<button type="button">In parts</button><button type="button">Assembled</button><button type="button"></button>'
  const [parts, built, toggle] = controls.children
  const selected = box.querySelector('input:checked')
  const focused = selected === document.activeElement
  let position = selected.id === 'complete' ? 1 : 0
  let direction = position ? -1 : 1
  let looping = !reduced.matches && !focused && !position
  let moving = looping, visible = false, hold = 2200
  let last = 0, request = 0, frame = -1

  function paint() {
    const n = Math.round(position * 59)
    if (frame === n) return
    frame = n
    ctx.clearRect(0,0,600,500)
    ctx.drawImage(sheets[Math.floor(n/30)], n%6*600, Math.floor(n%30/6)*500,600,500,0,0,600,500)
    labels.style.opacity = Math.max(0, 1-n/5)
    parts.setAttribute('aria-pressed', n === 0)
    built.setAttribute('aria-pressed', n === 59)
  }

  function sync() {
    cancelAnimationFrame(request)
    last = 0
    toggle.title = moving ? 'Pause animation' : 'Play animation'
    toggle.setAttribute('aria-label', toggle.title)
    toggle.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="' +
      (moving ? 'M4 3h3v12H4zM11 3h3v12h-3z' : 'M5 2L16 9 5 16Z') + '"/></svg>'
    paint()
    if (moving && visible && !document.hidden) request = requestAnimationFrame(tick)
  }

  function tick(now) {
    const elapsed = last ? Math.min(250, now-last) : 0
    last = now
    if (hold > 0) hold -= elapsed
    else {
      position = Math.max(0, Math.min(1, position + direction*elapsed/(looping ? 2400 : 1350)))
      paint()
      if (position === (direction > 0 ? 1 : 0)) {
        direction *= -1
        if (!looping) {
          moving = false
          sync()
          return
        }
        hold = position ? 1900 : 3000
      }
    }
    request = requestAnimationFrame(tick)
  }

  function seek(target) {
    looping = false
    hold = 0
    if (reduced.matches) position = target
    moving = position !== target
    direction = moving ? (target ? 1 : -1) : (target ? -1 : 1)
    sync()
  }
  parts.onclick = () => seek(0)
  built.onclick = () => seek(1)
  toggle.onclick = () => {
    looping = moving = !moving
    hold = 0
    sync()
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) seek(Math.round(position))
  })
  document.addEventListener('visibilitychange', sync)
  stage.before(controls)
  stage.prepend(canvas)
  labels.setAttribute('aria-hidden','true')
  box.classList.add('motion')
  if (focused) (position ? built : parts).focus()
  sync()
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45
    sync()
  }, {threshold:.45}).observe(stage)
}
