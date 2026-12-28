const preview = document.querySelector('#growing-together fieldset')
preview?.addEventListener('change', () => {
  const garden = preview.querySelector('input[type=radio]:checked')?.value
  const budget = preview.querySelector('input[type=checkbox]').checked
  const choice = [garden, budget && 'another compact design under NZ$70'].filter(Boolean).join(' + ')
  const email = preview.querySelector('.gt-email')
  if(email){
    email.hidden = !choice
    email.href = 'mailto:hello@mycelis.co.nz?subject=Garden%20suggestion&body=' + encodeURIComponent('Hi Xavier,\n\nMy pick is ' + choice + '.\n\n')
  }
  preview.querySelector('.gt-status').textContent = choice
    ? choice + '. Nothing is sent until you send the email.'
    : 'Pick a favourite, tick the budget option, or do both.'
})
const reset = preview?.querySelector('.gt-reset')
if (reset) {
  preview.addEventListener('change', () => { reset.hidden = !preview.querySelector(':checked') })
  reset.addEventListener('click', () => {
    for (const input of preview.querySelectorAll('input')) input.checked = false
    preview.dispatchEvent(new Event('change'))
    preview.querySelector('input').focus({preventScroll:true})
  })
}
