// All amounts are NZD cents. Tax registration and physical release remain pending.
export const tax={mode:'not-calculated',currency:'NZD'};
export const tray='removable-growing-tray',holder='retaining-tray-holder',rod='universal-support-rod',rail='shelf-rail';
export const coloured=[tray,holder,rod,rail];
export const unitPrices={[tray]:500,[holder]:250,[rod]:100,[rail]:100,label:80,'watering-bottle':300,
  ...Object.fromEntries([['1-x-1',450],['2-x-1',600],['3-x-1',750],['2-x-2',900],['3-x-2',1200],['3-x-3',1650]].map(([k,v])=>['grid-base-'+k,v])),
  ...Object.fromEntries([[30,200],[60,250],[90,300]].map(([k,v])=>['curved-base-connector-'+k,v]))};
export const kitPrices={starter:1900,window:3200,steps:4300,terrace:5200,ladder:6900,canopy:7900,treehouse:9900,greenhouse:13900,conservatory:19900};
export const bundles=[
  ['2-rod shelf pack',550,{[rail]:2,[holder]:1,[rod]:2}],
  ['4-rod shelf pack',700,{[rail]:2,[holder]:1,[rod]:4}]
];
export const expansionSaving=index=>{
 const [,price,parts]=bundles[index];
 return Object.entries(parts).reduce((sum,[id,n])=>sum+n*unitPrices[id],0)-price;
};
export const familyOf=id=>id.startsWith('variety-tag-')?'label':id.split('::')[0];
