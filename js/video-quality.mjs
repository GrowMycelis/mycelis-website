// Every encode shares the same 30 Hz timeline. Limit only the current page,
// and only after evidence that playback or the connection cannot keep up.
let ceiling = 720
const next = level => level > 540 ? 540 : 360
function choose(width, square) {
  const net = navigator.connection
  if (net?.saveData || ['slow-2g','2g'].includes(net?.effectiveType) || net?.downlink < 2.3) return 360
  // Square reels are never wider than the dialog. Reserve 720 for high-DPI screens.
  const pixels = width * Math.min(devicePixelRatio || 1, 2)
  const fit = square ? (pixels > 565 ? 720 : 540) : (pixels > 940 ? 720 : 540)
  return Math.min(fit, ceiling, net?.effectiveType === '3g' || net?.downlink < 5 ? 540 : 720)
}

export function loadVideo(film, path, width = film.clientWidth, square = false) {
  const revision = path.startsWith('gardens/') ? 'steady1' : path === 'home/alderwick-rebuild' ? 'spire1' : 'daylight2'
  let level = choose(width, square)
  let timer, sample, consecutive = 0
  function select() {
    const suffix = level === 720 ? '' : '-' + level + 'p'
    film.src = new URL('../assets/' + path + suffix + '.mp4?v=' + revision, import.meta.url)
  }
  function reset() {
    clearTimeout(timer)
    timer = undefined
    sample = undefined
    consecutive = 0
  }
  function playing() {
    return !film.paused && !film.ended && !film.error && !document.hidden && film.isConnected
  }
  function smaller() {
    if (!playing() || level === 360) return
    const position = film.currentTime, rate = film.playbackRate
    reset()
    level = Math.min(ceiling, next(level))
    ceiling = level
    select()
    // Set the pending seek before play() so a swipe or a pause during loading
    // cannot be undone by an asynchronous metadata handler.
    if (position > 0) film.currentTime = position
    film.playbackRate = rate
    film.play().catch(() => {})
  }
  function waiting() {
    if (timer || level === 360 || !playing() || film.readyState >= 3) return
    timer = setTimeout(() => {
      timer = undefined
      if (film.readyState < 3 && !film.seeking) smaller()
    }, 1700)
  }
  function measure() {
    if (level === 360 || !playing() || film.seeking || film.readyState < 3) return
    const q = film.getVideoPlaybackQuality?.()
    if (!q) return
    const frames = q.totalVideoFrames - (sample?.totalVideoFrames || 0)
    if (!sample || frames < 0) { sample = q; return }
    if (frames < 20) return
    const lost = q.droppedVideoFrames - sample.droppedVideoFrames
    consecutive = lost >= 2 && lost / frames >= .07 ? consecutive + 1 : 0
    sample = q
    if (consecutive >= 2) smaller()
  }
  for (const event of ['play', 'waiting', 'stalled']) film.addEventListener(event, waiting)
  for (const event of ['playing', 'canplay', 'pause', 'seeking', 'ended', 'error', 'emptied']) film.addEventListener(event, reset)
  film.addEventListener('timeupdate', measure)
  select()
}
