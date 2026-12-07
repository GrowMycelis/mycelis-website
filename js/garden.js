const studio = document.querySelector('.finish-studio');
studio?.addEventListener('change', event => {
  const choice = event.target.closest('input[name="finish"]');
  if (!choice) return;
  studio.querySelector('.chip').style.backgroundColor = choice.dataset.hex;
  studio.querySelector('[data-colour-name]').textContent = choice.value;
});
