// Integration points only. No identifiers, cookies, network requests or event storage.
export function signal(name,detail={}){
  window.dispatchEvent(new CustomEvent('mycelis:discovery',{detail:{event:name,...detail}}));
}
const pages={'index.html':'home','discover.html':'food','builder.html':'creativity','guides.html':'beginner','starter-kit.html':'beginner','refills.html':'seeds','storefront.html':'shop'};
const pillar=pages[location.pathname.split('/').at(-1)||'index.html'];
if(pillar){
  const q=new URLSearchParams(location.search);
  if(q.has('utm_campaign')||q.has('utm_source'))signal('campaign_landing',{page:pillar});
  document.addEventListener('click',e=>{
    if(e.target.closest('.taste-link,.seed-collections a'))signal('discovery_engagement',{page:pillar});
  });
  const stage=document.querySelector('.playground');
  if(stage)stage.addEventListener('click',()=>signal('builder_start',{page:pillar}),{once:true});
}
