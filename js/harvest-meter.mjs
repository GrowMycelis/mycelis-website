import {packPolicy} from './pack-pricing.mjs?v=starter29';

const {cycle,rewards}=packPolicy;
export function harvestMeter(){
  const meter=document.createElement('div');
  meter.className='harvest-meter';
  const track=document.createElement('div');
  track.className='harvest-track';
  track.setAttribute('role','progressbar');
  track.setAttribute('aria-label','Refill packs towards Harvest Rewards');
  track.setAttribute('aria-valuemax',cycle);
  meter.append(track);
  const stops=rewards.map(({packs,percent})=>{
    const mark=document.createElement('span');
    mark.className='harvest-mark';
    mark.style.left=packs/cycle*100+'%';
    const label=document.createElement('b'),discount=document.createElement('span');
    discount.textContent=percent===100?'Free':percent+'% off';
    mark.append(label,discount);
    meter.append(mark);
    return {mark,label,packs};
  });
  function update(count){
    // Keep a completed cycle full until the next pack starts another one.
    const start=Math.floor(Math.max(0,count-1)/cycle)*cycle;
    const filled=count-start;
    track.setAttribute('aria-valuenow',filled);
    track.setAttribute('aria-valuetext',count+' refill '+(count===1?'pack':'packs')+', '+filled+' of '+cycle+' in this round');
    track.style.setProperty('--filled',filled/cycle);
    for(const {mark,label,packs} of stops){
      const earned=filled>=packs;
      mark.classList.toggle('earned',earned);
      label.textContent='Pack '+(start+packs);
    }
  }
  return {meter,update};
}
