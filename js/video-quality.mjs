// Network hints are optional. A sustained playback stall also works as a
// signal on browsers that don't expose connection information.
let pageLimit = 1080

function quality() {
  const net = navigator.connection
  if (!net) return pageLimit
  const speed = net.downlink
  if (net.saveData || ['slow-2g', '2g'].includes(net.effectiveType) || speed < 1.3) return 360
  if (net.effectiveType === '3g' || speed < 8) return Math.min(540, pageLimit)
  return pageLimit
}

export function loadVideo(film, hd, base) {
  const version = hd.includes('?') ? hd.slice(hd.indexOf('?')) : ''
  let level = quality()
  let timer
  function select() {
    const file = level === 1080 ? hd : base + '-' + level + 'p.mp4' + version
    film.src = new URL('../assets/home/' + file, import.meta.url)
  }
  function clear() {
    clearTimeout(timer)
    timer = undefined
  }
  function monitor() {
    if (timer || level === 360 || document.hidden || film.paused || film.ended || film.readyState >= 3) return
    timer = setTimeout(() => {
      clear()
      if (document.hidden || film.paused || film.ended || film.error || film.readyState >= 3) return
      const position = film.currentTime
      const rate = film.playbackRate
      level = Math.min(quality(), level === 1080 ? 540 : 360)
      pageLimit = level
      select()
      film.currentTime = position
      film.playbackRate = rate
      film.play().catch(() => {}) // Native pause/error events update the controls.
    }, 3000)
  }
  for (const event of ['play', 'waiting']) film.addEventListener(event, monitor)
  for (const event of ['playing', 'canplay', 'pause', 'ended', 'error']) film.addEventListener(event, clear)
  select()
}
