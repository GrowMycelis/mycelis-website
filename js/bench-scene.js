// Orthographic illustration. Units describe the preview, not manufacturing dimensions.
const angle = -.48;
const cos = Math.cos(angle), sin = Math.sin(angle);
const unit = 100;
export const finishes = {
  clay: {base:191, green:-55, blue:-75, rim:'#ecc0a6'},
  ochre: {base:159, green:-30, blue:-77, rim:'#e0c07e'},
  chalk: {base:199, green:-8, blue:-27, rim:'#f8efda'},
  graphite: {base:48, green:3, blue:2, rim:'#777d76'},
  sage: {base:139, green:8, blue:-21, rim:'#d0d8b7'}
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

// Length, spread, leaf width and lobe depth distinguish the young plants.
const shootsByVariety = {
  'micro-pak-choy': [13, 6, .72, 0],
  'kohlrabi-purple': [16, 6, .85, .18],
  'cress-moss': [12, 5, .55, .36],
  sunflower: [20, 10, .46, 0],
  'coriander-picante': [18, 9, .23, .14],
  'sweet-genovese-basil': [12, 7.5, .60, 0],
  'bulls-blood-beet': [20, 8, .38, 0],
  'santana-spinach': [14, 9, .46, 0],
  'garnet-red-amaranth': [17, 6.5, .24, 0]
};

function drawShoot(ctx, plant, profile){
  const {u,v,height,lean,angle,tone,size}=plant;
  const [,,width,lobe]=shootsByVariety[profile.slug];
  ctx.save();ctx.translate(u,v);
  const stem=ctx.createLinearGradient(0,0,lean,-height);
  stem.addColorStop(0,'#7a7451');stem.addColorStop(.4,profile.stem);stem.addColorStop(1,profile.stem);
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(lean*.15,-height*.55,lean,-height);
  ctx.lineWidth=.65;ctx.strokeStyle=stem;ctx.stroke();
  ctx.translate(lean,-height);ctx.rotate(angle);
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);ctx.rotate(side*.16);
    const length=size*(side===1?1:.85),spread=length*width;
    const beet=profile.slug==='bulls-blood-beet';
    const hue=beet && side===1 ? 105 : profile.hue;
    const color=(light)=>'hsl('+hue+' '+profile.saturation+'% '+(tone+light-(beet?7:0))+'%)';
    const leaf=ctx.createLinearGradient(0,-spread,length,spread);
    leaf.addColorStop(0,color(16));leaf.addColorStop(.45,color(4));leaf.addColorStop(1,color(-14));
    ctx.beginPath();ctx.moveTo(0,.2);
    ctx.bezierCurveTo(length*.18,-spread*.8,length*(.65-lobe),-spread,length*.74,-spread*.73);
    ctx.quadraticCurveTo(length*(1+lobe),-spread*.43,length,-spread*.10);
    ctx.bezierCurveTo(length*.80,spread*.67,length*.46,spread*.67,0,.2);
    ctx.fillStyle=leaf;ctx.fill();
    ctx.beginPath();ctx.moveTo(.4,0);ctx.quadraticCurveTo(length*.48,-spread*.18,length*.81,-spread*.15);
    ctx.strokeStyle=color(23);ctx.globalAlpha=.62;ctx.lineWidth=.43;ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawTray(context, top, crop, palette, index, finish, foliage, rotation=0, depth=1, lift=1) {
  const random = randomSource(401 + index * 79);
  const r=rotation*Math.PI/2, c=Math.cos(r), s=Math.sin(r);
  const [ax,ay]=project(c,s,0,top), [bx,by]=project(-s,c,0,top);
  function surface(size, z, colour) {
    context.save();
    const [x, y] = project(0, 0, z, top);
    context.transform(ax, ay*depth, bx, by*depth, x, y*lift);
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
    const material=context.createLinearGradient(-57,0,56,32);
    for(const [stop,shade] of [[0,14],[.35,8],[.42,-10],[1,-21]]){
      material.addColorStop(stop,'rgb('+[tone+shade,tone+finish.green+shade,tone+finish.blue+shade].join(',')+')');
    }
    surface(.96+layer*.0033,layer*.011,material);
  }
  // The basin and its broad grip rim travel together. The growing insert
  // nests inside this rim and keeps its own contrasting lip.
  surface(1.045, .144, finish.rim);
  surface(.957, .145, '#4e584b');
  surface(.941, .154, finish.rim);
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

  const profile=shootsByVariety[palette.slug];
  if(!foliage && !profile)return;
  const rows=foliage?5:profile[1]>=9?7:9, shoots=[];
  for(let row=0;row<rows;row++)for(let col=0;col<rows;col++){
    const jitter=foliage ? .55 : .60,spacing=foliage ? .17 : .82/rows;
    let x=(col-(rows-1)/2+(random()-.5)*jitter)*spacing;
    let y=(row-(rows-1)/2+(random()-.5)*jitter)*spacing;
    [x,y]=[c*x-s*y,s*x+c*y];
    const [u,ground]=project(x,y,0,top);
    const v=ground*depth-(foliage?.148:.15)*85*lift;
    if(foliage){
      shoots.push({u,v,seed:shoots.length});
    }else{
      const [height,size]=profile;
      shoots.push({u,v,height:height*(.65+random()*.52),size:size*(.78+random()*.43),
        lean:(random()-.5)*6,angle:(random()-.5)*2,tone:28+random()*18});
    }
  }
  shoots.sort((a,b)=>a.v-b.v);
  for(const plant of shoots){
    if(!foliage){drawShoot(context,plant,palette);continue;}
    const {u,v}=plant,[image]=foliage;
    // Keep the same tuft on each stem as depth order changes.
    const tuft=randomSource(401+index*79+plant.seed*7919);
    const width=22+tuft()*7,height=width*image.height/image.width*palette.height;
    context.save();context.translate(u,v);if(tuft()<.5)context.scale(-1,1);
    context.drawImage(image,-width/2,-height,width,height);context.restore();
  }
}
