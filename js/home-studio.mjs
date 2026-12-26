// The model and parts library are needed only when the interactive builder comes into view.
const studio=document.querySelector('[data-mini-studio]')
if(studio){
  const load=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return
    load.disconnect()
    import('./garden-studio.js?v=snap219').catch(()=>{}) // The linked static preview remains usable.
  },{rootMargin:'200px'})
  load.observe(studio)
}
