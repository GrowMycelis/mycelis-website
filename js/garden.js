const studio = document.querySelector('.finish-studio');
studio?.addEventListener('change', event => {
  const choice = event.target.closest('input[name="finish"]');
  if (!choice) return;
  studio.querySelector('.chip').style.backgroundColor = choice.dataset.hex;
  studio.querySelector('[data-colour-name]').textContent = choice.value;
});
const bundle = document.querySelector('.bundle-layout');
if (bundle) {
  const prices = {6:12,12:21,18:30};
  const rows = [...bundle.querySelectorAll('[data-name]')];
  const counts = new Map();
  let size = 6;
  const flavour = bundle.querySelector('#flavour');
  const month = Number(new Intl.DateTimeFormat('en-NZ', { month: 'numeric', timeZone: 'Pacific/Auckland' }).format(new Date()));
  const season = ['summer', 'autumn', 'winter', 'spring'][Math.floor((month % 12) / 3)];
  const seasonal = flavour.querySelector('[value="seasonal"]');
  seasonal.textContent = season[0].toUpperCase() + season.slice(1) + ' cooking picks';
  seasonal.hidden = false;
  const startingFlavour = new URLSearchParams(location.search).get('flavour');
  if ([...flavour.options].some(option => option.value === startingFlavour)) {
    flavour.value = startingFlavour;
  }
  function filterVarieties() {
    for (const row of rows) {
      row.hidden = flavour.value === 'seasonal' ? row.dataset.season !== season
        : flavour.value !== 'All flavours' && row.dataset.family !== flavour.value;
    }
  }
  filterVarieties();
  const refresh = () => {
    const total = [...counts.values()].reduce((a,b) => a+b, 0);
    bundle.querySelector('[data-mobile-count]').textContent = total + ' of ' + size + ' mats';
    for (const row of rows) {
      const n = counts.get(row.dataset.name) || 0;
      row.querySelector('output').textContent = n;
      row.querySelector('[data-change="-2"]').disabled = n === 0;
      row.querySelector('[data-change="2"]').disabled = total >= size;
    }
    bundle.querySelector('[data-mix-size]').textContent = size+' mats';
    bundle.querySelector('[data-mix-total]').textContent = total+' of '+size+' mats selected'+(total===size?' · Bundle complete':'');
    bundle.querySelector('[data-mix-price]').textContent = 'NZ$'+prices[size];
    const meter=bundle.querySelector('meter');meter.max=size;meter.value=total;
    const lines = [...counts].filter(([,n])=>n).map(([name,n])=>{
      const li=document.createElement('li');li.textContent=name+' × '+n;return li;
    });
    bundle.querySelector('[data-mix-lines]').replaceChildren(...lines);
    bundle.querySelector('[data-reset]').disabled=total===0;
  };
  bundle.addEventListener('click', event=>{
    if(event.target.closest('[data-reset]'))counts.clear();
    const button=event.target.closest('[data-change]');
    if(button){
      const name=button.closest('[data-name]').dataset.name;
      counts.set(name,(counts.get(name)||0)+Number(button.dataset.change));
    }
    refresh();
  });
  bundle.addEventListener('change', event=>{
    if (event.target === flavour) filterVarieties();
    if(event.target.name==='size'){
      size=Number(event.target.value);
      let remaining=size;
      for(const [name,n] of counts){const retained=Math.min(n,remaining);counts.set(name,retained);remaining-=retained;}
    }
    refresh();
  });
  refresh();
}
