// Prepared for the public storefront after explicit activation. Call with its validated order object.
export async function startOrder(cart){
 const key='mycelis-checkout',snapshot=localStorage.getItem('mycelis-store-cart-v1');
 const selection=JSON.stringify(cart);
 let attempt;
 try{attempt=JSON.parse(sessionStorage.getItem(key))}catch{}
 if(attempt?.selection!==selection){
   attempt={requestId:crypto.randomUUID(),selection,snapshot};
   sessionStorage.setItem(key,JSON.stringify(attempt));
 }
 const response=await fetch('/api/orders/checkout',{method:'POST',credentials:'same-origin',cache:'no-store',
    headers:{'Content-Type':'application/json','X-Store-Request':'orders-v1'},
    body:JSON.stringify({requestId:attempt.requestId,cart})});
 if(response.status===409 && JSON.parse(sessionStorage.getItem(key)||'null')?.requestId===attempt.requestId)sessionStorage.removeItem(key);
 const result=await response.json();
 if(!response.ok)throw Object.assign(Error('Checkout failed'),{publicMessage:result.error});
 if(result.receipt===attempt.requestId){
   location.assign('/api/orders/receipt#'+attempt.requestId);
   return;
 }
 const dest=new URL(result.url);
 if(dest.origin!=='https://checkout.stripe.com'||dest.username||dest.password)throw Error('Checkout unavailable.');
 location.assign(dest.href);
}
