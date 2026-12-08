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

export function drawTray(context, top, crop, palette, index, finish, foliage) {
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
  // The four saddles bear on the rail tops. Their underside is at z=0.
  for(let side=0;side<4;side++){
    const corners=[[-.16,-.48],[.16,-.48],[.16,-.568],[-.16,-.568]].map(([u,v])=>{
      for(let q=0;q<side;q++)[u,v]=[-v,u];
      return [u,v];
    });
    const topFace=corners.map(([x,y])=>project(x,y,.052,top));
    const base=corners.map(([x,y])=>project(x,y,0,top));
    function facet(points,ink){
      context.beginPath();points.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));
      context.closePath();context.fillStyle=ink;context.fill();
    }
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      facet([base[i],base[j],topFace[j],topFace[i]],'rgb('+[finish.base,finish.base+finish.green,finish.base+finish.blue].join(',')+')');
    }
    facet(topFace,finish.rim);
  }
  for (let layer = 0; layer <= 12; layer++) {
    const tone = finish.base + layer * 2;
    const material=context.createLinearGradient(-57,0,56,32);
    for(const [stop,shade] of [[0,14],[.35,8],[.42,-10],[1,-21]]){
      material.addColorStop(stop,'rgb('+[tone+shade,tone+finish.green+shade,tone+finish.blue+shade].join(',')+')');
    }
    surface(.96+layer*.0033,layer*.011,material);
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

  if (!foliage) return;
  if(foliage.length===1){
    const [tuft]=foliage, shoots=[];
    for(let row=0;row<5;row++)for(let col=0;col<5;col++){
      const px=(col-2+(random()-.5)*.55)*.17,py=(row-2+(random()-.5)*.55)*.17;
      shoots.push(project(px,py,.148,top));
    }
    shoots.sort((a,b)=>a[1]-b[1]);
    for(const [x,y] of shoots){
      const w=22+random()*7,h=w*tuft.height/tuft.width*palette.height;
      context.save();context.translate(x,y);context.scale(random()<.5?-1:1,1);
      context.drawImage(tuft,-w/2,-h,w,h);context.restore();
    }
    return;
  }
  // Plant photographed clusters back to front. Each clump keeps its upright
  // silhouette while the bed follows the same projection as the tray rim.
  const plants=[];
  for(let row=0;row<8;row++) for(let col=0;col<8;col++){
    const x=(col-3.5+(random()-.5)*.7)*.109;
    const y=(row-3.5+(random()-.5)*.7)*.109;
    plants.push(project(x,y,.154,top));
  }
  plants.sort((a,b)=>a[1]-b[1]);
  for(const [x,y] of plants){
    const clump=foliage[Math.floor(random()*foliage.length)];
    const width=19+random()*7, height=(15+random()*5)*palette.height;
    context.drawImage(clump,x-width/2,y-height*.85,width,height);
  }
}

// Sample plant-only areas from the licensed variety photos. Soft perimeter
// masks allow adjacent clusters to overlap without visible rectangular seams.
const regions={
  broccoli:[.53,.36,.53], 'bulls-blood-beet':[.22,.53,.36],
  'coriander-picante':[.53,.54,.77], 'cress-moss':[.49,.5,.75],
  'garnet-red-amaranth':[.5,.49,.75], 'kohlrabi-purple':[.5,.48,.7],
  'micro-pak-choy':[.48,.47,.75], 'radish-rambo':[.52,.46,.75],
  'santana-spinach':[.5,.53,.69], sunflower:[.5,.40,.40],
  'sweet-genovese-basil':[.34,.48,.30], 'tasty-tendrils-pea':[.53,.39,.52]
};
export function photoClusters(image,slug){
  const [cx,cy,area]=regions[slug];
  return Array.from({length:6},(_,i)=>{
    const c=document.createElement('canvas');c.width=80;c.height=80;
    const brush=c.getContext('2d');
    const span=image.height*area*.56;
    const x=image.width*cx+((i%3)-1)*span*.46;
    const y=image.height*cy+(Math.floor(i/3)-.5)*span*.7;
    brush.drawImage(image,x-span/2,y-span/2,span,span,0,0,80,80);
    const pixels=brush.getImageData(0,0,80,80);
    for(let j=0;j<pixels.data.length;j+=4){
      const px=((j/4)%80-39.5)/40, py=(Math.floor(j/320)-39.5)/40;
      const [r,g,b]=pixels.data.subarray(j,j+3);
      const edge=(1-Math.hypot(px,py))*5;
      let opacity=Math.max(0,Math.min(1,edge));
      if(slug==='bulls-blood-beet' || slug==='sunflower') opacity*=Math.min(1,Math.max(0,(Math.max(r,g,b)-Math.min(r,g,b)-10)/22));
      if(slug==='tasty-tendrils-pea') opacity*=Math.max(0,Math.min(1,(g-Math.max(r*.85,b)-6)/20));
      pixels.data[j+3]=Math.round(opacity*255);
    }
    brush.putImageData(pixels,0,0);
    return c;
  });
}
