// Every encode shares the same 30 Hz timeline. Limit only the current page,
// and only after evidence that playback or the connection cannot keep up.
const ceiling = new Map()
const next = level => level > 540 ? 540 : 360
function choose(width, square, group) {
  const net = navigator.connection
  if (net?.saveData || ['slow-2g','2g'].includes(net?.effectiveType)) return 360
  // On a cached page there may be no local evidence for the network estimate.
  // A sharp initial film can still step down if it stalls or drops frames.
  let speed = net?.downlink ?? Infinity
  if (net?.effectiveType === '4g' && speed < 5) {
    const recent = performance.getEntriesByType('resource').filter(e =>
      e.transferSize > 0 && e.encodedBodySize >= 24000 && e.responseStart > 0 && e.responseEnd >= e.responseStart &&
      performance.now() - e.responseEnd < 15000 && e.name.startsWith(location.origin + '/'))
    const bytes = recent.reduce((n,e) => n + e.encodedBodySize, 0)
    // Measure the transfer itself. Waiting for the first byte is a one-off
    // delay, not the sustained bitrate. Reserve headroom for other traffic.
    const ms = recent.reduce((n,e) => n + Math.max(25, e.responseEnd - e.responseStart), 0)
    if (bytes >= 60000 && ms > 0) {
      speed = Math.max(speed, bytes * 8 / (ms * 1000) * .65)
    } else if (group === 'reels' || group.startsWith('layouts/')) {
      speed = 5
    }
  }
  if (speed < 2.3) return 360
  // Keep fine leaves at source resolution on fast connections. A slow
  // background animation should not cap a deliberately opened film.
  const pixels = width * (devicePixelRatio || 1)
  const fit = pixels && pixels < 285 ? 540 : 720
  const network = net?.effectiveType === '3g' || speed < 5 ? 540 : 720
  return Math.min(fit, ceiling.get(group) || 720, network)
}

export function loadVideo(film, path, width = film.clientWidth, square = false, beforeSwitch) {
  const revision = path.startsWith('layouts/') ? 'film150' : /watermill|citadel|alderwick/.test(path) ? '147' : 'sharp1'
  const group = square ? 'reels' : path.startsWith('gardens/') ? 'intro' : path
  let level = choose(width, square, group)
  let timer, sample, consecutive = 0
  function select() {
    const suffix = level === 720 ? '' : '-' + level + 'p'
    film.src = new URL('../assets/' + path + suffix + '.mp4?v=' + (path.startsWith('gardens/lantern-district') ? 'lantern144' : revision), import.meta.url)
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
    if (position > 0 && beforeSwitch?.() === false) return
    level = Math.min(ceiling.get(group) || 720, next(level))
    ceiling.set(group, level)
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
