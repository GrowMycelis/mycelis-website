// Orthographic illustration. Units describe the preview, not manufacturing dimensions.
const angle = -.48;
const cos = Math.cos(angle), sin = Math.sin(angle);
const unit = 100;
const finishes = {
  chalk: {base:90, green:5, blue:-4, rim:'#d8dbca'},
  graphite: {base:48, green:3, blue:2, rim:'#777d76'},
  sage: {base:89, green:23, blue:1, rim:'#b9cba7'}
};

function project(x, y, z, top) {
  if (top) return [x * unit, y * unit - z * 3];
  return [(x * cos - y * sin) * unit, (x * sin + y * cos) * 56 - z * 85];
}

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawTray(context, top, crop, palette, index, finish) {
  const random = randomSource(401 + index * 79);
  const [ax, ay] = project(1, 0, 0, top), [bx, by] = project(0, 1, 0, top);
  function surface(size, z, colour) {
    context.save();
    const [x, y] = project(0, 0, z, top);
    context.transform(ax, ay, bx, by, x, y);
    context.fillStyle = colour;
    context.beginPath();
    context.roundRect(-size/2, -size/2, size, size, .068);
    context.fill();
    context.restore();
  }
  context.save();
  context.shadowColor = 'rgba(41,55,38,.32)';
  context.shadowBlur = top ? 4 : 9;
  context.shadowOffsetY = 5;
  surface(.95, 0, '#5d685a');
  context.restore();
  for (let layer = 0; layer <= 12; layer++) {
    const tone = finish.base + layer * 2;
    surface(.96 + layer * .0033, layer * .011, 'rgb(' + tone + ',' + (tone + finish.green) + ',' + (tone + finish.blue) + ')');
  }
  surface(1, .144, finish.rim);
  surface(.926, .145, '#5a6253');
  surface(.875, .146, crop ? '#68543a' : '#a5ae98');
  if (!crop) {
    context.save();
    const [x,y] = project(0, 0, .147, top);
    context.transform(ax,ay,bx,by,x,y);
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        context.beginPath();
        context.roundRect(i * .118 - .041, j * .118 - .041, .081, .081, .014);
        context.fillStyle = '#79826f';
        context.fill();
      }
    }
    context.restore();
    return;
  }
  const sprouts = [];
  for (let i = 0; i < 235; i++) {
    const x = (random() - .5) * .87, y = (random() - .5) * .87;
    sprouts.push({x, y, depth:project(x,y,0,top)[1]});
  }
  sprouts.sort((a,b) => a.depth-b.depth);
  for (const sprout of sprouts) {
    const [x,y] = project(sprout.x,sprout.y,.15,top);
    const height = (.11 + .11 * random()) * palette.height;
    const [tx,ty] = project(sprout.x + (random()-.5)*.045, sprout.y + (random()-.5)*.045, .15 + height, top);
    context.strokeStyle = palette.stem;
    context.lineWidth = .8;
    context.beginPath(); context.moveTo(x,y); context.lineTo(tx,ty); context.stroke();
    const direction = random() * Math.PI;
    for (const side of [-1,1]) {
      const length = (2.6 + random()*2.3) * palette.length;
      const width = (1.6 + random()*1.5) / Math.sqrt(palette.length);
      const tilt = direction + (random()-.5)*.8;
      const lx = tx + side * Math.cos(tilt)*length*.68;
      const ly = ty + side * Math.sin(tilt)*length*.68;
      const light = 24 + random()*19 + height*27;
      context.fillStyle = 'hsl(' + (palette.hue + random()*13) + ' ' + palette.saturation + '% ' + light + '%)';
      context.beginPath(); context.ellipse(lx,ly,length,width,tilt,0,2*Math.PI); context.fill();
      context.strokeStyle = 'rgba(241,242,189,.24)';
      context.lineWidth = .45;
      context.beginPath(); context.moveTo(tx,ty); context.lineTo(lx,ly); context.stroke();
    }
  }
}

export function createBenchScene(container) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  container.append(canvas);
  const context = canvas.getContext('2d');
  const sprites = new Map();
  let current, frame, animation;
  function draw() {
    if (!context || !current) return;
    const { pairs, kit, top, crop } = current;
    const width = container.clientWidth, height = container.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context.setTransform(ratio,0,0,ratio,0,0);
    const columns = pairs === 1 ? 2 : Math.ceil(Math.sqrt(pairs*2));
    const trays = Array.from({length:pairs*2}, (_,i) => {
      const x = (i % columns) * 1.13, y = Math.floor(i/columns) * 1.13;
      const [cx,cy] = project(x,y,0,top);
      return {cx,cy,i,filled:kit === 'starter' && i < 2};
    }).sort((a,b)=>a.cy-b.cy);
    const halfWidth = top ? 51 : 70, halfDepth = top ? 50 : 40;
    const minX = Math.min(...trays.map(t=>t.cx))-halfWidth;
    const maxX = Math.max(...trays.map(t=>t.cx))+halfWidth;
    const minY = Math.min(...trays.map(t=>t.cy))-halfDepth-(top ? 5 : 37);
    const maxY = Math.max(...trays.map(t=>t.cy))+halfDepth+12;
    const scale = Math.min(width*.9/(maxX-minX),height*.96/(maxY-minY),3);
    context.translate((width-(maxX+minX)*scale)/2,(height-(maxY+minY)*scale)/2);
    context.scale(scale,scale);
    for (const tray of trays) {
      const finish = current.finishes[tray.i] || 'chalk';
      const key = [top, tray.filled ? crop.slug : 'empty', tray.filled ? tray.i : 0, finish].join(':');
      let sprite = sprites.get(key);
      if (!sprite) {
        sprite = document.createElement('canvas');
        sprite.width = 480; sprite.height = 480;
        const brush = sprite.getContext('2d');
        brush.setTransform(3,0,0,3,240,254);
        drawTray(brush,top,tray.filled,crop,tray.i,finishes[finish]);
        if (sprites.size >= 12) sprites.delete(sprites.keys().next().value);
        sprites.set(key,sprite);
      }
      context.drawImage(sprite,tray.cx-80,tray.cy-254/3,160,160);
    }
  }
  new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); }).observe(container);
  return state => {
    const changed = current && (current.pairs !== state.pairs || current.kit !== state.kit || current.top !== state.top || current.crop !== state.crop || current.finishes !== state.finishes);
    current = state;
    draw();
    if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation?.cancel();
      animation = canvas.animate([{opacity:.8,transform:'translateY(-3px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
    }
  };
}
