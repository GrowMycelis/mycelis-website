// Stay closed until a real order page and a dispatch estimate are approved for a batch.
// Use same-site order paths keyed by kit ID. Closing a batch restores signup everywhere.
const batch = {open:false, dispatch:'within 4 weeks of ordering', pages:{}}
export function kitAction(kit){
  const page=batch.pages[kit.id]
  if(batch.open && batch.dispatch.trim() && /^orders\/[a-z0-9-]+\.html$/.test(page)){
    return {open:true, label:'Pre-order now', href:page, note:'Estimated dispatch · '+batch.dispatch}
  }
  return {open:false, label:'Email me at launch', href:kit.shopPage+'#notify', note:'First release · Coming soon'}
}

const key='mycelis-preferred-garden-v1'
export function rememberKit(id){
  try{localStorage.setItem(key,id)}catch{}
}
export function preferredKit(){
  try{return localStorage.getItem(key)}catch{return null}
}
