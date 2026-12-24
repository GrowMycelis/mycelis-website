// Balance visible siblings without moving DOM nodes or changing keyboard order.
(() => {
  const groups = '#garden-picks,.library-kits,.library-grid,.recipes,.switch,.purchase-grid,.kit-grid,.field-cards,.taste-meals,.refill-grid,.model-visuals,.food-facts,.journey-choices,.kit-varieties,.crop-gallery,[data-optional-mats],.kit-items,.garden-refill-grid,.process-summary ol,.taste-cycle,.home-route-tiles';
  const known = new Set();
  let frame;
  function schedule() {
    if (!frame) frame = requestAnimationFrame(layout);
  }
  window.addEventListener("resize", schedule);
  const resize = new ResizeObserver(schedule);
  function layout() {
    frame = 0;
    for (const g of known) if (!g.isConnected) { resize.unobserve(g); known.delete(g); }
    for (const g of document.querySelectorAll(groups)) {
      if (!known.has(g)) { known.add(g); resize.observe(g); }
      const style = getComputedStyle(g);
      if (style.display !== 'grid' || !g.clientWidth) continue;
      const cards = Array.from(g.children).filter(c => !c.hidden && getComputedStyle(c).display !== 'none');
      const n = cards.length;
      if (!n) continue;
      const gap = parseFloat(style.columnGap) || 0;
      const width = g.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const min = g.matches('.home-route-tiles') ? 5 : g.matches('.kit-varieties,.crop-gallery,.garden-refill-grid') ? 9 : g.matches('[data-optional-mats],.kit-items,.taste-cycle') ? 11 : 14;
      const cap = Number(style.getPropertyValue('--card-limit')) || (n>=10 ? 4 : 3);
      // Compact galleries define their own column capacity at each breakpoint.
      const capacity = Number(style.getPropertyValue('--row-cap')) ||
        Math.min(cap, Math.floor((width+gap)/(min*rem+gap)));
      let limit = Math.max(1, Math.min(n, capacity));
      if (limit === 3 && n === 4) limit = 2;
      if (limit === 2 && n === 3 && !g.matches('.library-grid')) limit = 1;
      const rows = Math.ceil(n/limit), base = Math.floor(n/rows), extra = n%rows;
      // Keep a single filtered part at card size, centred in the available space.
      const cols = n === 1 && g.matches('.library-grid') ? capacity : base + Number(extra>0);
      if (!g.classList.contains('balanced-grid')) g.classList.add('balanced-grid');
      g.style.setProperty('--tracks', cols*2);
      let index=0;
      for (let row=0; row<rows; row++) {
        const count = base + Number(row<extra);
        for (let i=0; i<count; i++) cards[index++].style.setProperty('--column',1+cols-count+2*i);
      }
    }
  }
  new MutationObserver(schedule).observe(document.querySelector('main') || document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','class']});
  layout();
})();
