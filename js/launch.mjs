import {kitAction,rememberKit,preferredKit} from './kit-opening.mjs?v=batch1'
import {comingSoon} from './release-status.mjs';
import {gardenKits} from './garden-kits.mjs?v=parts161'

const form = document.querySelector('#launch-form')
const result = document.querySelector('#launch-result')
const button = form.querySelector('button')
const labelText = button.textContent
const selected = form.querySelector('[name=kit][type=hidden]')
const release=gardenKits.filter(item => !comingSoon(item) && item.shopPage)
const choices=release.filter(kit=>!kitAction(kit).open)
const selectedKit=release.find(kit=>kit.id===selected?.value)
const showSignup=selected ? !!selectedKit && !kitAction(selectedKit).open : choices.length>0
// Some phones fetch even distant lazy images on slow connections.
const photos=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  photos.disconnect()
  for(const photo of form.querySelectorAll('img[data-photo]'))photo.src=photo.dataset.photo
},{rootMargin:'160px'})
if(!selected)photos.observe(form)
if (!selected) for (const kit of choices) {
  const choice = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'radio'
  input.name = 'kit'
  input.value = kit.id
  input.required = true
  const photo = new Image(1200,900)
  photo.alt = ''
  photo.loading = 'lazy'
  photo.dataset.photo = kit.image
  choice.append(input, photo, kit.name)
  form.querySelector('.launch-kits').append(choice)
}

function restoreChoice(){
  if(selected) return
  const saved=preferredKit()
  const match=[...form.querySelectorAll('[name=kit]')].find(item=>item.value===saved)
  if(match) match.checked=true
}
restoreChoice()
window.addEventListener('pageshow',restoreChoice)
form.addEventListener('change',e=>{
  if(e.target.name==='kit') rememberKit(e.target.value)
})
// A product visit alone never replaces a previously chosen favourite.
form.addEventListener('focusin',()=>{
  if(selectedKit && showSignup) rememberKit(selectedKit.id)
})
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (!showSignup || button.disabled || form.hidden) return
  const data = Object.fromEntries(new FormData(form))
  const choice=choices.find(item=>item.id===data.kit)
  if(!choice) return
  rememberKit(choice.id)
  data.consent = 'shop-opening-only-v1'
  const controller = new AbortController()
  const timer = setTimeout(()=>controller.abort(),15000)
  button.disabled = true
  form.querySelector('fieldset').disabled = true
  form.elements.email.readOnly = true
  button.textContent = 'Joining…'
  result.textContent = ''
  try {
    const response = await fetch('https://mycelis-launch.growmycelis.workers.dev/shop-opening', {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
      credentials:'omit', signal:controller.signal
    })
    if (response.ok && (await response.json()).ok === true) {
      const returnLink=document.querySelector('.return-to-kit')
      if(returnLink)returnLink.hidden=true
      form.reset()
      form.hidden = true
      result.textContent = 'You’re on the list for '+choice.name+'. We’ll email you once when orders open.'
      result.focus({preventScroll:true})
      result.scrollIntoView({block:'nearest'})
    } else if (response.status === 429) {
      result.textContent = 'Too many attempts. Please wait a minute and try again.'
    } else if (response.status === 400) {
      result.textContent = 'Check your email address and kit selection, then try again.'
    } else throw new Error()
  } catch {
    result.textContent = 'We couldn’t confirm your signup. Try again or email hello@mycelis.co.nz with your preferred kit.'
  } finally {
    clearTimeout(timer)
    button.disabled = false
    form.querySelector('fieldset').disabled = false
    form.elements.email.readOnly = false
    button.textContent = labelText
  }
})
document.querySelector('#launch-fallback').hidden = true
form.hidden = !showSignup
if(!showSignup && !selected){
  const section=document.getElementById('shop-opening')
  section.querySelector('.launch-panel').hidden=true
  section.querySelector('small').textContent='Orders open'
  section.querySelector('h2').textContent='Choose your garden'
  section.querySelector('p').textContent=kitAction(release[0]).note
  section.querySelector('a').href='#growing-kits'
}
if(!selected){
  const feature=release.find(kit=>kit.id==='lantern-district')
  const action=kitAction(feature)
  const link=document.querySelector('[data-feature-action]')
  link.textContent=action.label
  link.href=action.href
  if(action.open)document.querySelector('[data-feature-status]').textContent=action.note
  else link.addEventListener('click',()=>rememberKit(feature.id))
}
// Preserve old bookmarked section links without mixing signup permissions.
if (location.hash === '#kickstarter' && !selected) document.querySelector('#shop-opening')?.scrollIntoView()
