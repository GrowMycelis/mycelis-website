const links = [...document.querySelectorAll('.sakura-photos a')]
const viewer = document.querySelector('#sakura-view')
const photo = viewer.querySelector('img')
const [close, prev, next] = viewer.querySelectorAll('button')
let current = 0
function show(i){
  current = (i + links.length) % links.length
  const link = links[current]
  photo.src = link.href
  photo.alt = link.querySelector('img').alt
  viewer.querySelector('strong').textContent = link.dataset.label + ' · ' + (current+1) + ' / ' + links.length
}
if(viewer.showModal) links.forEach((link,i)=>link.onclick=e=>{
  if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return
  e.preventDefault()
  show(i)
  viewer.showModal()
})
close.onclick = ()=>viewer.close()
prev.onclick = ()=>show(current-1)
next.onclick = ()=>show(current+1)
viewer.onclick = e=>{if(e.target===viewer)viewer.close()}
viewer.onkeydown = e=>{
  if(e.key==='ArrowLeft')prev.click()
  if(e.key==='ArrowRight')next.click()
}
let start
photo.ontouchstart = e=>{start=e.touches.length===1?e.touches[0]:null}
photo.ontouchend = e=>{
  if(!start)return
  const end=e.changedTouches[0], dx=end.clientX-start.clientX
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.4)show(current-Math.sign(dx))
  start=null
}
