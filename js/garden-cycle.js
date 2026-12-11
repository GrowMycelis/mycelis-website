// Adapt the site's existing UI colours in place so the original cascade and media
// queries still apply. Photos, product swatches and drawing buffers keep their colours.
(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const changes = [];
  const literal = /#[\da-f]{3,8}\b|\brgba?\([^()]*\)|\b(?:white|black|ivory)\b/gi;
  const names = {white:'#ffffff', black:'#000000', ivory:'#fffff0'};
  function nightColor(token) {
    let hex = names[token.toLowerCase()] || token;
    let rgb, alpha;
    if (hex[0] === '#') {
      hex = hex.slice(1);
      if (hex.length < 5) hex = [...hex].map(c => c+c).join('');
      if (![6,8].includes(hex.length)) return token;
      rgb = [0,2,4].map(i => parseInt(hex.slice(i,i+2),16));
      alpha = hex.length === 8 ? parseInt(hex.slice(6),16)/255 : 1;
    } else {
      if (hex.includes('%')) return token;
      const values = hex.match(/[\d.]+/g)?.map(Number);
      if (!values || values.length < 3) return token;
      rgb = values.slice(0,3); alpha = values[3] ?? 1;
    }
    const light = (Math.max(...rgb)+Math.min(...rgb))/510;
    const target = .09 + .84*(1-light);
    const mapped = rgb.map(x => Math.round(target < light ? x*target/light : 255-(255-x)*(1-target)/(1-light)));
    return 'rgba('+mapped.join(',')+','+alpha+')';
  }
  function collect(rules) {
    for (const rule of rules) {
      if (rule.cssRules) collect(rule.cssRules);
      if (!rule.selectorText || !rule.style || /swatch|color-chip/i.test(rule.selectorText)) continue;
      for (const key of rule.style) {
        if (!/^(--|color$|background|border|outline|text-decoration|accent-color|caret-color)/.test(key)) continue;
        const day = rule.style.getPropertyValue(key);
        const night = day.replace(/url\([^)]*\)|#[\da-f]{3,8}\b|\brgba?\([^()]*\)|\b(?:white|black|ivory)\b/gi,
          value => value.startsWith('url(') ? value : value.replace(literal, nightColor));
        if (day !== night) changes.push([rule.style,key,day,night,rule.style.getPropertyPriority(key)]);
      }
    }
  }
  for (const sheet of document.styleSheets) {
    try { collect(sheet.cssRules); } catch { /* Cross-origin sheets are read-only. */ }
  }
  let timer, dark = null;
  function apply(next) {
    dark = next;
    for (const [style,key,day,night,priority] of changes) style.setProperty(key,next ? night : day,priority);
    root.style.colorScheme = next ? 'dark' : 'light';
    root.dataset.theme = next ? 'dark' : 'light';
  }
  function start() {
    clearInterval(timer);
    apply(motion.matches && scheme.matches);
    if (motion.matches || document.hidden) return;
    timer = setInterval(() => {
      if (document.startViewTransition) {
        root.classList.add('theme-fade');
        document.startViewTransition(() => apply(!dark)).finished.finally(() => root.classList.remove('theme-fade'));
      } else {
        root.classList.add('theme-fallback'); apply(!dark);
      }
    }, 10000);
  }
  motion.addEventListener('change',start);
  scheme.addEventListener('change',()=>{ if (motion.matches) start(); });
  document.addEventListener('visibilitychange',start);
  start();
})();
