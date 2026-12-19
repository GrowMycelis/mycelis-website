// All amounts are NZD cents. Tax registration and physical release remain pending.
export const tax={mode:'not-calculated',currency:'NZD'};
export const tray='removable-growing-tray',holder='retaining-tray-holder',rod='universal-support-rod',rail='shelf-rail';
export const coloured=[tray,holder,rod,rail];
export const unitPrices={[tray]:200,[holder]:145,[rod]:90,[rail]:95,'small-base-connector':40,'window-baseplate':450,label:80,
  ...Object.fromEntries([['1-x-1',175],['2-x-1',300],['3-x-1',750],['2-x-2',525],['3-x-2',1200],['3-x-3',1650]].map(([k,v])=>['grid-base-'+k,v])),
  ...Object.fromEntries([[30,200],[60,250],[90,300]].map(([k,v])=>['curved-base-connector-'+k,v]))};
export const kitPrices={starter:2900,window:2900,'long-window':3900,steps:3900,tower:3900,terrace:4900,ladder:7900,canopy:8900,treehouse:11900};
// Historical shelf SKUs for saved carts only.
export const bundles=[
  ['2-rod shelf pack',375,{[rail]:2,[holder]:1,[rod]:2}],
  ['4-rod shelf pack',475,{[rail]:2,[holder]:1,[rod]:4}],
  ['Complete elevated tray',300,{[tray]:1,[holder]:1}],
  ['Tall post',120,{[rod]:2}]
];
export const expansionSaving=index=>{
 const [,price,parts]=bundles[index];
 return Object.entries(parts).reduce((sum,[id,n])=>sum+n*unitPrices[id],0)-price;
};
export const familyOf=id=>id.startsWith('variety-tag-')?'label':id.split('::')[0];

export const commerce={delivery:800,nonKitDelivery:500,refillDelivery:500,ruralSurcharge:500,matPack:600,rewardInterval:4,packDiscounts:[25,50,100]};
