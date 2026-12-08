// Keep previously shared designs and setup links working after the builder moved.
const sharedLink=new URL(location.href);
if(sharedLink.searchParams.has('garden')||sharedLink.searchParams.has('setup')||sharedLink.hash==='#builder'){
  const destination=new URL('builder.html',sharedLink);
  destination.search=sharedLink.search;
  destination.hash=sharedLink.hash;
  location.replace(destination);
}
