import {componentPrices,baseplateSections} from './component-prices.mjs?v=3';
import {packPolicy,packQuote} from './pack-pricing.mjs?v=2';
import { solve } from './tray-structure.js?v=5';
export const revision='modular-study-1';
export const interfaceLimits={printerEnvelopeMm:300,manufacturingClearanceMm:null,wetLoadKg:null,tipTest:null,clipLoadTest:null,accessTest:null};
export const finishes=['chalk','sage','clay','ochre','graphite'];
export const crops = [
  ['Broccoli for Micros','broccoli',88,40,1,1],
  ['Radish Rambo','radish-rambo',315,34,1.15,1,'#b6899d'],
  ['Tasty Tendrils Pea','tasty-tendrils-pea',90,44,1.5,1.15],
  ['Dark Dragon Pak Choi','micro-pak-choy',101,32,.92,1],
  ['Purple Kohlrabi','kohlrabi-purple',86,33,1.1,.95,'#ae779e'],
  ['Moss Curled Cress','cress-moss',81,48,1,1.28],
  ['Sunflower','sunflower',87,40,1.3,1.24],
  ['Coriander Picante','coriander-picante',99,43,1.06,1.35],
  ['Basil Sweet Genovese','sweet-genovese-basil',96,42,.91,1.1],
  ['Bull’s Blood Beet','bulls-blood-beet',341,43,1.2,1.5,'#b96378'],
  ['Spinach Santana F1','santana-spinach',97,43,1.08,1.45],
  ['Amaranth Garnet Red','garnet-red-amaranth',332,56,1.17,1.3,'#ae536e']
].map(([name,slug,hue,saturation,height,length,stem='#c4c8a4'])=>({name,slug,hue,saturation,height,length,stem}));
export const varieties=crops.map(c=>c.slug);
export const catalogue=new Map();
export const manualOffers={
  'virelis-starter-kit':{name:'Mycelis Starter Kit',price:2900,trays:2,mats:2},
  'virelis-tray-pair':{name:'Manual tray pair',price:1500,trays:2,mats:0}
};
// The 120 mm manual range predates the M1 interface and has separate SKUs.
export function manualPart(category,variant){
  const tray=category==='tray';
  return {sku:'MANUAL-'+category+'-'+variant,name:tray?'Manual growing tray':'Manual seed mat',variant,
    dimensions:tray?'For 120 × 120 mm mats':'120 × 120 mm',revision:'manual-launch',category};
}
export function manualPacking(lines){
  const rows=new Map();
  function add(part,n){
    if(!n)return;
    const prior=rows.get(part.sku);rows.set(part.sku,{...part,quantity:n+(prior?.quantity||0)});
  }
  for(const line of lines){
    if(Object.hasOwn(manualOffers,line.sku))
      add(manualPart('tray',line.configuration?.tray||'standard'),manualOffers[line.sku].trays*line.quantity);
    for(const [v,n] of Object.entries(line.counts||{})){
      if(varieties.includes(v))add(manualPart('mat',v),line.quantity*n);
    }
  }
  return [...rows.values()].sort((a,b)=>a.sku.localeCompare(b.sku));
}
// Keep manualPacking for old orders without a stored packing snapshot.
export function currentPacking(lines){
  const hardware=manualPacking(lines.filter(l=>l.sku!=='mat-packs-v1')).map(l=>({...l,
    revision:'manual-80-study',sku:l.sku.replace('MANUAL-','MANUAL80-'),
    dimensions:l.category==='tray'?'Tray fit pending':'Nominal 80 × 80 mm'}));
  for(const line of lines.filter(l=>l.sku==='mat-packs-v1')){
    for(const [id,n] of Object.entries(line.counts)){
      if(n)hardware.push({...catalogue.get('M1-pack-'+id),quantity:n*line.quantity/packPolicy.mats});
    }
  }
  return hardware;
}
function register(category,name,variant,connection,dimensions=null){
  const sku='M1-'+category+'-'+variant;
  catalogue.set(sku,{sku,name,category,variant,revision,dimensions,connection,material:null,price:null,stock:null,status:'Concept',geometry:category,image:null,
    sizeMm:null,wetLoadValidated:false,fitValidated:false});
  return sku;
}
function priced(category,name,variant,connection,price,dimensions=null){
  const sku=register(category,name,variant,connection,dimensions);
  catalogue.get(sku).price=price;
  return sku;
}
for(const f of finishes)priced('tray','Growing tray',f,'Removable hand-watered tray',componentPrices.tray,'Fits nominal 80 × 80 mm mats');
for(const [size,price] of Object.entries(componentPrices.baseplates)){
  const [w,h]=size.split('x').map(Number);
  priced('plate','Baseplate',size,'Set of '+w*h+' tiles with internal joins',price,w+' × '+h+' tray positions');
}
priced('post','Support post','full','Standard-height post section',componentPrices.posts.full);
priced('post','Support post','half','Short post section',componentPrices.posts.half);
priced('rail','Side rail','short','One tray span',componentPrices.rail);
priced('rail','Side rail','clip-on','One tray span from a mid-post connector',componentPrices.rail);
priced('connector','Connector','standard','Connects adjoining baseplate tiles',componentPrices.connectors.standard);
priced('connector','Connector','mid','Mid-post rail attachment',componentPrices.connectors.mid);
export const bottlePrice=componentPrices.bottle;
export const bottleSku=priced('bottle','Water squirt bottle','standard','For hand-watering seed mats',bottlePrice);
for(const v of varieties){
  const pack=register('pack','Seed mat pack',v,'Three same-variety mats in a labelled brown kraft paper slip','Nominal 80 × 80 mm per mat');
  catalogue.get(pack).price=packPolicy.tiers[0].cents;
  catalogue.get(pack).image='assets/virelis/varieties/greens/'+v+'.webp';
}
const seed=(x,y,z,crop='broccoli',finish='sage')=>[[x,y,z].join(','),{crop,finish}];
const design=(columns,rows,trays)=>({version:1,revision,columns,rows,trays,frame:'minimal'});
// Each preset uses the same removable trays and grid as a custom garden.
const green=(x,y,z)=>seed(x,y,z,'broccoli','chalk');
const red=(x,y,z)=>seed(x,y,z,'radish-rambo','sage');
const pea=(x,y,z)=>seed(x,y,z,'tasty-tendrils-pea','chalk');
export const kits=[
  ['starter-layout','Starter',design(2,1,[green(0,0,0),red(1,0,0)])],
  ['window','Window',design(3,1,[green(0,0,0),red(1,0,0),pea(2,0,0)])],
  ['long-window','Long Window',design(4,1,[green(0,0,0),red(1,0,0),pea(2,0,0),seed(3,0,0,'radish-rambo','clay')])],
  ['steps','Steps',design(3,1,[green(0,0,0),red(1,0,.5),pea(2,0,1)])],
  ['terrace','Terrace',design(2,2,[
    green(0,1,0),red(1,1,0),
    green(0,0,1),pea(1,0,1)
  ])],
  ['tower','Tower',design(1,1,[green(0,0,0),red(0,0,1),pea(0,0,2)])],
  ['ladder','Ladder',design(3,2,[
    green(0,1,0),red(1,1,0),green(2,1,0),
    green(0,0,1),red(1,0,1),pea(2,0,1)
  ])],
  ['canopy','Canopy',design(4,2,[
    green(0,1,0),red(1,1,0),green(2,1,0),red(3,1,0),
    green(0,0,.5),red(1,0,1),pea(2,0,1)
  ])],
  ['treehouse','Treehouse',design(4,2,[
    green(0,1,0),red(1,1,0),green(2,1,0),red(3,1,0),
    green(0,0,1),red(1,0,1),green(2,0,1),
    pea(0,0,2),red(2,0,2)
  ])]
].map(([id,name,layout])=>({id,name,layout,view:0,image:'assets/virelis/kits/'+id+'-card-v10.webp'}));

// Keep previously saved retired kits resolvable without offering them on the storefront.
export const retiredKits=[
  ['patch','Patch',design(2,2,[seed(0,0,0),seed(1,0,0),seed(0,1,0,'radish-rambo','clay'),seed(1,1,0,'radish-rambo','clay')])],
  ['courtyard','Courtyard',design(3,3,[
    seed(0,2,0,'broccoli','clay'),seed(0,1,0,'radish-rambo','clay'),
    seed(0,0,.5,'broccoli','chalk'),seed(1,0,1,'tasty-tendrils-pea','sage'),seed(2,0,.5,'radish-rambo','chalk'),
    seed(2,1,0,'broccoli','clay'),seed(2,2,0,'radish-rambo','clay')
  ])],
  ['orchard','Orchard',{...design(3,3,[seed(0,1,0),seed(1,2,0,'radish-rambo','clay'),seed(2,2,0),seed(0,0,.5,'tasty-tendrils-pea'),seed(2,1,.5,'radish-rambo','clay'),seed(1,0,1,'radish-rambo'),seed(2,0,1,'tasty-tendrils-pea')]),frame:'perimeter'}],
].map(([id,name,layout])=>({id,name,layout}));
export const community=[]; // Curated records: name, creator, photo, permission, gifted, layout.
export function validate(d){
  if(!d || d.version!==1 || d.revision!==revision || !['minimal','perimeter'].includes(d.frame) ||
    ![d.columns,d.rows].every(n=>Number.isInteger(n)&&n>=1&&n<=5) || !Array.isArray(d.trays)||d.trays.length>175)throw Error('Unsupported garden format or revision.');
  const seen=new Set();
  for(const [pos,t] of d.trays){
    if(typeof pos!=='string'||!/^\d,\d,(?:[0-3]|[0-2]\.5)$/.test(pos)||seen.has(pos)||!finishes.includes(t?.finish)||!(t.crop===''||varieties.includes(t.crop)))throw Error('Invalid tray in garden.');
    const [x,y]=pos.split(',').map(Number);
    if(x>=d.columns||y>=d.rows)throw Error('Tray outside baseplate.');
    seen.add(pos);
  }
  return d;
}
export function bill(layout){
  validate(layout);
  const assembly=solve(new Map(layout.trays)),counts={};
  const add=(sku,n=1)=>{if(n)counts[sku]=(counts[sku]||0)+n;};
  const {sections,joins}=baseplateSections(layout.columns,layout.rows);
  for(const {variant} of sections)add('M1-plate-'+variant);
  add('M1-connector-standard',joins);
  for(const {t} of assembly.pieces)add('M1-tray-'+t.finish);
  for(const {type,a,b} of assembly.parts.values()){
    if(type==='post')add('M1-post-'+(b[2]-a[2]===1?'full':'half'));
    if(type==='rail')add('M1-rail-short');
    if(type==='arm')add('M1-rail-clip-on');
    if(type==='collar')add('M1-connector-mid');
  }
  return {counts,supported:!assembly.invalid.size};
}

function seedPacks(layout,maxPacks){
  const crops=new Map();
  for(const [,tray] of layout.trays)if(tray.crop)crops.set(tray.crop,(crops.get(tray.crop)||0)+1);
  const planted=[...crops.values()].reduce((sum,n)=>sum+n,0);
  const packs=Math.min(maxPacks ?? Infinity,Math.ceil(planted*componentPrices.growingCycles/packPolicy.mats));
  if(!packs)return {};
  // Allocate whole retail packs by proportion, resolving ties by planting order.
  const split=[...crops].map(([crop,n])=>{
    const share=n*packs/planted;
    return {crop,count:Math.floor(share),remainder:share%1};
  });
  split.sort((a,b)=>b.remainder-a.remainder);
  const left=packs-split.reduce((sum,p)=>sum+p.count,0);
  return Object.fromEntries(split.map(({crop,count},i)=>['M1-pack-'+crop,count+Number(i<left)]).filter(([,n])=>n));
}
const retailPrice=counts=>Object.entries(counts).reduce((sum,[sku,n])=>sum+catalogue.get(sku).price*n,0);
export function kitPricing(kit){
  const {counts}=bill(kit.layout);
  const seeds=seedPacks(kit.layout,componentPrices.kitSeedPacks[kit.id]);
  const packCount=Object.values(seeds).reduce((sum,n)=>sum+n,0);
  const mats=packQuote(packCount,true);
  const hardware=retailPrice(counts);
  const formulaPrice=Math.floor((hardware*(100-componentPrices.hardwareDiscountPercent)/100+mats.cents)/100)*100;
  const retail=hardware+mats.cents;
  // Target discounts are measured against real individual prices. If the
  // component catalogue changes, keep the advertised kit below separate retail.
  const target=componentPrices.kitTargets[kit.id];
  const price=target===undefined?formulaPrice:Math.min(target,retail);
  return {counts:{...counts,...seeds},hardware,mats,price,retail,savings:retail-price};
}

function quantities(values){
  if(!values || typeof values!=='object' || Array.isArray(values))throw Error('Invalid component list.');
  for(const [sku,n] of Object.entries(values)){
    if(!catalogue.has(sku)||!Number.isSafeInteger(n)||n<0||n>1000)throw Error('Invalid component quantity.');
  }
  return values;
}
// Exact contained-bundle matching. Recursion decreases the remaining item count.
export function bestPrice(counts,bundles,priceOf){
  const memo=new Map();
  function visit(rest){
    const key=JSON.stringify(rest);
    if(memo.has(key))return memo.get(key);
    let total=0;
    for(const [sku,n] of Object.entries(rest)){
      if(!n)continue;
      const p=priceOf(sku);if(p==null){total=Infinity;break;}total+=p*n;
    }
    let best={total,bundles:[]};
    for(const b of bundles){
      if(b.price==null || !Object.keys(b.counts).length || !Object.entries(b.counts).every(([s,n])=>n>0 && (rest[s]||0)>=n))continue;
      const next={...rest};for(const [s,n] of Object.entries(b.counts))next[s]-=n;
      const tail=visit(next);if(b.price+tail.total<best.total)best={total:b.price+tail.total,bundles:[b.id,...tail.bundles]};
    }
    memo.set(key,best);return best;
  }
  const result=visit(counts);return {...result,total:Number.isFinite(result.total)?result.total:null};
}
export function quote({layout=null,kitQuantities={},withBottles,withoutBottles,extras={},owned={},free={}}){
  const signature=layout=>layout.columns+'x'+layout.rows+':'+layout.trays.map(([pos])=>pos).sort().join('|');
  const equivalent=layout?kits.find(kit=>signature(kit.layout)===signature(layout)):undefined;
  const {counts,supported}=layout?bill(layout):{counts:{},supported:true};
  if(!kitQuantities || typeof kitQuantities!=='object'||Array.isArray(kitQuantities))throw Error('Invalid kit quantities.');
  if(withBottles!==undefined && withoutBottles!==undefined)throw Error('Choose one bottle quantity format.');
  const bottleSelection=withBottles===undefined ? withoutBottles : withBottles;
  if(bottleSelection!==undefined){
    if(!bottleSelection || typeof bottleSelection!=='object'||Array.isArray(bottleSelection))throw Error('Invalid bottle selections.');
    for(const [id,n] of Object.entries(bottleSelection)){
      if(!Object.hasOwn(kitQuantities,id)||!Number.isInteger(n)||n<0||n>kitQuantities[id])throw Error('Invalid bottle selection.');
    }
  }
  const selected=[];
  const add=(sku,units)=>{if(units)counts[sku]=(counts[sku]||0)+units;};
  for(const [sku,units] of Object.entries(layout?seedPacks(layout,componentPrices.kitSeedPacks[equivalent?.id]):{}))add(sku,units);
  let included=0,removed=0;
  for(const [id,n] of Object.entries(kitQuantities)){
    const kit=kits.find(k=>k.id===id) || retiredKits.find(k=>k.id===id);
    if(!kit||!Number.isInteger(n)||n<0||n>100)throw Error('Invalid kit selection.');
    const requested=Object.hasOwn(bottleSelection||{},id)?bottleSelection[id]:0;
    const omitted=withoutBottles!==undefined?requested:n-requested;
    included+=n-omitted;
    removed+=omitted;
    if(!n)continue;
    const pricing=kitPricing(kit);
    selected.push({kit,pricing,n});
    for(const [sku,units] of Object.entries(pricing.counts))add(sku,units*n);
  }
  if(Object.hasOwn(extras||{},bottleSku)||Object.hasOwn(owned||{},bottleSku))throw Error('Choose bottles with your kits.');
  if(included)counts[bottleSku]=included;
  const bottles={included,removed,subtotal:included*bottlePrice,savings:removed*bottlePrice};
  if(Object.keys(free).length)throw Error('Bonus selections are retired.');
  for(const [sku,n] of Object.entries(quantities(extras)))counts[sku]=(counts[sku]||0)+n;
  quantities(owned);
  const lines=Object.keys(counts).sort().filter(s=>counts[s]>0).map(sku=>{
    const required=counts[sku],have=Math.min(required,owned[sku]||0);
    return {...catalogue.get(sku),required,owned:have,quantity:required-have};
  });
  const purchased=Object.fromEntries(lines.map(l=>[l.sku,l.quantity]));
  const packLines=lines.filter(l=>l.category==='pack');
  const packs=packLines.reduce((sum,l)=>sum+l.quantity,0);
  const hardware=lines.some(l=>l.quantity && !['mat','pack'].includes(l.category));
  const extraPacks=Object.entries(extras).reduce((sum,[sku,n])=>sum+(catalogue.get(sku)?.category==='pack'?n:0),0);
  if(extraPacks>packPolicy.maxPacks)throw Error('Invalid extra pack quantity.');
  const refills=packQuote(packs,hardware,packs);
  const components={...purchased};
  for(const line of packLines)delete components[line.sku];
  // Charge only for the parts still needed. Allocate explicitly selected
  // kits first, then match compatible hardware from the custom layout.
  const available={...components};
  const bundles=[];
  let discount=0;
  for(const {kit,pricing,n} of selected){
    const hardware=bill(kit.layout).counts;
    const count=Math.min(n,...Object.entries(hardware).map(([sku,units])=>Math.floor((available[sku]||0)/units)));
    if(!count)continue;
    for(const [sku,units] of Object.entries(hardware))available[sku]-=units*count;
    bundles.push({id:kit.id,name:kit.name,quantity:count});
    discount+=pricing.savings*count;
  }
  if(layout){
    const custom={};
    for(const [sku,n] of Object.entries(bill(layout).counts))custom[sku]=Math.min(n,available[sku]||0);
    const options=kits.map(kit=>{
      const {hardware,savings}=kitPricing(kit);
      return {id:kit.id,counts:bill(kit.layout).counts,price:hardware-savings};
    });
    // An equivalent layout qualifies across finish and crop choices.
    if(equivalent && Object.entries(bill(layout).counts).every(([sku,n])=>custom[sku]===n)){
      discount+=kitPricing(equivalent).savings;
      bundles.push({id:equivalent.id,name:equivalent.name,quantity:1});
    }else{
      const matched=bestPrice(custom,options,sku=>catalogue.get(sku).price);
      discount+=retailPrice(custom)-matched.total;
      for(const id of new Set(matched.bundles))bundles.push({id,name:kits.find(k=>k.id===id).name,quantity:matched.bundles.filter(k=>k===id).length});
    }
  }
  const retail=retailPrice(components)+refills.cents;
  const total=retail-discount;
  const packing=lines.filter(l=>l.quantity>0);
  const standaloneShortfall=refills.shortfall;
  const fabricationReady=packing.length>0 && supported && !standaloneShortfall && packing.every(l=>l.stock>=l.quantity && l.status==='Released' && l.fitValidated && l.wetLoadValidated &&
    Array.isArray(l.sizeMm) && l.sizeMm.length===3 && interfaceLimits.manufacturingClearanceMm>0 &&
    l.sizeMm.every(mm=>mm>0 && mm<=interfaceLimits.printerEnvelopeMm-interfaceLimits.manufacturingClearanceMm));
  return {revision,lines,packing,supported,bottles,total,retail,bundles,savings:discount,refills,standaloneShortfall,fabricationReady,orderable:false};
}
export function kitStock(kit){
  const counts=kitPricing(kit).counts,stocks=Object.keys(counts).map(s=>catalogue.get(s).stock);
  return stocks.includes(null)?null:Math.min(...Object.entries(counts).map(([s,n])=>Math.floor(catalogue.get(s).stock/n)));
}
