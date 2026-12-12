import {signal} from './discovery-events.mjs';

const chooser=document.querySelector('.taste-switch');
const hero=document.querySelector('#flavours');
function choose(value){
  hero.dataset.selected=value;
  for(const button of chooser.children)button.setAttribute('aria-pressed',String(button.dataset.taste===value));
  for(const panel of hero.querySelectorAll('[data-note],[data-shoot]')){
    panel.hidden=(panel.dataset.note??panel.dataset.shoot)!==value;
  }
}
for(const button of chooser.children){
  button.addEventListener('click',()=>{
    choose(button.dataset.taste);
    signal('variety_exploration',{filter:button.textContent});
  });
}
chooser.hidden=false;
