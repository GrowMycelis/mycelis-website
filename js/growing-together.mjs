const preview = document.querySelector('#growing-together fieldset')
preview?.addEventListener('change', () => {
  const garden = preview.querySelector('input[type=radio]:checked')?.value
  const budget = preview.querySelector('input[type=checkbox]').checked
  const choice = [garden, budget && 'a smaller kit under NZ$70'].filter(Boolean).join(' + ')
  preview.querySelector('.gt-status').textContent = choice
    ? 'Your preview pick · ' + choice + '. No vote recorded.'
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
