const kits = Array.from(document.querySelectorAll('main section'))
const links = document.querySelectorAll('.switch a')
const dialog = document.querySelector('dialog')
// Use fragment identifiers as kit choices here and ordinary anchors without scripts.
for (const kit of kits) {
  kit.dataset.slug = kit.id
  kit.removeAttribute('id')
}
const details = Array.from(document.querySelectorAll('article details'))
function showKit() {
  if (/^#(?:name-)?tea-garden$/.test(location.hash)) {
    history.replaceState(history.state,'',location.hash.replace('tea-garden','garden-path'))
  }
  // Bookmarks for retired castle designs open the current courtyard.
  if (/^#(?:name-)?(?:long-wall|watchtower-bend)$/.test(location.hash)) {
    history.replaceState(history.state,'','#citadel')
  }
  const key = location.hash.slice(1)
  const slug = key === 'waterway' ? 'watermill' : key === 'alderwick' ? 'alderwick-village' : key
  const article = document.getElementById(slug)?.closest('article')
  const selected = article?.closest('section') || kits.find(kit => kit.dataset.slug === slug) || kits[0]
  document.documentElement.dataset.kit = selected.dataset.slug
  for (const kit of kits) kit.hidden = kit !== selected
  for (const a of links) {
    if (a.hash === '#'+selected.dataset.slug) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  document.title = selected.querySelector('h2').textContent + ' alternative builds | Mycelis'
  if (article) article.scrollIntoView({block:'start'})
}
for (const a of links) a.addEventListener('click',e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  if (location.hash !== a.hash) history.pushState(null,'',a.hash)
  showKit()
})
window.addEventListener('hashchange',showKit)
showKit()
// Wait until a comparison is on screen, so offscreen kit photos don't
// compete with the film when a booklet or a shared link opens this page.
const photos=new IntersectionObserver(entries=>{
  for(const e of entries) if(e.isIntersecting) revealPhoto(e.target)
},{rootMargin:'80px'})
function revealPhoto(image) {
  if(!image.dataset.photo)return
  photos.unobserve(image)
  if(image.dataset.sources)image.srcset=image.dataset.sources
  image.src=image.dataset.photo
  delete image.dataset.photo
  delete image.dataset.sources
}
for(const img of document.querySelectorAll('main img[data-photo]'))photos.observe(img)

for (const btn of document.querySelectorAll('.compare')) {
  btn.hidden=false
  const figure=btn.closest('figure')
  const img=figure.querySelector('img'), alt=img.alt, src=img.dataset.photo||img.getAttribute('src'), sources=img.dataset.sources||img.srcset
  const zoom=figure.querySelector('.enlarge'), zoomLabel=zoom?.getAttribute('aria-label')
  const size=figure.querySelector('[data-size]'), dimensions=size?.textContent
  btn.addEventListener('click',()=>{
    revealPhoto(img)
    const original=btn.getAttribute('aria-pressed')==='false'
    btn.setAttribute('aria-pressed',String(original))
    btn.querySelector('span').textContent=original?'See alternative':'See original'
    img.srcset=original?'':sources
    img.src=original?btn.dataset.original:src
    img.alt=original?'Original layout for '+btn.closest('section').querySelector('h2').textContent:alt
    if (size) size.textContent=original?size.dataset.originalSize:dimensions
    if (zoom) {
      zoom.href=img.src
      zoom.setAttribute('aria-label',original?'Enlarge original layout':zoomLabel)
    }
  })
}
for (const group of details) {
  const close=group.querySelector('[data-close]')
  close.hidden=false
  group.addEventListener('toggle',() => {
    if (!group.open || printing) return
    const original = group.closest('article').querySelector('[aria-pressed="true"]')
    if (original) original.click()
    group.scrollIntoView({block:'start'})
  })
  close.addEventListener('click',()=>{
    group.open=false
    group.querySelector('summary').focus({preventScroll:true})
    group.closest('article').scrollIntoView({block:'start'})
  })
}
if (typeof dialog.showModal==='function') {
  for (const a of document.querySelectorAll('[data-zoom]')) a.addEventListener('click',e=>{
    e.preventDefault()
    const description=a.querySelector('img').alt
    const label=a.classList.contains('enlarge')?description:a.closest('article').querySelector('h3').textContent+' · '+description
    dialog.querySelector('img').src=a.href
    dialog.querySelector('img').alt=label
    dialog.querySelector('p').textContent=label
    dialog.showModal()
  })
  dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close()})
}
let printing=false, prior=[], comparisons=[]
addEventListener('beforeprint',()=>{
  if (printing) return
  printing=true
  for(const img of document.querySelectorAll("section:not([hidden]) img[data-photo]"))revealPhoto(img)
  prior=details.map(group=>group.open)
  comparisons=Array.from(document.querySelectorAll('.compare[aria-pressed="true"]'))
  for (const btn of comparisons) btn.click()
  for (const group of details) if (!group.closest('section').hidden) {
    for(const image of group.closest('article').querySelectorAll('img'))image.loading='eager'
    group.open=true
  }
})
addEventListener('afterprint',()=>{
  if (!printing) return
  details.forEach((group,i)=>group.open=prior[i])
  for (const btn of comparisons) btn.click()
  printing=false
})
