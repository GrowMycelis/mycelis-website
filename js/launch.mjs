import {comingSoon} from './release-status.mjs';
import {gardenKits} from './garden-kits.mjs?v=daylight2'

const form = document.querySelector('#launch-form')
const result = document.querySelector('#launch-result')
const button = form.querySelector('button')
const labelText = button.textContent
const selected = form.querySelector('[name=kit][type=hidden]')
if (!selected) for (const kit of gardenKits.filter(item => !comingSoon(item))) {
  const choice = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'radio'
  input.name = 'kit'
  input.value = kit.id
  input.required = true
  const photo = new Image(1200,900)
  photo.alt = ''
  photo.loading = 'lazy'
  photo.src = kit.image
  choice.append(input, photo, kit.name)
  form.querySelector('.launch-kits').append(choice)
}

form.addEventListener('submit', async event => {
  event.preventDefault()
  if (button.disabled) return
  const data = Object.fromEntries(new FormData(form))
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
      form.reset()
      form.hidden = true
      result.textContent = 'You’re on the waitlist. We’ll email you once when the Mycelis shop opens.'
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
form.hidden = false
// Preserve old bookmarked section links without mixing signup permissions.
if (location.hash === '#kickstarter' && !selected) document.querySelector('#shop-opening')?.scrollIntoView()
