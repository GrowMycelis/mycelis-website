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
  const selected = kits.find(kit => '#'+kit.dataset.slug === location.hash) || kits[0]
  document.documentElement.dataset.kit = selected.dataset.slug
  for (const kit of kits) kit.hidden = kit !== selected
  for (const a of links) {
    if (a.hash === '#'+selected.dataset.slug) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  document.title = selected.querySelector('h2').textContent + ' alternative builds | Mycelis'
}
for (const a of links) a.addEventListener('click',e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  if (location.hash !== a.hash) history.pushState(null,'',a.hash)
  showKit()
})
window.addEventListener('hashchange',showKit)
showKit()
for (const btn of document.querySelectorAll('.compare')) {
  btn.hidden=false
  const img=btn.parentElement.querySelector('img'), alt=img.alt, src=img.getAttribute('src'), sources=img.srcset
  btn.addEventListener('click',()=>{
    const original=btn.getAttribute('aria-pressed')==='false'
    btn.setAttribute('aria-pressed',String(original))
    btn.querySelector('span').textContent=original?'See alternative':'See original'
    img.srcset=original?'':sources
    img.src=original?btn.dataset.original:src
    img.alt=original?'Original '+btn.closest('section').querySelector('h2').textContent+' from the booklet':alt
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
    const label=a.closest('article').querySelector('h3').textContent+' · '+a.querySelector('img').alt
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
  prior=details.map(group=>group.open)
  comparisons=Array.from(document.querySelectorAll('.compare[aria-pressed="true"]'))
  for (const btn of comparisons) btn.click()
  for (const group of details) if (!group.closest('section').hidden) {
    for(const image of group.querySelectorAll('img'))image.loading='eager'
    group.open=true
  }
})
addEventListener('afterprint',()=>{
  if (!printing) return
  details.forEach((group,i)=>group.open=prior[i])
  for (const btn of comparisons) btn.click()
  printing=false
})
