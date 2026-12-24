import {kitAction,rememberKit,preferredKit} from './kit-opening.mjs?v=pledgeme1'
import {comingSoon} from './release-status.mjs'
import {gardenKits} from './garden-kits.mjs?v=pagoda166'

const form = document.querySelector('#launch-form')
const fixed = form.querySelector('[name=kit][type=hidden]')
const release = gardenKits.filter(kit=>!comingSoon(kit) && kit.shopPage)
const choices = release.filter(kit=>!kitAction(kit).open)
const showSignup = fixed ? choices.some(kit=>kit.id===fixed.value) : choices.length>0

function connect(target,result,newsOnly=false) {
  const button=target.querySelector('button')
  const label=button.textContent
  const fieldset=target.querySelector('fieldset')
  target.hidden=false
  target.addEventListener('submit',async event=>{
    event.preventDefault()
    if(target.hidden||button.disabled)return
    const inputs=new FormData(target)
    const news=newsOnly||inputs.has('news')
    const data={email:inputs.get('email').trim(),company:inputs.get('company'),
      consent:newsOnly?'newsletter-v2':news?'pledgeme-and-news-v1':'pledgeme-launch-v1'}
    const choice=choices.find(kit=>kit.id===inputs.get('kit'))
    if(!newsOnly && choice){
      data.kit=choice.id
      rememberKit(choice.id)
    }else if(fixed || inputs.get('kit'))return
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),18000)
    fieldset.disabled=true
    button.textContent='Joining…'
    result.textContent=''
    try{
      const response=await fetch('https://mycelis-launch.growmycelis.workers.dev/signup',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
        credentials:'omit',signal:controller.signal
      })
      if(response.ok && (await response.json()).ok===true){
        target.reset()
        target.hidden=true
        if(!newsOnly){
          const back=document.querySelector('.return-to-kit')
          if(back)back.hidden=true
        }
        result.textContent=newsOnly?'Thanks for requesting Mycelis news.':
          news?'Thanks for requesting the PledgeMe launch link and occasional Mycelis news.':
          'Thanks for requesting the PledgeMe launch link. We’ll email you once when the campaign goes live.'
        result.focus({preventScroll:true})
        result.scrollIntoView({block:'nearest'})
      }else if(response.status===429){
        result.textContent='Too many attempts. Please wait a minute and try again.'
      }else if(response.status===400){
        result.textContent='Check your email address and try again.'
      }else throw Error('Unavailable')
    }catch{
      result.textContent='We couldn’t confirm your signup. Try again or email hello@mycelis.co.nz.'
    }finally{
      clearTimeout(timer)
      fieldset.disabled=false
      button.textContent=label
    }
  })
}
document.querySelector('#launch-fallback').hidden=true
if(showSignup)connect(form,document.querySelector('#launch-result'))
if(fixed){
  form.addEventListener('focusin',()=>{if(showSignup)rememberKit(fixed.value)})
}else{
  const picker=form.elements.kit
  for(const kit of choices)picker.add(new Option(kit.name,kit.id))
  const restore=()=>{
    const saved=preferredKit()
    if(choices.some(kit=>kit.id===saved))picker.value=saved
  }
  restore()
  window.addEventListener('pageshow',restore)
  picker.addEventListener('change',()=>rememberKit(picker.value))
  if(!showSignup){
    const section=document.getElementById('shop-opening')
    section.querySelector('.launch-panel').hidden=true
    section.querySelector('small').textContent='Orders open'
    section.querySelector('h2').textContent='Choose your garden'
    section.querySelector('p').textContent=kitAction(release[0]).note
    section.querySelector('a').href='#growing-kits'
  }
  const feature=release.find(kit=>kit.id==='lantern-district')
  const action=kitAction(feature)
  const link=document.querySelector('[data-feature-action]')
  link.textContent=action.label
  link.href=action.href
  if(action.open)document.querySelector('[data-feature-status]').textContent=action.note
  else link.addEventListener('click',()=>rememberKit(feature.id))
  connect(document.querySelector('#news-form'),document.querySelector('#news-result'),true)
  document.querySelector('#news-fallback').hidden=true
  if(['#kickstarter','#pledgeme'].includes(location.hash))document.querySelector('#shop-opening').scrollIntoView()
}
