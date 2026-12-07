// Orthographic illustration. Units describe the preview, not manufacturing dimensions.
const angle = -.48;
const cos = Math.cos(angle), sin = Math.sin(angle);
const unit = 100;
export const finishes = {
  clay: {base:143, green:-43, blue:-57, rim:'#dfa390'},
  ochre: {base:159, green:-30, blue:-77, rim:'#e0c07e'},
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

export function drawTray(context, top, crop, palette, index, finish) {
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
  // Dry docking lips project from the outside edge into the inter-tray gap.
  context.save();
  context.transform(ax,ay,bx,by,...project(0,0,.06,top));
  context.fillStyle=finish.rim;
  for(let turn=0;turn<4;turn++){
    context.fillRect(-.19,-.57,.38,.11);
    context.rotate(Math.PI/2);
  }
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
